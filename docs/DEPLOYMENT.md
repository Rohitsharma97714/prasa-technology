
# Deployment and Infrastructure Document

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | Deployment Strategy |
| Version | 1.0 |
| Architecture | Modular Monolith |
| Containerization | Docker |
| Local Infrastructure | Docker Compose |
| CI/CD | GitHub Actions |
| Database | PostgreSQL |
| Reverse Proxy | Nginx or Managed Equivalent |
| Hosting | To Be Finalized |
| Status | Proposed for Approval |

---

## 1. Purpose

This document defines the development,
staging and production infrastructure,
environment configuration, deployment
workflow, monitoring, backup and recovery
strategy for the PRASA corporate website.

---

## 2. Deployment Objectives

- Reliable application deployment.
- Secure production infrastructure.
- Repeatable environment configuration.
- Automated build validation.
- Controlled database migrations.
- Minimum deployment downtime.
- Reliable backups.
- Documented recovery procedures.
- Cost-effective initial infrastructure.

---

## 3. Environments

### Development

Purpose:

- Local application development.
- Feature implementation.
- Debugging.
- Developer testing.

### Testing

Purpose:

- Automated unit and integration tests.
- Isolated database operations.
- End-to-end testing.

### Staging

Purpose:

- Production-like validation.
- Integration verification.
- Stakeholder review.
- User acceptance testing.

### Production

Purpose:

- Official public website.
- Live customer enquiries.
- Authorized administration.

Production credentials and customer data
shall not be reused in development.

---

## 4. Development Prerequisites

Required tools:

- Visual Studio Code.
- Git.
- GitHub.
- Supported Node.js LTS version.
- npm.
- Docker Desktop.
- Docker Compose.
- WSL2 where required on Windows.
- Postman.
- Modern web browser.

Exact versions shall be recorded after
project initialization.

---

## 5. Local Development Architecture

| Component | Host | Port |
|---|---|---|
| Next.js | localhost | 3000 |
| NestJS | localhost | 4000 |
| PostgreSQL | localhost | 5432 |

PostgreSQL shall initially run through
Docker Compose.

Next.js and NestJS may run directly on
the developer machine.

The local database port should be bound
to localhost rather than all interfaces.

---

## 6. Infrastructure Directory

infrastructure/
|-- docker/
|   |-- frontend.Dockerfile
|   |-- backend.Dockerfile
|
|-- nginx/
|   |-- nginx.conf
|
|-- scripts/
|   |-- backup.sh
|   |-- restore.sh
|   |-- deploy.sh

compose.yaml

These files shall be created during the
implementation and deployment phases.

---

## 7. Local Database Configuration

Proposed database:

- Name: prasa_db
- Host: localhost
- Port: 5432
- Username: environment-defined
- Password: environment-defined

Docker Compose shall configure:

- Supported PostgreSQL image.
- Persistent database volume.
- Environment variables.
- Database health check.
- Local network restrictions.
- Appropriate restart policy.

Database credentials shall not be hardcoded
in committed Compose files.

---

## 8. Environment Variables

### Root Configuration

- POSTGRES_DB
- POSTGRES_USER
- POSTGRES_PASSWORD

### Frontend Configuration

- NEXT_PUBLIC_SITE_URL
- NEXT_PUBLIC_API_BASE_URL
- API_INTERNAL_URL
- REVALIDATION_SECRET

### Backend Configuration

