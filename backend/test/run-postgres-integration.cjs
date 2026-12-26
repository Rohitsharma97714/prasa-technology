const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const dotenv = require('dotenv');
const { Client } = require('pg');

const backendDirectory = path.resolve(__dirname, '..');
const nodeModulesDirectory = path.resolve(backendDirectory, '..', 'node_modules');
const prismaCli = path.join(nodeModulesDirectory, 'prisma', 'build', 'index.js');
const jestCli = path.join(nodeModulesDirectory, 'jest', 'bin', 'jest.js');
const testEnvPath = path.join(backendDirectory, '.env.test');
if (fs.existsSync(testEnvPath)) {
  const fileEnvironment = dotenv.parse(
    fs.readFileSync(testEnvPath),
  );
  for (const [key, value] of Object.entries(fileEnvironment)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

const configuredUrl = process.env.TEST_DATABASE_URL;
if (!configuredUrl) {
  throw new Error(
    'Set TEST_DATABASE_URL in backend/.env.test or the process environment.',
  );
}

const databaseUrl = new URL(configuredUrl);
const databaseName = decodeURIComponent(databaseUrl.pathname.slice(1));
if (
  !['postgres:', 'postgresql:'].includes(databaseUrl.protocol) ||
  databaseName !== 'prasa_test' ||
  !['localhost', '127.0.0.1', '::1'].includes(databaseUrl.hostname)
) {
  throw new Error(
    'Integration tests require a local PostgreSQL connection to prasa_test.',
  );
}

const safeUrl = databaseUrl.toString();
const secrets = [
  safeUrl,
  databaseUrl.username,
  databaseUrl.password,
  decodeURIComponent(databaseUrl.username),
  decodeURIComponent(databaseUrl.password),
].filter(Boolean);
const safeOutput = (value) =>
  secrets.reduce(
    (output, secret) => output.replaceAll(secret, '[redacted]'),
    value,
  );

function runNode(script, args, label, env) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: backendDirectory,
    env,
    encoding: 'utf8',
  });

  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  if (output.trim()) {
    process.stdout.write(safeOutput(output));
  }
  if (result.error || result.status !== 0) {
    throw new Error(`${label} failed; exit status ${result.status ?? 'unknown'}.`);
  }
}

async function assertDatabaseIdentity() {
  const client = new Client({ connectionString: safeUrl });
  await client.connect();
  try {
    const result = await client.query(
      'SELECT current_database() AS database_name',
    );
    if (result.rows[0]?.database_name !== 'prasa_test') {
      throw new Error('Connected database identity is not prasa_test.');
    }
  } finally {
    await client.end();
  }
}

async function main() {
  await assertDatabaseIdentity();
  const env = {
    ...process.env,
    DATABASE_URL: safeUrl,
    NODE_ENV: 'test',
    STORAGE_PROVIDER: 'local',
    PRODUCTION_DEPLOYMENT_APPROVED: 'false',
    PORT: '4000',
    FRONTEND_URL: 'http://localhost:3000',
    SESSION_SECRET: randomBytes(32).toString('base64url'),
    REVALIDATION_SECRET: randomBytes(32).toString('base64url'),
    PASSWORD_RESET_DELIVERY_ENABLED: 'false',
    ENQUIRY_NOTIFICATION_DELIVERY_ENABLED: 'false',
    ENQUIRIES_ENABLED: 'true',
  };
  delete env.ADMIN_FULL_NAME;
  delete env.ADMIN_EMAIL;
  delete env.ADMIN_PASSWORD;

  runNode(prismaCli, ['generate'], 'Prisma Client generation', env);
  runNode(prismaCli, ['migrate', 'deploy'], 'Test database migrations', env);
  runNode(
    jestCli,
    [
      '--config',
      './test/jest-integration.json',
      '--runInBand',
    ],
    'PostgreSQL content and authentication integration tests',
    env,
  );
  runNode(
    prismaCli,
    ['migrate', 'status'],
    'Test database migration status',
    env,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : 'Integration runner failed.');
  process.exitCode = 1;
});
