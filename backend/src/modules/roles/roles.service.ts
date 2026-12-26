import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service';

export interface AdminAuthorization {
  id: string;
  fullName: string;
  email: string;
  isActive: boolean;
  role: string;
  permissions: string[];
}

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAdminAuthorization(
    adminId: string,
  ): Promise<AdminAuthorization | null> {
    const admin = await this.prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        fullName: true,
        email: true,
        isActive: true,
        role: {
          select: {
            name: true,
            rolePermissions: {
              select: {
                permission: { select: { code: true } },
              },
            },
          },
        },
      },
    });

    if (!admin) {
      return null;
    }

    return {
      id: admin.id,
      fullName: admin.fullName,
      email: admin.email,
      isActive: admin.isActive,
      role: admin.role.name,
      permissions: admin.role.rolePermissions.map(
        ({ permission }) => permission.code,
      ),
    };
  }
}