- NODE_ENV
- PORT
- DATABASE_URL
- SESSION_SECRET
- SESSION_COOKIE_NAME
- SESSION_IDLE_TIMEOUT_MINUTES
- SESSION_ABSOLUTE_TIMEOUT_HOURS
- AUTH_LOGIN_ACCOUNT_LIMIT
- AUTH_LOGIN_ACCOUNT_WINDOW_MINUTES
- PASSWORD_RESET_TOKEN_TTL_MINUTES
- PASSWORD_RESET_DELIVERY_ENABLED
- ENQUIRIES_ENABLED
- ENQUIRY_NOTIFICATION_DELIVERY_ENABLED
- RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY
- SMTP_SECURE
- SMTP_CONNECTION_TIMEOUT_MS
- SMTP_GREETING_TIMEOUT_MS
- SMTP_SOCKET_TIMEOUT_MS
- EMAIL_WORKER_INTERVAL_MS
- FRONTEND_URL
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASSWORD
- MAIL_FROM
- ENQUIRY_NOTIFICATION_EMAIL
- STORAGE_PROVIDER
- STORAGE_BUCKET
- STORAGE_ACCESS_KEY
- STORAGE_SECRET_KEY
- REVALIDATION_SECRET

Optional configuration may include:

- Monitoring provider configuration.
- Storage region.
- Storage endpoint.
- Session timeout values.
- Rate limiting configuration.

Rules:

- Commit example files with placeholders.
- Never commit actual environment files.
- Validate required variables during startup.
- Restrict access to production secrets.
- Keep private values outside NEXT_PUBLIC variables.

Authentication defaults are a 30-minute idle timeout, an eight-hour absolute
session lifetime, a five-attempt account login window over 15 minutes, and
a 15-minute reset-token lifetime (reserved for a future enabled workflow).
`PASSWORD_RESET_DELIVERY_ENABLED` must remain `false`; startup rejects `true`
until an approved delivery implementation exists. Production cookies are
secure automatically when `NODE_ENV=production`.

---

## 9. Local Setup Workflow

The following commands are proposed for use
after application initialization.

### Start PostgreSQL

    docker compose up -d postgres

### Install Dependencies

    npm ci

The root npm workspace configuration
shall be established during project setup.

### Apply Development Migrations

From the backend workspace:

    npx prisma migrate dev
    npx prisma generate

### Start Frontend

From frontend:

    npm run dev

### Start Backend

From backend:

    npm run start:dev

### Verify Services

- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- API documentation: http://localhost:4000/api/docs

These commands depend on the actual scripts,
workspace setup and installed framework versions.

### Implemented Local Commands

The root npm workspaces are `frontend` and `backend`. Create both local
environment files from their `.env.example` files, then use:

```powershell
npm install
npm run db:up
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
npm run dev:backend
```

The default `npm run dev` continues to run Next.js. The backend runs on port
4000; Prisma CLI commands run in the backend workspace and use its ignored
`backend\.env`. Keep its database credentials aligned with root `.env`, which
Docker Compose reads. `npm run db:down` stops PostgreSQL without removing the
persistent `prasa_postgres_data` volume.

Backend migrations are development migrations (`prisma migrate dev`) and must
be reviewed before applying. Production migration deployment is available as
`npm run prisma:deploy --workspace=backend`; no reset or volume deletion
command is provided.

---

## 10. Production Architecture

```mermaid
flowchart TD
    U[Website Visitors]
    DNS[Domain and DNS]
    CDN[Optional CDN]
    RP[HTTPS Reverse Proxy]

    U --> DNS
    DNS --> CDN
    CDN --> RP

    RP --> F[Next.js Frontend]
    RP --> B[NestJS Backend]

    F --> B
    B --> DB[(Private PostgreSQL)]
    B --> S[Object Storage]
    B --> E[Email Provider]

    DB --> BK[Encrypted Backups]
```

The reverse proxy shall route:

- Website requests to Next.js.
- API requests under /api/v1 to NestJS.

Production database access shall remain private.

The application does not enable Express `trust proxy` by default. Before
deploying behind a reverse proxy, configure trust only for the exact proxy
addresses/hops and require that proxy to remove and replace client-supplied
forwarded headers. Do not trust arbitrary `X-Forwarded-*` headers. The
configured `FRONTEND_URL` must be the browser-visible trusted origin used by
CSRF validation. Production should route frontend and API through the
documented same-origin architecture.

---

## 11. Hosting Strategy

Potential hosting approaches:

### Option A: Virtual Private Server

