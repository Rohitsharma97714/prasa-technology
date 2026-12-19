import { randomBytes } from 'node:crypto';

import type { ConfigService } from '@nestjs/config';

import type { PrismaService } from '../../../prisma/prisma.service';
import type { RolesService } from '../../roles/roles.service';
import { SessionService } from './session.service';

describe('SessionService', () => {
  const sessionModel = {
    findUnique: jest.fn(),
    updateMany: jest.fn(),
    create: jest.fn(),
    deleteMany: jest.fn(),
  };
  const prisma = { session: sessionModel } as unknown as PrismaService;
  const rolesMock = {
    getAdminAuthorization: jest.fn(),
  };
  const roles = rolesMock as unknown as RolesService;
  const configValues: Record<string, string | number> = {
    SESSION_COOKIE_NAME: 'prasa_admin_session',
    SESSION_IDLE_TIMEOUT_MINUTES: 30,
    SESSION_ABSOLUTE_TIMEOUT_HOURS: 8,
    NODE_ENV: 'test',
  };
  const config = {
    getOrThrow: (name: string) => configValues[name],
  } as ConfigService;
  const service = new SessionService(prisma, roles, config);
  const token = randomBytes(32).toString('base64url');
  const adminAuthorization = {
    id: 'admin-id',
    fullName: 'Test Admin',
    email: 'admin@example.test',
    isActive: true,
    role: 'EDITOR',
    permissions: ['blogs.read'],
  };

  function createSession(overrides: Record<string, unknown> = {}) {
    const now = Date.now();
    return {
      id: 'session-id',
      adminId: 'admin-id',
      tokenHash: service.hashToken(token),
      createdAt: new Date(now - 60_000),
      expiresAt: new Date(now + 7 * 60 * 60 * 1000),
      revokedAt: null,
      lastSeenAt: new Date(now - 60_000),
      ...overrides,
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
    sessionModel.findUnique.mockResolvedValue(createSession());
    sessionModel.updateMany.mockResolvedValue({ count: 1 });
    rolesMock.getAdminAuthorization.mockResolvedValue(adminAuthorization);
  });

  it('resolves an active session and the current database permissions', async () => {
    const context = await service.resolve(token);

    expect(context?.admin.permissions).toEqual(['blogs.read']);
    expect(context?.session.id).toBe('session-id');
    expect(roles.getAdminAuthorization).toHaveBeenCalledWith('admin-id');
  });

  it('rejects idle, absolute-expired, revoked, and inactive sessions', async () => {
    const idleExpired = createSession({
      lastSeenAt: new Date(Date.now() - 31 * 60_000),
    });
    sessionModel.findUnique.mockResolvedValueOnce(idleExpired);
    await expect(service.resolve(token)).resolves.toBeNull();
    expect(sessionModel.updateMany).toHaveBeenCalled();

    const absoluteExpired = createSession({
      createdAt: new Date(Date.now() - 9 * 60 * 60_000),
    });
    sessionModel.findUnique.mockResolvedValueOnce(absoluteExpired);
    await expect(service.resolve(token)).resolves.toBeNull();

    sessionModel.findUnique.mockResolvedValueOnce(
      createSession({ revokedAt: new Date() }),
    );
    await expect(service.resolve(token)).resolves.toBeNull();

    rolesMock.getAdminAuthorization.mockResolvedValueOnce({
      ...adminAuthorization,
      isActive: false,
    });
    sessionModel.findUnique.mockResolvedValueOnce(createSession());
    await expect(service.resolve(token)).resolves.toBeNull();
  });

  it('updates activity only after the write-throttling interval', async () => {
    const recentlySeen = createSession({
      lastSeenAt: new Date(Date.now() - 2 * 60_000),
    });
    sessionModel.findUnique.mockResolvedValueOnce(recentlySeen);
    await service.resolve(token);
    expect(sessionModel.updateMany).not.toHaveBeenCalled();

    const olderActivity = createSession({
      lastSeenAt: new Date(Date.now() - 6 * 60_000),
    });
    sessionModel.findUnique.mockResolvedValueOnce(olderActivity);
    await service.resolve(token);
    expect(sessionModel.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: 'session-id', revokedAt: null }),
        data: expect.objectContaining({ lastSeenAt: expect.any(Date) }),
      }),
    );
  });

  it('stores only a SHA-256 token hash and returns the raw token for the cookie', async () => {
    sessionModel.create.mockResolvedValue({ id: 'new-session-id' });

    const result = await service.create('admin-id');
    const stored = sessionModel.create.mock.calls[0]?.[0].data.tokenHash as string;

    expect(result.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(stored).toMatch(/^[a-f0-9]{64}$/);
    expect(stored).not.toBe(result.token);
    expect(stored).toBe(service.hashToken(result.token));
  });
});
