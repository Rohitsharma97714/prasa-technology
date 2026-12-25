// Run only in the explicit one-off production migration container.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { Client } = require('pg');

async function main() {
  if (process.env.PRODUCTION_MIGRATION_APPROVED !== 'true') {
    throw new Error('Production migration has not been approved.');
  }
  const raw = process.env.DATABASE_URL;
  const expected = process.env.PRODUCTION_DATABASE_NAME;
  const url = new URL(raw);
  const target = decodeURIComponent(url.pathname.slice(1));
  if (!['postgres:', 'postgresql:'].includes(url.protocol) ||
      !expected || !target || target !== expected ||
      ['prasa_db', 'prasa_test'].includes(target.toLowerCase()) ||
      url.searchParams.getAll('sslmode').length !== 1 ||
      url.searchParams.get('sslmode') !== 'verify-full' || url.searchParams.has('ssl')) {
    throw new Error('Production migration database identity or TLS configuration is invalid.');
  }
  const client = new Client({ connectionString: raw, connectionTimeoutMillis: 10000 });
  await client.connect();
  try {
    const identity = await client.query('SELECT current_database() AS name');
    if (identity.rows[0]?.name !== expected) {
      throw new Error('Connected database identity does not match the approved database.');
    }
  } finally {
    await client.end();
  }
  const result = spawnSync(
    process.execPath,
    [path.join(__dirname, '../../node_modules/prisma/build/index.js'), 'migrate', 'deploy'],
    { cwd: path.resolve(__dirname, '..'), stdio: 'inherit' },
  );
  if (result.error || result.status !== 0) {
    throw new Error('Production migration did not complete.');
  }
}

main().catch(() => {
  // Do not print connection errors that may include private provider details.
  console.error('Production migration blocked or failed. Verify approval, target identity, TLS and migration status.');
  process.exitCode = 1;
});