- Docker-based deployment.
- Nginx reverse proxy.
- Greater infrastructure control.
- Requires server maintenance.

### Option B: Managed Cloud Platform

- Managed application deployment.
- Managed PostgreSQL.
- Simplified infrastructure operations.
- Provider-dependent pricing.

### Option C: Hybrid Deployment

- Managed frontend hosting.
- Separate managed backend.
- Managed PostgreSQL.
- External object storage.

The initial recommendation is a simple
Node.js-compatible managed platform or
a properly maintained VPS.

The final provider shall be selected
according to budget, security, operational
support and business requirements.

---

## 12. Domain and DNS

Proposed domain:

    prasatechnology.com

Domain availability and ownership have
not yet been verified.

Requirements:

- Company-controlled registrar account.
- Approved domain name.
- Correct DNS records.
- HTTPS certificate.
- Canonical www or non-www hostname.
- Permanent canonical hostname redirect.
- Automatic domain renewal where approved.

Domain ownership shall remain with the company.

---

## 13. HTTPS and SSL

Production shall use HTTPS.

Requirements:

- Valid TLS certificate.
- Automatic certificate renewal.
- HTTP-to-HTTPS redirection.
- Secure session cookies.
- Secure internal connections where applicable.
- Appropriate security headers.
- Certificate expiration monitoring.

HSTS shall be enabled after HTTPS verification.

---

## 14. Containerization

Production application images should use:

- Supported Node.js base images.
- Multi-stage builds.
- Dependency lock files.
- Minimal runtime dependencies.
- Non-root execution where practical.
- Health checks.
- Appropriate resource limits.

Separate images may be created for:

- Next.js frontend.
- NestJS backend.

Containers shall not store persistent
customer data in ephemeral filesystems.

---

## 15. CI/CD Strategy

Tool: GitHub Actions

### Continuous Integration

On pull requests:

1. Checkout repository.
2. Configure supported Node.js version.
3. Install locked dependencies.
4. Run lint checks.
5. Run TypeScript checks.
6. Run unit tests.
7. Run integration tests.
8. Build frontend.
9. Build backend.
10. Review security checks.

### Staging Deployment

After approved integration changes:

1. Build application artifacts.
2. Deploy to staging.
3. Apply approved database migrations.
4. Verify health checks.
5. Run smoke tests.
6. Perform stakeholder review.

### Production Deployment

After release approval:

1. Create release version.
2. Verify successful CI checks.
3. Create or verify current database backup.
4. Build approved production artifacts.
5. Apply reviewed database migrations.
6. Deploy backend.
7. Deploy frontend.
8. Verify application health.
9. Run production smoke tests.
10. Monitor application behavior.

Production deployment shall require
appropriate approval.

---

## 16. GitHub Workflow Files

Proposed files:

.github/workflows/
|-- ci.yml
|-- deploy-staging.yml
|-- deploy-production.yml

Workflows shall use:

- Restricted permissions.
- Secure deployment credentials.
- Protected deployment environments.
- Reviewed action versions.
- Deployment concurrency controls.
- Clear failure reporting.

---

## 17. Database Deployment

Production database requirements:

- Private connectivity.
- Strong credentials.
- Encrypted connections where supported.
- Persistent storage.
- Automated backups.
- Monitoring.
- Appropriate resource allocation.

Production migration command:

    npx prisma migrate deploy

Rules:

- Review migration SQL.
- Test migrations in staging.
- Avoid destructive migrations without approval.
- Never run migrate reset in production.
- Use backward-compatible migrations where practical.
- Coordinate schema and application changes.

---

## 18. Media Storage

Development uses the private local filesystem adapter. Configure
`STORAGE_LOCAL_ROOT` to a directory outside the web root; the default is
`../.local-storage/media` relative to the backend working directory. Upload
and pixel limits are controlled by `MEDIA_MAX_UPLOAD_BYTES` (maximum 5 MiB)
and `MEDIA_MAX_IMAGE_PIXELS` (maximum 40 million). `.local-storage/` is
ignored by Git and must be included in local backup/cleanup procedures as
appropriate.

