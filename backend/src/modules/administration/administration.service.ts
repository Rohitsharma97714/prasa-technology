import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ApiException } from '../../common/exceptions/api.exception';
import type { AuthenticatedRequest } from '../../common/types/auth.types';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PasswordService } from '../auth/services/password.service';
import { PasswordPolicyError } from '../auth/services/password-policy';
import {
  CreateUserDto, UpdateUserDto, UserQueryDto, PageQueryDto,
  CreateRoleDto, UpdateRoleDto, PermissionCodesDto,
} from './administration.dto';
import {
  assertCustomRole, assertCustomPermissions, assertTargetChange, SYSTEM_ROLES,
} from './administration.policy';

const userSelect = {
  id: true, fullName: true, email: true, roleId: true,
  role: { select: { id: true, name: true } },
  isActive: true, lastLoginAt: true, createdAt: true, updatedAt: true,
} satisfies Prisma.AdminSelect;

const roleSelect = {
  id: true, name: true, description: true, isSystem: true,
  createdAt: true, updatedAt: true,
  _count: { select: { admins: true } },
  rolePermissions: { select: { permission: { select: { code: true } } } },
} satisfies Prisma.RoleSelect;

const sessionSelect = {
  id: true, createdAt: true, expiresAt: true, lastSeenAt: true, revokedAt: true,
} satisfies Prisma.SessionSelect;

type RoleRecord = Prisma.RoleGetPayload<{ select: typeof roleSelect }>;
type Tx = Prisma.TransactionClient;

function roleView(role: RoleRecord) {
  const { rolePermissions, _count, ...fields } = role;
  return { ...fields, administratorCount: _count.admins,
    permissions: rolePermissions.map(({ permission }) => permission.code).sort() };
}

function notFound(): never {
  throw new ApiException(404, 'NOT_FOUND', 'Requested resource was not found');
}

