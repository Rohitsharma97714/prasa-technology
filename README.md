
# PRASA Technology Private Limited

Official corporate website and custom Content Management System
for PRASA Technology Private Limited.

## Project Overview

A secure, scalable, responsive and SEO-friendly corporate
website designed to showcase company services, projects,
insights and manage customer enquiries.

## Architecture

Modular Monolithic Architecture

## Technology Stack

- Frontend: Next.js, TypeScript, Tailwind CSS
- Backend: NestJS, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Authentication: Secure Cookie-Based Sessions
- API: REST API
- Containerization: Docker
- Testing: Jest, Playwright
- CI/CD: GitHub Actions

## Core Features

- Responsive Corporate Website
- Service Management
- Project and Portfolio Management
- Blog and Insights Management
- Customer Enquiry Management
- Custom Admin Dashboard
- Role-Based Access Control
- Media Management
- Email Notifications
- SEO Management
- Audit Logging

## Project Structure

- frontend/ - Public website and admin dashboard
- backend/ - Backend application and business logic
- docs/ - Technical documentation
- infrastructure/ - Infrastructure configuration
- .github/ - CI/CD workflows

## Development Status

Under Development

## Local Development

Requirements: Node.js 24, npm 11, and Docker Compose.

From the repository root in PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item backend\.env.example backend\.env
npm install
npm run db:up
npm run db:generate
npm run db:migrate
npm run db:seed
```

Replace the placeholder PostgreSQL password and backend secrets in both
environment files with matching local values before starting the database.
Use unique random values for `SESSION_SECRET` and `REVALIDATION_SECRET`.
The development database is persistent; `npm run db:down` stops its container
without deleting its volume.

To bootstrap the first administrator, set `ADMIN_FULL_NAME`, `ADMIN_EMAIL`,
and `ADMIN_PASSWORD` in `backend\.env` before running `npm run db:seed`.
Passwords must satisfy the 15-character minimum and local common-password
blocklist. Seeding refuses to create another bootstrap Super Admin and never
changes an existing administrator password. Remove bootstrap values after
initialization.

Run real PostgreSQL authentication integration tests only against a separate
local database named `prasa_test`. Copy
`backend\test\integration.env.example` to `backend\.env.test`, replace its
placeholder connection URL with the local test database connection, then run
`npm run test:integration --workspace=backend`. The runner checks the local
host and exact database name before applying migrations or tests; it never
reads the development database URL as its test target. Do not point this
configuration at `prasa_db` or another database. See [docs/TESTING.md](docs/TESTING.md)
for setup and isolation details.

Start the public frontend with `npm run dev` (the default), or start the backend
with `npm run dev:backend`. The backend listens on port 4000, exposes
`/api/v1/health/live` and `/api/v1/health/ready`, and serves development Swagger
documentation at `/api/docs`.

Run backend tests with `npm run test:backend` and `npm run test:e2e:backend`.
`npm run check` validates both workspaces. Backend authentication currently
provides cookie-based administrator sessions, CSRF protection, profile and
password-change endpoints, and permission guards. Service, project, project
category, blog, blog category and blog tag APIs are available for public reads
and permission-protected administration. Public and administrative enquiry APIs,
persistent SMTP email jobs, and secure password recovery are implemented behind
configuration and authorization controls. Password recovery remains disabled
until SMTP and the dedicated reset-payload encryption key are configured.
Media upload, metadata and visibility management, approved testimonials, public
website settings and internal redirects are implemented in the backend. Media
uses local storage during development, and has a private S3-compatible adapter
for production evaluation. Production startup requires explicit approval and
complete validated security configuration. Media must remain outside public
web directories. Administrator accounts, custom role
permissions, session management, dashboard summaries and read-only activity
logs are implemented under `/api/v1/admin`. Admin and public frontends are
integrated; real SMTP/object-storage and production acceptance remain pending.
Bootstrap the first Super Admin using the existing seed instructions; use the
authenticated administrator APIs for subsequent accounts. Never log or send
administrator passwords through insecure channels.

Real PostgreSQL authentication, content, enquiries, recovery, CMS and administration integration tests use only the
dedicated local `prasa_test` database. Follow the isolated setup in
[docs/TESTING.md](docs/TESTING.md) and run
`npm run test:integration --workspace=backend`.

The process-local account login limiter is not shared between backend
instances; production deployments with multiple instances need shared
rate-limit storage. Current dependency audit advisories and their impact are
tracked in [docs/SECURITY.md](docs/SECURITY.md).

### System verification

Run `npm run check:system` after configuring the isolated `prasa_test`
database. This runs the workspace checks, Next.js fixture smoke test and
PostgreSQL integration suites. See docs/TESTING.md for controlled manual
browser acceptance and docs/SECURITY.md for the separate dependency audit
and production release gates. Keep live delivery and enquiry flags disabled
outside controlled development testing.


### Production preparation (no deployment)

Production configuration is separate from local development. No domain,
hosting, business mailbox, production database or storage bucket is assumed.
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the provider-neutral container
setup, configuration review, backup/restore plan and release gates. The
production templates are deliberately disabled. GitHub Actions runs the
system tests on an ephemeral isolated PostgreSQL database and reports security
audit failures separately; it does not deploy or publish images.