A private S3-compatible object-storage adapter is implemented for production
preparation. Startup rejects production local storage and incomplete
configuration. Do not deploy until an actual provider, credential management,
recovery, and access policies have been reviewed and tested (see Section 28).

Requirements:

- Secure storage credentials.
- Public and private access separation.
- Safe storage identifiers.
- Media metadata in PostgreSQL.
- Appropriate cache configuration.
- Storage usage monitoring.
- Recovery and retention strategy.

Media rows and filesystem objects are not part of one atomic transaction.
The service compensates for failed database inserts and reports cleanup
failures; operators must reconcile orphaned files after a reported storage
cleanup failure.

---

## 19. Email Configuration

Use an approved transactional email provider.

Requirements:

- Secure SMTP or approved email API.
- Verified sender identity.
- SPF configuration.
- DKIM configuration.
- Appropriate DMARC policy.
- Delivery monitoring.
- Bounded retry mechanism.
- Secure password recovery emails.

Email failures shall not cause saved
customer enquiries to be lost.

---

## 20. Backup Strategy

Proposed initial backup schedule:

- Daily database backups.
- Backup before risky production migrations.
- Periodic media recovery verification.
- Regular restore testing.

Proposed targets:

- Recovery Point Objective: 24 hours.
- Recovery Time Objective: 4 hours.

Backup requirements:

- Encryption.
- Restricted access.
- Approved retention period.
- Separate failure domain where practical.
- Backup failure alerts.
- Documented restoration process.

Targets shall be confirmed according to
business requirements and hosting capability.

---

## 21. Monitoring and Logging

Monitor:

- Website availability.
- Backend health.
- Database connectivity.
- CPU usage.
- Memory usage.
- Disk usage.
- API latency.
- HTTP error rates.
- Email job failures.
- Backup status.
- Certificate expiration.
- Storage usage.

Logging shall include:

- Structured application logs.
- Request correlation identifiers.
- Error information.
- Deployment events.
- Administrative audit logs.

Sensitive information shall be redacted.

---

## 22. Rollback Strategy

If a deployment fails:

1. Stop further deployment changes.
2. Identify the affected components.
3. Restore the previous compatible application version.
4. Evaluate database migration compatibility.
5. Apply a reviewed forward fix where appropriate.
6. Restore database backups only when necessary
   and with approval for potential data loss.
7. Verify application health.
8. Run smoke tests.
9. Document the incident.

Application rollback shall not assume
database schema rollback is automatically safe.

---

## 23. Production Smoke Tests

Verify:

- Homepage loads.
- Main navigation works.
- All service pages load.
- Published projects load.
- Published blogs load.
- Enquiry submission works.
- Email notification processing works.
- Administrator login works.
- Protected APIs reject unauthorized requests.
- Media delivery works.
- Sitemap is available.
- HTTPS is active.
- Health checks succeed.

Production test enquiries shall be clearly
identified and handled according to policy.

---

## 24. Production Release Checklist

- [ ] Hosting provider approved.
- [ ] Domain registered and configured.
- [ ] Production environment configured.
- [ ] Secrets securely configured.
- [ ] Database configured.
- [ ] Database migrations applied.
- [ ] Frontend deployed.
- [ ] Backend deployed.
- [ ] HTTPS enabled.
- [ ] Reverse proxy configured.
- [ ] Media storage configured.
- [ ] Email provider configured.
- [ ] Backups enabled.
- [ ] Restore procedure tested.
- [ ] Monitoring enabled.
- [ ] Security checks completed.
- [ ] SEO configuration verified.
- [ ] Google Search Console configured.
- [ ] Analytics consent configuration verified.
- [ ] Production smoke tests passed.
- [ ] Stakeholder approval received.

---

## 25. Maintenance Schedule

### Daily

- Monitor availability.
- Review critical errors.
- Verify backup completion.

### Weekly