export function pageResult<T>(data: T[], total: number, page: number, limit: number) {
  return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

@Injectable()
export class AdministrationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audits: AuditLogsService,
    private readonly passwords: PasswordService,
    private readonly config: ConfigService,
  ) {}

  async listUsers(query: UserQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const where: Prisma.AdminWhereInput = {
      roleId: query.roleId, isActive: query.isActive,
      ...(query.search ? { OR: [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ] } : {}),
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.admin.findMany({ where, select: userSelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * limit, take: limit }),
      this.prisma.admin.count({ where }),
    ]);
    return pageResult(data, total, page, limit);
  }

  async user(id: string) {
    const account = await this.prisma.admin.findUnique({ where: { id }, select: userSelect });
    return account ?? notFound();
  }

  async createUser(dto: CreateUserDto, request: AuthenticatedRequest) {
    let passwordHash: string;
    try {
      passwordHash = await this.passwords.hash(dto.password);
    } catch (error) {
      if (error instanceof PasswordPolicyError) {
        throw new ApiException(400, 'VALIDATION_ERROR', error.message);
      }
      throw error;
    }
    return this.write(request, 'users.manage', async (tx, actorId) => {
      await this.getRole(tx, dto.roleId);
      const created = await tx.admin.create({ data: {
        fullName: dto.fullName, email: dto.email, roleId: dto.roleId, passwordHash,
      }, select: userSelect });
      await this.record(tx, request, actorId, 'ADMIN_CREATED', 'Admin', created.id);
      return created;
    });
  }

  async updateUser(id: string, dto: UpdateUserDto, request: AuthenticatedRequest) {
    return this.write(request, 'users.manage', async (tx, actorId) => {
      const target = await this.lockUser(tx, id);
      const changedRole = dto.roleId !== undefined && dto.roleId !== target.roleId;
      const changedEmail = dto.email !== undefined && dto.email !== target.email;
      assertTargetChange(actorId, id, changedRole || changedEmail);
      if (changedRole) {
        await this.getRole(tx, dto.roleId!);
        await this.protectLastSuper(tx, target);
      }
      const updated = await tx.admin.update({ where: { id }, data: {
        fullName: dto.fullName, email: dto.email, roleId: dto.roleId,
      }, select: userSelect });
      const revokedSessions = changedRole || changedEmail ? await this.invalidateAccess(tx, id) : 0;
      await this.record(tx, request, actorId, 'ADMIN_UPDATED', 'Admin', id, {
        roleChanged: changedRole, emailChanged: changedEmail, revokedSessions,
      });
      return updated;
    });
  }

  async setActive(id: string, isActive: boolean, request: AuthenticatedRequest) {
    return this.write(request, 'users.manage', async (tx, actorId) => {
      const target = await this.lockUser(tx, id);
      if (!isActive) {
        assertTargetChange(actorId, id, true);
        await this.protectLastSuper(tx, target);
      }
      if (target.isActive === isActive) return target;
      const account = await tx.admin.update({ where: { id }, data: { isActive }, select: userSelect });
      const revokedSessions = await this.invalidateAccess(tx, id);
      await this.record(tx, request, actorId, isActive ? 'ADMIN_ACTIVATED' : 'ADMIN_DEACTIVATED',
        'Admin', id, { revokedSessions });
      return account;
    });
  }

  async listSessions(id: string, query: PageQueryDto) {
    const account = await this.user(id);
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.session.findMany({ where: { adminId: id }, select: sessionSelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * limit, take: limit }),
      this.prisma.session.count({ where: { adminId: id } }),
    ]);
    return pageResult(data.map((session) => ({ ...session, active: account.isActive && this.sessionActive(session) })), total, page, limit);
  }

  async revokeSessions(id: string, request: AuthenticatedRequest, sessionId?: string) {
    return this.write(request, 'users.manage', async (tx, actorId) => {
      await this.lockUser(tx, id);
      if (sessionId && !(await tx.session.findFirst({ where: { id: sessionId, adminId: id }, select: { id: true } }))) notFound();
      const { count } = await tx.session.updateMany({
        where: { adminId: id, revokedAt: null, ...(sessionId ? { id: sessionId } : {}) },
        data: { revokedAt: new Date() },
      });
      await this.record(tx, request, actorId, 'ADMIN_SESSIONS_REVOKED', 'Admin', id,
        { revokedSessions: count, singleSession: Boolean(sessionId) });
      return { revokedSessions: count };
    });
  }

  async listRoles(query: PageQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const [roles, total] = await this.prisma.$transaction([
      this.prisma.role.findMany({ select: roleSelect, orderBy: { name: 'asc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.role.count(),
    ]);
    return pageResult(roles.map(roleView), total, page, limit);
  }

  async role(id: string) {
    return roleView(await this.getRole(this.prisma, id));
  }

  permissions() {
    return this.prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { code: 'asc' }],
      select: { id: true, code: true, module: true, description: true } });
  }

  async createRole(dto: CreateRoleDto, request: AuthenticatedRequest) {
    return this.write(request, 'roles.manage', async (tx, actorId) => {
      assertCustomRole({ name: dto.name, isSystem: false });
      const permissionIds = await this.permissionIds(tx, dto.permissions);
      const role = await tx.role.create({ data: {
        name: dto.name, description: dto.description, isSystem: false,
        rolePermissions: { create: permissionIds.map((permissionId) => ({ permissionId })) },
      }, select: roleSelect });
      await this.record(tx, request, actorId, 'ROLE_CREATED', 'Role', role.id, { permissionCount: permissionIds.length });
      return roleView(role);
    });
  }

  async updateRole(id: string, dto: UpdateRoleDto, request: AuthenticatedRequest) {
    return this.write(request, 'roles.manage', async (tx, actorId) => {
      const role = await this.getRole(tx, id);
      assertCustomRole(role);
      if (dto.name && SYSTEM_ROLES.has(dto.name)) assertCustomRole({ name: dto.name, isSystem: false });
      const updated = await tx.role.update({ where: { id }, data: {
        name: dto.name, description: dto.description,
      }, select: roleSelect });
      await this.record(tx, request, actorId, 'ROLE_UPDATED', 'Role', id);
      return roleView(updated);
    });
  }

  async replacePermissions(id: string, dto: PermissionCodesDto, request: AuthenticatedRequest) {
    return this.write(request, 'roles.manage', async (tx, actorId) => {
      const role = await this.getRole(tx, id);
      assertCustomRole(role);
      const permissionIds = await this.permissionIds(tx, dto.permissions);
      await tx.$queryRaw`SELECT id FROM admins WHERE role_id = ${id}::uuid ORDER BY id FOR UPDATE`;
      await tx.rolePermission.deleteMany({ where: { roleId: id } });
      if (permissionIds.length) {
        await tx.rolePermission.createMany({ data: permissionIds.map((permissionId) => ({ roleId: id, permissionId })) });
      }
      const { count } = await tx.session.updateMany({
        where: { admin: { roleId: id }, revokedAt: null }, data: { revokedAt: new Date() },
      });
      await this.record(tx, request, actorId, 'ROLE_PERMISSIONS_UPDATED', 'Role', id,
        { permissionCount: permissionIds.length, revokedSessions: count });
      return roleView(await this.getRole(tx, id));
    });
  }

  async deleteRole(id: string, request: AuthenticatedRequest): Promise<void> {
    await this.write(request, 'roles.manage', async (tx, actorId) => {
      const role = await this.getRole(tx, id);
      assertCustomRole(role);
      if (role._count.admins > 0) throw new ApiException(409, 'ROLE_IN_USE', 'Role is assigned to administrators');
      await tx.role.delete({ where: { id } });
      await this.record(tx, request, actorId, 'ROLE_DELETED', 'Role', id);
    });
  }

  private getRole(tx: Pick<Tx, 'role'>, id: string): Promise<RoleRecord> {
    return tx.role.findUnique({ where: { id }, select: roleSelect }).then((role) => role ?? notFound());
  }

  private async permissionIds(tx: Tx, codes: string[]) {
    assertCustomPermissions(codes);
    const permissions = await tx.permission.findMany({ where: { code: { in: codes } }, select: { id: true } });
    if (permissions.length !== codes.length) throw new ApiException(400, 'VALIDATION_ERROR', 'Unknown permission code');
    return permissions.map(({ id }) => id);
  }

  private async lockUser(tx: Tx, id: string) {
    await tx.$queryRaw`SELECT id FROM admins WHERE id = ${id}::uuid FOR UPDATE`;
    const account = await tx.admin.findUnique({ where: { id }, select: userSelect });
    return account ?? notFound();
  }

  private async protectLastSuper(tx: Tx, target: Prisma.AdminGetPayload<{ select: typeof userSelect }>) {
    if (target.isActive && target.role.name === 'SUPER_ADMIN') {
      const remaining = await tx.admin.count({ where: {
        id: { not: target.id }, isActive: true, role: { name: 'SUPER_ADMIN' },
      } });
      if (!remaining) throw new ApiException(409, 'LAST_SUPER_ADMIN', 'At least one active Super Admin is required');
    }
  }

  private async invalidateAccess(tx: Tx, id: string) {
    const now = new Date();
    const { count } = await tx.session.updateMany({ where: { adminId: id, revokedAt: null }, data: { revokedAt: now } });
    await tx.passwordResetToken.updateMany({ where: { adminId: id, usedAt: null }, data: { usedAt: now } });
    await tx.emailJob.updateMany({
      where: { adminId: id, jobType: 'PASSWORD_RESET', status: { in: ['PENDING', 'PROCESSING'] } },
      data: { status: 'FAILED', lockedAt: null, lockedBy: null, payload: Prisma.JsonNull, lastError: 'Account access changed' },
    });
    return count;
  }

  private sessionActive(session: Prisma.SessionGetPayload<{ select: typeof sessionSelect }>) {
    const now = Date.now();
    return !session.revokedAt && session.expiresAt.getTime() > now &&
      session.createdAt.getTime() + this.config.getOrThrow<number>('SESSION_ABSOLUTE_TIMEOUT_HOURS') * 3_600_000 > now &&
      (session.lastSeenAt ?? session.createdAt).getTime() + this.config.getOrThrow<number>('SESSION_IDLE_TIMEOUT_MINUTES') * 60_000 > now;
  }

  private async write<T>(request: AuthenticatedRequest, permission: string, operation: (tx: Tx, actorId: string) => Promise<T>): Promise<T> {
    const context = request.auth;
    if (!context) throw new ApiException(401, 'UNAUTHORIZED', 'Authentication required');
    try {
      return await this.prisma.$transaction(async (tx) => {
        // Serializes administrator/role invariants across application instances.
        await tx.$queryRaw`SELECT 1 AS locked FROM (SELECT pg_advisory_xact_lock(17829, 21001)) AS lock_result`;
        const actor = await this.lockUser(tx, context.admin.id);
        const session = await tx.session.findFirst({ where: {
          id: context.session.id, adminId: actor.id, tokenHash: context.session.tokenHash,
        }, select: sessionSelect });
        const grant = await tx.rolePermission.findFirst({ where: { roleId: actor.roleId, permission: { code: permission } }, select: { roleId: true } });
        if (!actor.isActive || actor.role.name !== 'SUPER_ADMIN' || !grant || !session || !this.sessionActive(session)) {
          throw new ApiException(403, 'FORBIDDEN', 'Current Super Admin authorization is required');
        }
        return operation(tx, actor.id);
      }, { isolationLevel: 'ReadCommitted', timeout: 15_000 });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') throw new ApiException(409, 'DUPLICATE_RESOURCE', 'A resource with this unique value already exists');
        if (error.code === 'P2003') throw new ApiException(409, 'RESOURCE_IN_USE', 'Resource is referenced by another record');
        if (error.code === 'P2025') notFound();
      }
      throw error;
    }
  }

  private record(tx: Tx, request: AuthenticatedRequest, actorId: string, action: string, entityType: string, entityId: string, metadata?: Record<string, string | number | boolean>) {
    return this.audits.record({ adminId: actorId, requestId: request.requestId, action, entityType, entityId, metadata }, tx);
  }
}
