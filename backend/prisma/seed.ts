import * as argon2 from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { isEmail } from 'class-validator';

import { PrismaClient } from '../src/generated/prisma/client';
import { ARGON2ID_OPTIONS } from '../src/modules/auth/services/password.service';
import { assertPasswordPolicy } from '../src/modules/auth/services/password-policy';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set before seeding.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

const roleNames = ['SUPER_ADMIN', 'ADMIN', 'EDITOR'] as const;

const permissions = [
  ['dashboard.read', 'dashboard', 'View the administration dashboard.'],
  ['services.read', 'services', 'Read service content.'],
  ['services.create', 'services', 'Create service drafts.'],
  ['services.update', 'services', 'Update service content.'],
  ['services.delete', 'services', 'Delete services.'],
  ['services.publish', 'services', 'Publish and unpublish services.'],
  ['projects.read', 'projects', 'Read project content.'],
  ['projects.create', 'projects', 'Create project drafts.'],
  ['projects.update', 'projects', 'Update project content.'],
  ['projects.delete', 'projects', 'Delete projects.'],
  ['projects.publish', 'projects', 'Publish and unpublish projects.'],
  ['blogs.read', 'blogs', 'Read blog content.'],
  ['blogs.create', 'blogs', 'Create blog drafts.'],
  ['blogs.update', 'blogs', 'Update blog content.'],
  ['blogs.delete', 'blogs', 'Delete blog posts.'],
  ['blogs.publish', 'blogs', 'Publish and schedule blog posts.'],
  ['categories.manage', 'categories', 'Manage content categories and tags.'],
  ['enquiries.read', 'enquiries', 'Read customer enquiries.'],
  ['enquiries.update', 'enquiries', 'Update enquiries and add notes.'],
  ['enquiries.delete', 'enquiries', 'Delete enquiries.'],
  ['media.upload', 'media', 'Upload media.'],
  ['media.update', 'media', 'Update media metadata.'],
  ['media.delete', 'media', 'Delete unreferenced media.'],
  ['testimonials.manage', 'testimonials', 'Manage testimonials.'],
  ['users.manage', 'users', 'Manage administrator accounts.'],
  ['roles.manage', 'roles', 'Manage roles and permissions.'],
  ['settings.manage', 'settings', 'Manage website settings.'],
  ['audit-logs.read', 'audit-logs', 'Read administrative activity logs.'],
  ['redirects.manage', 'redirects', 'Manage URL redirects.'],
] as const;

const editorPermissions = [
  'dashboard.read',
  'services.read',
  'services.create',
  'services.update',
  'projects.read',
  'projects.create',
  'projects.update',
  'blogs.read',
  'blogs.create',
  'blogs.update',
  'media.upload',
  'media.update',
];

const adminPermissions = permissions
  .map(([code]) => code)
  .filter((code) =>
    ![
      'users.manage',
      'roles.manage',
      'audit-logs.read',
      'enquiries.delete',
    ].includes(code),
  );

const services = [
  {
    title: 'Web Development',
    slug: 'web-development',
    description: 'Modern, responsive and scalable web solutions.',
  },
  {
    title: 'App Development',
    slug: 'app-development',
    description: 'Reliable mobile applications for modern businesses.',
  },
  {
    title: 'Digital Marketing & SEO',
    slug: 'digital-marketing-seo',
    description: 'Improve online visibility and reach your audience.',
  },
  {
    title: 'Content Writing',
    slug: 'content-writing',
    description: 'Professional content that communicates your brand.',
  },
  {
    title: 'Cyber Security',
    slug: 'cyber-security',
    description: 'Protect your digital assets and business systems.',
  },
  {
    title: 'IT Solutions',
    slug: 'it-solutions',
    description: 'Technology solutions tailored to business needs.',
  },
] as const;