- Review dependency alerts.
- Review email delivery failures.
- Review resource usage.

### Monthly

- Apply approved security updates.
- Review administrator access.
- Review performance.
- Verify backup restoration according to policy.

### Periodically

- Review infrastructure capacity.
- Review privacy and retention requirements.
- Review incident response procedures.
- Review disaster recovery readiness.

---

## 26. Pending Decisions

- Final hosting provider.
- Hosting budget.
- Domain availability.
- Production database provider.
- Object storage provider.
- Email provider.
- Monitoring provider.
- Backup retention.
- Deployment approval ownership.

---

## 27. Admin frontend local and production routing

- Run PostgreSQL, the NestJS API on port 4000 and Next.js on port 3000.
- Open `http://localhost:3000/admin/login`. Browser administrative requests
  use same-origin `/api/v1`; Next.js development rewrites forward them to
  `http://localhost:4000/api/v1` by default.
- Keep backend `FRONTEND_URL=http://localhost:3000` for this setup. Use one
  consistent hostname, not alternating localhost and 127.0.0.1, because
  cookies and Origin verification are host/origin sensitive.
- For a local production-mode build without a separate reverse proxy, put
  `BACKEND_API_ORIGIN=http://localhost:4000` in the ignored
  `frontend/.env.local` before building. Do not put credentials in this value.
- In production route `/api/v1/*` to NestJS on the same HTTPS origin as Next.js
  at the verified reverse proxy. Forward Cookie, Set-Cookie, Origin and
  X-CSRF-Token unchanged; do not cache private responses. Configure secure
  session cookies and the browser-visible FRONTEND_URL. Do not enable
  password-reset delivery until approved SMTP and encryption configuration
  have been validated. The email recovery link `/reset-password` and
  `/admin/reset-password` use the same form.
- Initialize an actual administrator through the existing protected seed
  procedure if no administrator exists. Never add real credentials to Git.
  The UI does not create default users or sample company content.

### Public frontend API configuration

Next.js server components read only NestJS public endpoints using the
server-only `BACKEND_API_ORIGIN`. During development the default is
`http://localhost:4000`. For local production-mode verification, set the
following in the ignored `frontend/.env.local` (retain existing settings):

```dotenv
BACKEND_API_ORIGIN=http://localhost:4000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_ENQUIRIES_ENABLED=false
SITE_INDEXING_ENABLED=false
```

Keep the backend's `FRONTEND_URL=http://localhost:3000` and
`ENQUIRIES_ENABLED=false` until a controlled local submission test. Never put
private credentials in NEXT_PUBLIC variables. Restart processes after changing
server configuration and rebuild after changing NEXT_PUBLIC flags. Browser
requests (including media and enquiries) use fixed same-origin `/api/v1`.
Both frontend and backend enquiry flags must be true to accept submissions.
Delivery flags remain independently disabled for test submissions.

In production set BACKEND_API_ORIGIN to the trusted internal HTTP(S) NestJS
origin reachable by Next.js at runtime, and set NEXT_PUBLIC_SITE_URL to the
real browser-visible HTTPS canonical origin before building. Route the public
and admin API paths to NestJS on that same browser-visible origin. Do not expose
a private backend origin in client configuration. The redirect proxy constructs
absolute destinations from NEXT_PUBLIC_SITE_URL, never incoming Host headers.
Exclude the admin/recovery routes, API paths, Next internals and dotted asset
paths from CMS redirects. Source query strings are not forwarded or preserved;
redirect responses are no-store. Backend failure in redirect lookup falls
through to regular routing.

All dynamic content is fetched with no-store and request-local memoization.
A new document request or browser refresh reflects publication; an existing
client-side layout may be reused until navigation/refresh. Builds do not need a
running API. Optional homepage/chrome sections omit unavailable data; primary
list/detail routes retain error states. At present the public list explorers
collect at most ten 100-record API pages per collection, failing visibly above
that bound instead of silently truncating. Menu/featured/homepage previews are
intentionally shorter. Plan server-side search/pagination and a carefully
invalidated cache for larger catalogs. The public proxy makes an additional
bounded lookup per eligible navigation; SSR requests share the backend's
server IP. Load-test and tune rate limits/proxy trust for the deployed topology
before production (do not trust arbitrary client-supplied forwarding headers).

