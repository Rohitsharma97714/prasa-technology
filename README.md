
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

Start the public frontend with `npm run dev` (the default), or start the backend
with `npm run dev:backend`. The backend listens on port 4000, exposes
`/api/v1/health/live` and `/api/v1/health/ready`, and serves development Swagger
documentation at `/api/docs`.

Run backend tests with `npm run test:backend` and `npm run test:e2e:backend`.
`npm run check` validates both workspaces. The initial backend phase provides
infrastructure and health checks only; authentication, admin APIs, business
CRUD, enquiry submission, email delivery, and storage integrations are not
implemented.