async function seed(): Promise<void> {
  const roles = new Map<string, string>();
  for (const name of roleNames) {
    const role = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, isSystem: true },
    });
    roles.set(name, role.id);
  }

  const permissionIds = new Map<string, string>();
  for (const [code, module, description] of permissions) {
    const permission = await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code, module, description },
    });
    permissionIds.set(code, permission.id);
  }

  const allPermissionIds = [...permissionIds.values()];
  const mappings = [
    {
      role: 'SUPER_ADMIN',
      codes: [...permissionIds.keys()],
    },
    {
      role: 'ADMIN',
      codes: adminPermissions,
    },
    {
      role: 'EDITOR',
      codes: editorPermissions,
    },
  ];

  for (const mapping of mappings) {
    const roleId = roles.get(mapping.role);
    if (!roleId) {
      throw new Error(`Missing seeded role: ${mapping.role}`);
    }

    const permissionIdsForRole = mapping.codes
      .map((code) => permissionIds.get(code))
      .filter((id): id is string => id !== undefined);
    if (mapping.role === 'ADMIN') {
      const deleteEnquiriesPermissionId = permissionIds.get('enquiries.delete');
      if (deleteEnquiriesPermissionId) {
        await prisma.rolePermission.deleteMany({
          where: {
            roleId,
            permissionId: deleteEnquiriesPermissionId,
          },
        });
      }
    }
    await prisma.rolePermission.createMany({
      data: permissionIdsForRole.map((permissionId) => ({
        roleId,
        permissionId,
      })),
      skipDuplicates: true,
    });
  }

  if (allPermissionIds.length !== permissions.length) {
    throw new Error('Permission seed is incomplete.');
  }

  for (const [displayOrder, service] of services.entries()) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: {
        ...service,
        shortDescription: service.description,
        status: 'DRAFT',
        displayOrder,
      },
    });
  }

  const settings = [
    {
      key: 'company_name',
      value: 'PRASA Technology Private Limited',
      description: 'Company name shown on the website.',
    },
    {
      key: 'website_title',
      value: 'PRASA Technology | Technology & Digital Solutions',
      description: 'Default website title.',
    },
    {
      key: 'default_seo_title',
      value: 'PRASA Technology | Technology & Digital Solutions',
      description: 'Default SEO title.',
    },
  ];

  for (const setting of settings) {
    await prisma.websiteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: { ...setting, isPublic: true },
    });
  }

  await seedInitialAdmin(roles.get('SUPER_ADMIN'));
}

async function seedInitialAdmin(superAdminRoleId: string | undefined): Promise<void> {
  const fullName = process.env.ADMIN_FULL_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const suppliedCredentials = [fullName, email, password].filter(Boolean).length;

  if (suppliedCredentials === 0) {
    console.info('Initial administrator not created; credentials were not provided.');
    return;
  }

  if (
    suppliedCredentials !== 3 ||
    !superAdminRoleId ||
    !email ||
    !fullName ||
    !password ||
    fullName.length > 120 ||
    !isEmail(email) ||
    password.length === 0
  ) {
    throw new Error(
      'Provide a valid ADMIN_FULL_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD.',
    );
  }

  assertPasswordPolicy(password);
  const passwordHash = await argon2.hash(password, ARGON2ID_OPTIONS);
  await prisma.$transaction(
    async (transaction) => {
      const existing = await transaction.admin.findUnique({
        where: { email },
        select: { roleId: true },
      });
      if (existing) {
        if (existing.roleId === superAdminRoleId) {
          console.info('Initial administrator is present.');
          return;
        }

        throw new Error('Bootstrap email already belongs to another role.');
      }

      const existingSuperAdmin = await transaction.admin.findFirst({
        where: { roleId: superAdminRoleId },
        select: { id: true },
      });
      if (existingSuperAdmin) {
        throw new Error(
          'Refusing to create an additional bootstrap super administrator.',
        );
      }

      await transaction.admin.create({
        data: {
          fullName,
          email,
          passwordHash,
          roleId: superAdminRoleId,
          isActive: true,
        },
      });
    },
    { isolationLevel: 'Serializable' },
  );
  console.info('Initial administrator is present.');
}

void seed()
  .catch((error: unknown) => {
    const errorType = error instanceof Error ? error.name : 'Unknown error';
    console.error(`Seed failed (${errorType}).`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