Keep indexing disabled until company content and canonical domain are approved.
When enabled, only published records and nonempty listing pages enter the
sitemap. Blog canonical overrides are restricted to same-origin article
paths; cross-origin or invalid values fall back to the actual article URL.
No image optimizer cache is used for CMS media that may change visibility.

## 28. Production preparation without a selected provider

**Status:** No domain, hosting, business mailbox, external PostgreSQL, SMTP
provider or private object bucket has been selected. The repository contains
preparation only. There is no automatic production deployment.

### 28.1 Configuration and container review

The root Dockerfile has separate backend, Next.js standalone frontend and
one-off migration targets. Docker Compose production configuration binds
application ports to host loopback, uses distinct production credentials, and
never starts or attaches the local PostgreSQL container/volume. It requires
an external PostgreSQL service and separate private object storage. No seed
or migration is run automatically. A host reverse proxy must provide HTTPS
and route API requests directly to NestJS on the same browser-visible origin.
The frontend's server-to-server origin is `http://backend:4000` on the
private Compose network. This setup assumes a single host and single backend
instance; other hosting architectures must adapt it.

To review or build container images locally (no launch, no connections to
production), copy the **templates only if the destination does not exist**:

```powershell
if (!(Test-Path .env.production)) { Copy-Item .env.production.example .env.production }
if (!(Test-Path .env.production.migrations)) { Copy-Item .env.production.migrations.example .env.production.migrations }
docker compose --env-file .env.production -f compose.production.yaml config --quiet
docker compose --env-file .env.production -f compose.production.yaml build
```

Do not run production Compose up or the migration profile yet. Do not paste
populated config output, container inspect environment values or credentials
into tickets or chats. These .env files are ignored; the Docker build context
excludes all environment files, local media and backup archives. The backend
will reject production startup until explicitly approved, supplied with a
browser-visible HTTPS origin, separate random 32-byte hex secrets, a dedicated
non-development PostgreSQL URL with sslmode=verify-full, and complete S3
configuration. Placeholder values must be replaced securely after provider
selection. Verify PostgreSQL certificate trust with provider instructions; use
a trusted CA and never disable server verification.

The migration target additionally requires PRODUCTION_MIGRATION_APPROVED=true
and a matching PRODUCTION_DATABASE_NAME. Before applying any migration, it
checks the URL and queries current_database() using its separate migration
credentials. Do not approve until a backup, rollback/forward-recovery plan,
migration review and deployment window have been agreed. Migrator privileges
must not be granted to the runtime role. Validate role grants, including new
tables and required sequences. Only after that review may the release owner
explicitly run the migration job. Never point it at prasa_db or prasa_test.

### 28.2 Private object storage

The production media adapter supports the AWS S3 API using private object
keys, streaming reads, conditional non-overwriting writes, and exact-key
deletion. Select an S3-compatible **general-purpose** bucket/provider that
supports these operations and conditional writes. Storage credentials belong
only to the backend, not to NEXT_PUBLIC variables or the frontend container.
Configure STORAGE_PROVIDER=s3, STORAGE_BUCKET, STORAGE_REGION and scoped
credentials. STORAGE_ENDPOINT is optional for AWS; an alternative provider
must use an HTTPS origin. STORAGE_FORCE_PATH_STYLE may be required by a
compatible endpoint. Configure temporary token credentials when supported
and plan secure rotation. Use least-privilege object permissions for the
dedicated bucket, no public ACLs or bucket policy, encryption at rest and
versioning/retention according to the data policy. A provider-specific
credential mechanism or secret manager can be adopted when selected.
Public media stays behind the CMS visibility check; do not expose a bucket
URL or CDN until visibility and revocation semantics are tested.

Provider changes do **not** migrate existing objects. The application refuses
to read or delete a record assigned to a different provider. Do not change
existing storageProvider values manually to make them appear migrated. If
approved media must be transferred, back up database and objects, copy and
verify every referenced key and checksum, then use a separately reviewed
migration and transactional metadata reconciliation. Local developer test
images should not be imported into production. Object/database transactions
are not atomic across systems; storage cleanup can leave an orphan. Plan
a reviewed reconciliation process with backup and retention safeguards rather
than deleting unrecognized keys.

### 28.3 Backup, restore and recovery

For an optional **local development** DB backup, from repository root run
`powershell -NoProfile -File scripts/backup-local-db.ps1` (the script expects
the existing local prasa_app/prasa_db Compose configuration). It checks the
database identity, creates a custom-format PostgreSQL archive inside the
local container, checks its table of contents, copies the binary file into
ignored backups/ and displays a SHA-256 checksum. It removes only its own
temporary file. No restore or database mutation is performed. Restrict the
backup directory to authorized users; archives can contain personal data,
password hashes and reset/session records. Back up local media separately
if needed. A successful archive listing is not a restore test.

For production, configure managed automated encrypted PostgreSQL backups
and point-in-time recovery, plus private bucket backup/versioning. Define
retention, RPO/RTO, encryption key custody, access logs and off-host copies
with the business owner. Schedule a documented recovery rehearsal in a
separate, access-restricted non-production database and bucket. Verify
destination identity and that the database is empty before restoring any
archive; never restore over the live or development DB. Use the provider's
supported PostgreSQL client version, private PG service/credential file and
verified TLS. Inspect archive contents with pg_restore --list; restore into
the isolated destination with pg_restore --exit-on-error, then validate
migration status, content counts, media checksums and access controls.
Do not enable mail, reset delivery or public indexing in the restored system;
restrict inherited accounts, sessions and queued jobs. Delete temporary
recovery data only as separately approved. Record actual elapsed recovery
time and results before release. No production backup or restore is performed
by this phase.

### 28.4 Release checklist

- Select the hosting model, domain, managed/private DB, object storage and
  email domains/provider. Confirm costs, data location and service guarantees.
- Provision isolated staging first; do not import test administrators,
  enquiries, content or development secrets. Rotate previously shared
  credentials. Initialize the first production Super Admin via the documented
  protected seed procedure using approved unique credentials and securely
  remove bootstrap values immediately afterward. No automatic seed.
- Verify HTTPS and certificate renewal, HSTS at the production edge,
  host/firewall restrictions, origin-specific CSRF, secure cookies, no-store
  private routes, request size limits, forwarded-header sanitization,
  rate limiting under real proxy/SSR traffic and shared storage before
  scaling beyond one backend instance. Confirm proxy handles uploads.
- Verify provider-specific S3 upload/read/delete, private/public visibility and
  conditional writes, storage backup and restore. Verify SMTP authenticated
  TLS, mailbox, SPF/DKIM/DMARC and controlled test-message delivery before
  independently enabling reset and enquiry notification flags.
- Confirm content approval, legal policies, responsiveness, accessibility,
  real browser workflow acceptance, monitoring/alerting and incident response.
- Run CI, system and dependency audits; resolve high findings or obtain
  documented security-owner sign-off before launch. The current high-audit
  CI check is deliberately failing until findings are resolved; no bypass is
  configured. Select immutable image digests for release and test rollback.
- Approve and verify staging migrations, restore rehearsal, and operator
  release checklist, then plan the separately authorized production cutover.
  Keep enquiry and SMTP flags off until approved. Indexing remains disabled in
  the production Compose/image template; changing it requires a deliberate
  release configuration update and approved canonical domain/content.

No credentials or actual launch are required for the preparation branch.

## 29. References

- Original SRS v2.0, Sections 25 and 26
- ARCHITECTURE.md
- DATABASE.md
- SECURITY.md
- TESTING.md

---

End of Document
