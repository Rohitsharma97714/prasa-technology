
# System Architecture Document

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | System Architecture |
| Version | 1.0 |
| Architecture | Modular Monolith |
| Design | Layered and Modular |
| Repository | Monorepo |
| Frontend | Next.js |
| Backend | NestJS |
| Database | PostgreSQL |
| ORM | Prisma |
| Communication | REST API |
| Status | Proposed for Approval |

---

## 1. Introduction

### 1.1 Purpose

This document defines the High-Level Design (HLD),
Low-Level Design (LLD), application architecture,
module responsibilities, communication mechanisms,
security architecture and deployment strategy for
the PRASA Technology corporate website.

### 1.2 Architecture Objectives

- Maintainable application structure.
- Separation of concerns.
- Secure application development.
- Reusable components.
- Reliable database operations.
- Efficient development.
- Simplified deployment.
- Future scalability.
- Independent business module boundaries.
- Long-term maintainability.

---

## 2. Architecture Selection

### 2.1 Modular Monolithic Architecture

The backend shall be developed as a single deployable
NestJS application containing multiple business modules.

Each module shall have clearly defined responsibilities,
internal business logic and controlled dependencies.

The frontend and backend shall remain separate applications
within the same Git repository.

The backend modules shall share a PostgreSQL database.

### 2.2 Reasons for Selection

- Reduced infrastructure complexity.
- Lower development and deployment costs.
- Simplified debugging and testing.
- Efficient internal module communication.
- Centralized authentication and authorization.
- Easier database transaction management.
- Suitable for the initial project scope.
- Future migration possibilities.

### 2.3 Architecture Constraints

The initial release shall not require:

- Microservices.
- Kubernetes.
- RabbitMQ.
- Distributed transactions.
- Service discovery.
- Independent microservice databases.
- Dedicated microservice API gateway.

These technologies may be evaluated in future releases
if justified by actual business or technical requirements.

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js |
| UI Library | React.js |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend Framework | NestJS |
| Runtime | Node.js |
| API | REST |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | class-validator and class-transformer |
| Password Hashing | Argon2id |
| Authentication | Server-side Sessions |
| Authorization | RBAC |
| API Documentation | Swagger / OpenAPI |
| Email | Nodemailer |
| Infrastructure | Docker and Docker Compose |
| Version Control | Git and GitHub |
| CI/CD | GitHub Actions |
| Unit Testing | Jest |
| End-to-End Testing | Playwright |
| API Testing | Postman |

Exact dependency versions shall be finalized
during application initialization.

### Implemented Foundation

The current backend workspace is a NestJS 11 modular monolith using strict
TypeScript, PostgreSQL, Prisma ORM 6.19, global configuration validation,
request validation, request IDs, structured logging, standardized API
responses, Helmet, explicit CORS, cookies, throttling, and development Swagger.
The implemented backend module is health; other business and administrative
modules remain intentionally unexposed until their security controls are ready.

---

## 4. High-Level Design

### 4.1 System Context Diagram

```mermaid
flowchart TD
    V[Website Visitor]
    A[Administrator]

    V --> F[Next.js Frontend]
    A --> F

    F <-->|REST API| B[NestJS Backend]

    B <-->|Prisma ORM| D[(PostgreSQL)]
    B <-->|File Operations| M[Media Storage]
    B -->|Notifications| E[Email Provider]

    F -->|External Link| W[WhatsApp]
```

### 4.2 Major System Components

#### Public Website

Responsible for:

- Corporate information.
- Services presentation.
- Portfolio presentation.
- Blog publishing.
- Customer enquiry forms.
- Responsive navigation.
- SEO-friendly content delivery.

#### Administration Portal

Responsible for:

- Administrator authentication interface.
- Dashboard presentation.
- Content management.
- Customer enquiry management.
- Media management.
- User and permission management.
- Website settings.

#### Backend Application

Responsible for:

- REST API operations.
- Business logic.
- Request validation.
- Authentication.
- Authorization.
- Database operations.
- Email notifications.
- File management.
- Audit logging.

#### Database

Responsible for:

- Persistent data storage.
- Relational integrity.
- Transactions.
- Database constraints.
- Indexing.
- Data retrieval.

#### External Integrations

- Email delivery provider.
- Production media storage.
- WhatsApp enquiry links.
- Google Analytics.
- Google Search Console.

---

## 5. Layered Architecture

```mermaid
flowchart TD
    A[Presentation Layer]
    B[API and Controller Layer]
    C[Business Logic Layer]
    D[Data Access Layer]
    E[(Database Layer)]

    A --> B
    B --> C
    C --> D
    D --> E
```

### 5.1 Presentation Layer

Technology: Next.js, React and Tailwind CSS.

Responsibilities:

- User interfaces.
- Page rendering.
- Navigation.
- Form interaction.
- API integration.
- Loading and error states.
- Responsive layouts.
- SEO metadata.

### 5.2 API Layer

Technology: NestJS Controllers.

Responsibilities:

- HTTP request handling.
- Route definitions.
- Request parameter extraction.
- DTO validation integration.
- Authentication guard integration.
- HTTP response generation.

Controllers shall not contain complex business logic.

### 5.3 Business Logic Layer

Technology: NestJS Services.

Responsibilities:

- Business rules.
- Application workflows.
- Data processing.
- Module coordination.
- Transaction coordination.
- Business-level validation.

### 5.4 Data Access Layer

Technology: Prisma ORM and module repositories.

Responsibilities:

- Database queries.
- CRUD operations.
- Relationship management.
- Transaction execution.
- Data persistence.

### 5.5 Database Layer

Technology: PostgreSQL.

Responsibilities:

- Persistent storage.
- Relational constraints.
- Unique constraints.
- Foreign keys.
- Indexes.
- Transaction integrity.

---

## 6. Backend Module Architecture

### 6.1 Authentication Module

Module: AuthModule

Responsibilities:

- Administrator login.
- Password verification.
- Session creation.
- Session validation.
- Logout.
- Password reset.
- Login attempt protection.

Dependencies:

- AdminsModule
- RolesModule
- PrismaModule
- NotificationsModule

### 6.2 Administrator Module

Module: AdminsModule

Responsibilities:

- Administrator account management.
- Administrator profile.
- Account activation and deactivation.
- Role assignment.
- Administrator information updates.

### 6.3 Roles and Permissions Module

Module: RolesModule

Responsibilities:

- Role management.
- Permission management.
- Permission assignment.
- Authorization checks.

Supported roles:

- Super Admin
- Admin
- Editor

### 6.4 Services Module

Module: ServicesModule

Responsibilities:

- Service creation.
- Service modification.
- Service deletion.
- Service visibility.
- Service slug management.
- Service SEO metadata.
- Public service retrieval.

### 6.5 Projects Module

Module: ProjectsModule

Responsibilities:

- Project management.
- Project categories.
- Project technologies.
- Project images.
- Project visibility.
- Public portfolio retrieval.

### 6.6 Blogs Module

Module: BlogsModule

Responsibilities:

- Article management.
- Draft management.
- Article preview.
- Article publishing.
- Scheduled publishing.
- Categories and tags.
- Author information.
- Search and filtering.
- Article SEO metadata.

### 6.7 Enquiries Module

Module: EnquiriesModule

Responsibilities:

- Customer enquiry submission.
- Enquiry validation.
- Enquiry storage.
- Enquiry search and filtering.
- Enquiry status management.
- Internal notes.
- Notification coordination.

Supported statuses:

- NEW
- CONTACTED
- IN_PROGRESS
- CLOSED

### 6.8 Media Module

Module: MediaModule

Responsibilities:

- File uploads.
- File validation.
- Media metadata.
- Media retrieval.
- Media deletion.
- Storage provider integration.

### 6.9 Testimonials Module

Module: TestimonialsModule

Responsibilities:

- Testimonial management.
- Approval and visibility.
- Public testimonial retrieval.

### 6.10 Notifications Module

Module: NotificationsModule

Responsibilities:

- Customer enquiry notifications.
- Password reset emails.
- Email templates.
- Delivery failure handling.
- Retry processing.

### 6.11 Website Settings Module

Module: SettingsModule

Responsibilities:

- Company contact information.
- Social media configuration.
- Website branding settings.
- Public website configuration.
- SEO configuration.

Sensitive infrastructure credentials shall not
be exposed through public website settings.

### 6.12 Audit Logs Module

Module: AuditLogsModule

Responsibilities:

- Administrative activity recording.
- Authentication event recording.
- Content change history.
- Permission change recording.
- Audit log retrieval.

### 6.13 Dashboard Module

Module: DashboardModule

Responsibilities:

- Enquiry statistics.
- Project statistics.
- Service statistics.
- Blog statistics.
- Recent administrative activity.

The dashboard shall use approved module interfaces
to retrieve business information.

### Current implementation boundary

The backend currently exposes the service, project/category, and blog
category/tag modules as public-read and permission-protected administrative
APIs. Blog scheduling is triggered by a local timer and guarded by conditional
database updates so concurrent instances cannot publish the same row twice.
Media upload/storage, the admin frontend, enquiry APIs, and dashboard APIs
remain unimplemented.

### 6.14 Prisma Module

Module: PrismaModule

Responsibilities:

- Prisma client configuration.
- Database connection management.
- Shared database access infrastructure.
- Application shutdown integration.

### 6.15 Health Module

Module: HealthModule

Responsibilities:

- Application health checks.
- Database connectivity checks.
- Deployment readiness checks.

Health responses shall not expose sensitive
infrastructure details.

---

## 7. Backend Module Communication

### 7.1 Communication Principles

- Modules shall communicate through exported services.
- Modules shall not call each other's HTTP endpoints.
- Business modules shall avoid circular dependencies.
- Each module shall own its business rules.
- Modules shall not directly modify another module's
  business data without an approved interface.
- Shared infrastructure shall remain independent
  of domain-specific business logic.

### 7.2 Module Dependency Diagram

```mermaid
flowchart TD
    APP[AppModule]

    APP --> AUTH[AuthModule]
    APP --> ADMIN[AdminsModule]
    APP --> ROLE[RolesModule]
    APP --> SERVICE[ServicesModule]
    APP --> PROJECT[ProjectsModule]
    APP --> BLOG[BlogsModule]
    APP --> ENQ[EnquiriesModule]
    APP --> MEDIA[MediaModule]
    APP --> TEST[TestimonialsModule]
    APP --> NOTIFY[NotificationsModule]
    APP --> SETTINGS[SettingsModule]
    APP --> AUDIT[AuditLogsModule]
    APP --> DASH[DashboardModule]
    APP --> HEALTH[HealthModule]

    AUTH --> ADMIN
    AUTH --> ROLE
    AUTH --> NOTIFY
    ENQ --> NOTIFY

    SERVICE --> MEDIA
    PROJECT --> MEDIA
    BLOG --> MEDIA

    DASH --> SERVICE
    DASH --> PROJECT
    DASH --> BLOG
    DASH --> ENQ

    ADMIN --> DB[PrismaModule]
    ROLE --> DB
    SERVICE --> DB
    PROJECT --> DB
    BLOG --> DB
    ENQ --> DB
    MEDIA --> DB
    TEST --> DB
    SETTINGS --> DB
    AUDIT --> DB
    AUTH --> DB
    NOTIFY --> DB
    HEALTH --> DB

    DB --> PG[(PostgreSQL)]
```

Additional dependencies shall be introduced only
when required and reviewed for circular references.

---

## 8. Frontend Architecture

### 8.1 Public Website

The public website shall use:

- Next.js App Router.
- Server Components where appropriate.
- Client Components for interactive functionality.
- Server-side rendering where required.
- Static generation where appropriate.
- Incremental regeneration where suitable.
- Reusable responsive UI components.

### 8.2 Admin Dashboard

The administration interface shall use:

- Protected route groups.
- Separate administration layout.
- Permission-based navigation.
- Reusable data tables.
- Reusable forms.
- Pagination.
- Search and filtering.
- Loading and error states.

### 8.3 State Management

The initial implementation shall use:

- React local state.
- React Context for suitable shared UI state.
- URL query parameters for filters and pagination.
- Server-side data fetching where appropriate.

TanStack Query may be introduced for complex
client-side server-state management.

Redux is not required for the initial release.

### 8.4 Rendering Strategy

| Page Type | Proposed Rendering |
|---|---|
| Homepage | Static or revalidated rendering |
| About Us | Static rendering |
| Services Listing | Revalidated rendering |
| Service Details | Revalidated rendering |
| Portfolio Listing | Revalidated rendering |
| Project Details | Revalidated rendering |
| Blog Listing | Server rendering or revalidation |
| Article Details | Revalidated rendering |
| Contact Page | Static page with interactive form |
| Legal Pages | Static rendering |
| Admin Dashboard | Dynamic authenticated rendering |
| Draft Preview | Dynamic authenticated rendering |

Private administrative responses must not be stored
in shared public caches.

### 8.5 Content Revalidation

When content is published, updated, hidden or deleted:

1. The backend shall persist the approved change.
2. The affected frontend content shall be invalidated
   using a secured revalidation mechanism.
3. The XML sitemap shall reflect publication changes.
4. Subsequent public requests shall receive current data.

The exact revalidation implementation shall be
finalized during frontend-backend integration.

---

## 9. Repository Structure

```text
prasa-technology/
|
|-- frontend/
|   |-- public/
|   |   |-- images/
|   |   |-- icons/
|   |
|   |-- src/
|   |   |-- app/
|   |   |-- components/
|   |   |   |-- ui/
|   |   |   |-- shared/
|   |   |   |-- public/
|   |   |   |-- admin/
|   |   |
|   |   |-- features/
|   |   |-- hooks/
|   |   |-- lib/
|   |   |-- services/
|   |   |-- types/
|   |   |-- config/
|   |   |-- styles/
|   |
|   |-- tests/
|   |-- package.json
|   |-- .env.example
|
|-- backend/
|   |-- src/
|   |   |-- modules/
|   |   |   |-- auth/
|   |   |   |-- admins/
|   |   |   |-- roles/
|   |   |   |-- services/
|   |   |   |-- projects/
|   |   |   |-- blogs/
|   |   |   |-- enquiries/
|   |   |   |-- media/
|   |   |   |-- testimonials/
|   |   |   |-- notifications/
|   |   |   |-- settings/
|   |   |   |-- audit-logs/
|   |   |   |-- dashboard/
|   |   |   |-- health/
|   |   |
|   |   |-- common/
|   |   |   |-- decorators/
|   |   |   |-- guards/
|   |   |   |-- filters/
|   |   |   |-- interceptors/
|   |   |   |-- middleware/
|   |   |   |-- pipes/
|   |   |   |-- constants/
|   |   |   |-- utils/
|   |   |
|   |   |-- config/
|   |   |-- prisma/
|   |   |-- app.module.ts
|   |   |-- main.ts
|   |
|   |-- prisma/
|   |   |-- schema.prisma
|   |   |-- migrations/
|   |   |-- seed.ts
|   |
|   |-- test/
|   |-- package.json
|   |-- .env.example
|
|-- docs/
|   |-- SRS.md
|   |-- SITEMAP.md
|   |-- ARCHITECTURE.md
|   |-- DATABASE.md
|   |-- API.md
|   |-- SECURITY.md
|   |-- TESTING.md
|   |-- DEPLOYMENT.md
|   |-- ROADMAP.md
|   |-- CONTRIBUTING.md
|
|-- infrastructure/
|   |-- docker/
|   |-- nginx/
|   |-- scripts/
|
|-- .github/
|   |-- workflows/
|
|-- .env.example
|-- .gitignore
|-- README.md
|-- package.json
|-- package-lock.json
|-- compose.yaml
```

This is the proposed final repository structure.

Directories shall be created incrementally during
implementation rather than creating unnecessary
empty directories.

Prisma schema and migrations shall remain inside
the backend application.

---

## 10. Low-Level Design

### 10.1 Standard Module Structure

Example: Services Module

```text
services/
|
|-- dto/
|   |-- create-service.dto.ts
|   |-- update-service.dto.ts
|   |-- service-query.dto.ts
|
|-- services.controller.ts
|-- admin-services.controller.ts
|-- services.service.ts
|-- services.repository.ts
|-- services.module.ts
|-- services.service.spec.ts
```

### 10.2 Module File Responsibilities

| File | Responsibility |
|---|---|
| Controller | Public HTTP endpoints |
| Admin Controller | Protected management endpoints |
| Service | Business logic |
| Repository | Database access |
| DTO | Request validation |
| Module | Dependency configuration |
| Spec | Unit testing |

Repository classes shall remain lightweight.

Simple modules may use Prisma directly within
their service when an additional repository
provides no meaningful benefit.

### 10.3 Controller Design

Controllers shall:

- Define HTTP routes.
- Accept validated request data.
- Invoke appropriate services.
- Return application responses.
- Apply authentication and permission guards.

### 10.4 Service Design

Services shall:

- Implement business rules.
- Coordinate application workflows.
- Validate business constraints.
- Coordinate database operations.
- Invoke approved module interfaces.

### 10.5 Repository Design

Repositories shall:

- Encapsulate complex database queries.
- Implement module-specific data access.
- Support pagination and filtering.
- Accept transaction clients when required.

### 10.6 DTO Design

DTOs shall:

- Define accepted request fields.
- Validate field types.
- Validate required values.
- Validate field lengths.
- Reject invalid input.
- Prevent unintended field assignment.

### 10.7 Dependency Injection

NestJS dependency injection shall be used
to manage application dependencies.

Services shall receive their dependencies
through constructor injection.

---

## 11. Request Lifecycle

```mermaid
sequenceDiagram
    participant U as Client
    participant M as Middleware
    participant G as Guards
    participant C as Controller and Validation
    participant S as Service
    participant R as Repository
    participant P as Prisma
    participant D as PostgreSQL

    U->>M: HTTP Request
    M->>G: Request Context
    G->>C: Authorized Request
    C->>S: Validated DTO
    S->>R: Business Operation
    R->>P: Database Query
    P->>D: SQL Operation
    D-->>P: Query Result
    P-->>R: Typed Result
    R-->>S: Application Data
    S-->>C: Operation Result
    C-->>U: HTTP Response
```

### Request Processing Rules

1. Receive the HTTP request.
2. Apply middleware.
3. Execute applicable authentication guards.
4. Execute permission guards.
5. Validate request data using pipes and DTOs.
6. Invoke controller.
7. Execute business logic.
8. Perform database operations.
9. Apply response interceptors where appropriate.
10. Return the HTTP response.

Exception filters shall handle applicable
application errors centrally.

---

## 12. Authentication Architecture

### 12.1 Authentication Strategy

The system shall use server-side sessions.

The browser shall receive an opaque session identifier
through a secure HTTP-only cookie.

Session records shall be stored in PostgreSQL
during the initial implementation.

Redis may be introduced later if justified.

### 12.2 Login Sequence

```mermaid
sequenceDiagram
    participant A as Administrator
    participant F as Next.js
    participant B as AuthModule
    participant D as PostgreSQL

    A->>F: Enter Credentials
    F->>B: POST /api/v1/auth/login
    B->>D: Retrieve Administrator
    D-->>B: Administrator Record
    B->>B: Verify Password and Account Status

    alt Valid Credentials
        B->>D: Create Session
        D-->>B: Session Created
        B-->>F: Set Secure Session Cookie
        F-->>A: Open Dashboard
    else Invalid Credentials
        B-->>F: Authentication Error
        F-->>A: Display Safe Error Message
    end
```

### 12.3 Protected Request Flow

1. Browser sends the session cookie.
2. Authentication guard validates the session.
3. Administrator account status is checked.
4. Required permissions are evaluated.
5. Authorized requests proceed.
6. Unauthorized requests are rejected.

### 12.4 Session Security

- HTTP-only cookies.
- Secure cookies in production.
- Appropriate SameSite policy.
- Session expiration.
- Session rotation after authentication.
- Session invalidation on logout.
- Session revocation after account deactivation.
- Session revocation after password reset.
- CSRF protection for state-changing requests.

### 12.5 Password Security

- Passwords shall be hashed using Argon2id.
- Plain-text passwords shall never be stored.
- Password hashes shall never be returned by APIs.
- Reset tokens shall be cryptographically random.
- Reset tokens shall be stored as hashes.
- Reset tokens shall expire and be single-use.

### 12.6 Implemented Authentication Foundation

NestJS now implements the documented `/api/v1/auth` login, logout, profile,
profile-update, password-change and CSRF-token routes. Opaque 256-bit session
tokens are returned only in a host-only HttpOnly cookie; PostgreSQL stores
their SHA-256 hashes. The 30-minute idle timeout and eight-hour absolute
lifetime use the existing `last_seen_at`, `created_at` and `expires_at`
columns. Permissions and active-account state are resolved from PostgreSQL on
every authenticated request.

State-changing requests require both the configured frontend `Origin` and
`X-CSRF-Token`. Login additionally requires a pre-authentication CSRF cookie;
authenticated CSRF tokens are bound to an individual session. The global
guards process throttling, session authentication, CSRF, then permission
metadata. Unmarked protected routes are denied by default. Health and
authentication public routes carry explicit public metadata.

Password reset remains disabled with HTTP 503 until a secure notification
provider is available. The database has no plaintext reset-token email-job
payload. Administrator and custom-role management use dedicated permission-protected
routes. The self-service profile endpoint still cannot change roles or permissions.

---

## 13. Authorization Architecture

The system shall implement Role-Based Access Control.

```mermaid
flowchart TD
    A[Administrator]
    B[Assigned Role]
    C[Role Permissions]
    D{Required Permission Granted?}
    E[Allow Operation]
    F[Return 403 Forbidden]

    A --> B
    B --> C
    C --> D
    D -->|Yes| E
    D -->|No| F
```

Proposed permission identifiers:

- services.read
- services.create
- services.update
- services.delete
- projects.read
- projects.create
- projects.update
- projects.delete
- blogs.read
- blogs.create
- blogs.update
- blogs.publish
- blogs.delete
- enquiries.read
- enquiries.update
- enquiries.delete
- media.upload
- media.delete
- users.manage
- roles.manage
- settings.manage
- audit-logs.read

The final permission matrix shall be defined
in SECURITY.md.

Authorization shall always be enforced by the backend.

---

## 14. Customer Enquiry Architecture

```mermaid
sequenceDiagram
    participant V as Visitor
    participant F as Next.js
    participant E as EnquiriesModule
    participant D as PostgreSQL
    participant N as NotificationsModule
    participant M as Email Provider

    V->>F: Complete Enquiry Form
    F->>E: POST /api/v1/enquiries
    E->>E: Validate Input and Consent
    E->>D: Save Enquiry and Notification Job
    D-->>E: Transaction Committed
    E-->>F: Enquiry Created
    F-->>V: Submission Confirmation

    N->>D: Retrieve Pending Notification
    N->>M: Send Email
    M-->>N: Delivery Result
    N->>D: Update Notification Status
```

### Business Rules

- Required fields must be validated.
- Privacy consent must be recorded.
- New enquiries shall receive NEW status.
- Enquiries must be saved before email delivery.
- Email failure shall not delete a saved enquiry.
- Failed notifications shall support bounded retries.
- Duplicate submissions shall be controlled.
- Public enquiry endpoints shall be rate limited.
- Internal notes shall remain private.

A database-backed notification job mechanism
is proposed to support reliable email delivery.

---

## 15. Blog Publishing Architecture

```mermaid
flowchart TD
    A[Create Article]
    B[Save Draft]
    C[Authenticated Preview]
    D{Publish Now?}
    E[Scheduled Publication]
    F[Published Article]
    G[Invalidate Frontend Cache]
    H[Update XML Sitemap]
    I[Public Article Page]

    A --> B
    B --> C
    C --> D
    D -->|Yes| F
    D -->|Schedule| E
    E -->|Publication Time Reached| F
    F --> G
    F --> H
    G --> I
```

### Publishing Rules

- Draft articles shall not be publicly accessible.
- Publishing shall require appropriate permissions.
- Scheduled publishing shall use UTC timestamps.
- Publishing jobs shall be safe to retry.
- Publication status shall be stored in the database.
- Only published content shall appear in public queries.
- Sitemap and cache invalidation shall follow
  publication changes.

A scheduler within the NestJS application is proposed
for initial scheduled publishing.

If multiple backend replicas are introduced,
database locking or another coordination mechanism
shall prevent duplicate job execution.

---

## 16. Media Storage Architecture

### 16.1 Development Storage

Local file storage may be used during development.

Uploaded files shall be excluded from Git.

### 16.2 Production Storage

Secure object storage is preferred for production.

The provider shall be finalized before deployment.

### 16.3 Storage Abstraction

The MediaModule shall expose a storage interface.

Proposed implementations:

- LocalStorageProvider
- ObjectStorageProvider

### 16.4 Upload Workflow

1. Administrator selects a file.
2. Backend validates authentication and permissions.
3. Backend validates file size and actual file type.
4. Backend generates a safe storage identifier.
5. File is stored using the selected provider.
6. Media metadata is saved in PostgreSQL.
7. Backend returns approved media information.

Failed metadata operations shall trigger appropriate
file cleanup or reconciliation.

Private media shall not be publicly accessible.

### 16.5 File Deletion

The system shall check whether a media item
is referenced by published content before deletion.

---

## 17. Database Architecture

PostgreSQL shall serve as the shared relational database.

Each business module shall own its business data
and associated data access operations.

### Database Design Principles

- Relational integrity.
- Appropriate normalization.
- Unique constraints.
- Foreign keys.
- Indexed query fields.
- Transaction management.
- Migration-based schema changes.
- Backup and recovery.
- Controlled deletion policies.

### Proposed Supporting Entities

In addition to the original SRS entities,
the following may be required:

- role_permissions
- sessions
- enquiry_notes
- email_jobs
- redirects

The complete schema and relationships shall
be finalized in DATABASE.md.

---

## 18. API Architecture

### 18.1 Base Path

/api/v1

### 18.2 Public API Groups

- /api/v1/services
- /api/v1/projects
- /api/v1/blogs
- /api/v1/enquiries
- /api/v1/testimonials
- /api/v1/settings/public

### 18.3 Authentication API Group

/api/v1/auth

### 18.4 Protected API Group

/api/v1/admin

### 18.5 API Principles

- RESTful resource naming.
- Consistent JSON responses.
- Appropriate HTTP status codes.
- DTO validation.
- Authentication.
- Authorization.
- Pagination.
- Filtering.
- Centralized error handling.
- OpenAPI documentation.

Detailed API contracts shall be defined in API.md.

---

## 19. Design Patterns

### 19.1 Dependency Injection

Used for managing dependencies between
controllers, services and providers.

### 19.2 Repository Pattern

Used where database access requires
a meaningful abstraction.

### 19.3 Service Layer Pattern

Used to separate business logic from
HTTP request handling.

### 19.4 Adapter Pattern

Used for external email and media
storage provider integrations.

### 19.5 Strategy Pattern

Used to support interchangeable
storage provider implementations.

### 19.6 Guard Pattern

Used to enforce authentication
and permission requirements.

### 19.7 Interceptor Pattern

Used for cross-cutting operations such as
request timing and response transformation.

### 19.8 Transactional Outbox Pattern

A lightweight database-backed notification job
mechanism is proposed to reliably record
email work alongside enquiry creation.

Complex design patterns shall not be introduced
without a practical implementation requirement.

---

## 20. Error Handling Architecture

The application shall use centralized
exception handling.

Proposed HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 204 | Successful operation without body |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Resource conflict |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Service temporarily unavailable |

Production errors shall not expose:

- Stack traces.
- Database credentials.
- Internal SQL queries.
- Session identifiers.
- Passwords.
- Infrastructure secrets.

---

## 21. Security Architecture

Security shall be implemented across
all application layers.

### Frontend Security

- Safe rendering of user-controlled content.
- Secure form handling.
- Protected admin navigation.
- No client-side secret storage.

### Backend Security

- Authentication guards.
- Permission guards.
- DTO validation.
- Rate limiting.
- CSRF protection.
- Secure HTTP headers.
- Content sanitization.
- File upload validation.
- Safe exception handling.

### Database Security

- Restricted database access.
- Least-privilege credentials.
- Parameterized queries.
- Secure connections.
- Automated backups.

### Infrastructure Security

- HTTPS.
- Environment variable protection.
- Restricted network access.
- Dependency security updates.
- Production monitoring.

Detailed requirements shall be defined in SECURITY.md.

---

## 22. Performance Architecture

The system shall support:

- Server-side rendering.
- Static generation.
- Content revalidation.
- Image optimization.
- Lazy loading.
- Code splitting.
- Database indexes.
- Pagination.
- Efficient queries.
- Public content caching.
- CDN integration where appropriate.

### Caching Strategy

- Public content may use controlled caching.
- Private admin data shall not use shared caches.
- Published content changes shall invalidate
  relevant cached pages.
- Redis is optional and not initially required.

Performance targets shall be finalized
in TESTING.md.

---

## 23. Logging and Monitoring

The application shall support:

- Structured application logs.
- Request correlation identifiers.
- Error logs.
- Administrative audit logs.
- Health checks.
- Database connectivity monitoring.
- Email delivery monitoring.
- Production error tracking.

Sensitive data shall be redacted from logs.

Application logs and administrative audit logs
shall serve separate purposes.

---

## 24. Deployment Architecture

### 24.1 Local Development

Proposed local ports:

| Component | Port |
|---|---|
| Next.js | 3000 |
| NestJS | 4000 |
| PostgreSQL | 5432 |

PostgreSQL shall run through Docker Compose.

Frontend and backend applications may initially
run directly on the development machine.

### 24.2 Production Architecture

```mermaid
flowchart TD
    U[Internet Users]
    C[DNS and Optional CDN]
    R[HTTPS Reverse Proxy]

    U --> C
    C --> R

    R -->|Website Routes| F[Next.js Application]
    R -->|API Routes| B[NestJS Application]

    F -->|Internal API Requests| B
    B --> D[(PostgreSQL)]
    B --> M[Object Storage]
    B --> E[Email Provider]

    D --> BK[Secure Database Backups]
```

### 24.3 Production Principles

- Use a single public website origin where practical.
- Route /api/v1 requests to the backend.
- Route website requests to Next.js.
- Keep PostgreSQL inaccessible from the public internet.
- Use HTTPS for public traffic.
- Protect application secrets.
- Configure production logging.
- Configure automated backups.
- Use secure internal communication.

The production hosting provider and reverse proxy
configuration shall be finalized in DEPLOYMENT.md.

---

## 25. Environment Configuration

### Frontend Configuration

Proposed variables:

- NEXT_PUBLIC_SITE_URL
- NEXT_PUBLIC_API_BASE_URL
- API_INTERNAL_URL
- REVALIDATION_SECRET

### Backend Configuration

Proposed variables:

- NODE_ENV
- PORT
- DATABASE_URL
- SESSION_SECRET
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

Only explicitly public values may use
the NEXT_PUBLIC_ prefix.

Actual credentials shall be stored in local
environment files or production secret storage.

Environment example files shall contain
placeholders only.

---

## 26. Testing Architecture

### Unit Testing

- Business services.
- Validation rules.
- Permission checks.
- Utility functions.

### Integration Testing

- Database operations.
- Authentication workflows.
- Module communication.
- REST APIs.
- Email and storage adapters.

### End-to-End Testing

- Public navigation.
- Enquiry submission.
- Administrator login.
- Content management.
- Blog publishing.
- Permission enforcement.

Testing details shall be defined in TESTING.md.

---

## 27. Scalability Strategy

### Initial Release

- Single Next.js application.
- Single NestJS backend application.
- Shared PostgreSQL database.
- Database-backed sessions.
- Database-backed notification jobs.

### Future Scaling

If justified by measured traffic or workload:

- Increase application resources.
- Introduce multiple application replicas.
- Add connection pooling.
- Introduce Redis caching.
- Move background processing to dedicated workers.
- Introduce read replicas.
- Extract selected business modules into services.

Microservice migration shall be based on
measured operational requirements.

---

## 28. Architecture Decision Records

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Modular monolith | Selected |
| ADR-002 | Next.js App Router | Selected |
| ADR-003 | NestJS backend | Selected |
| ADR-004 | PostgreSQL and Prisma | Selected |
| ADR-005 | REST API communication | Selected |
| ADR-006 | Cookie-based sessions | Selected |
| ADR-007 | Argon2id hashing | Selected |
| ADR-008 | Shared Git repository | Selected |
| ADR-009 | Docker development environment | Selected |
| ADR-010 | Custom CMS | Required |
| ADR-011 | Database-backed notification jobs | Proposed |
| ADR-012 | Storage provider abstraction | Proposed |
| ADR-013 | Same-origin production routing | Proposed |
| ADR-014 | Scheduled publishing mechanism | Proposed |
| ADR-015 | Content cache revalidation | Proposed |

---

## 29. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Tight module coupling | Enforce module boundaries |
| Database bottlenecks | Indexing and query optimization |
| Unauthorized access | Backend RBAC enforcement |
| Email delivery failure | Persistent jobs and retries |
| Stale published content | Secured cache revalidation |
| Unsafe file uploads | File validation and storage isolation |
| Data loss | Automated backups and restore testing |
| Duplicate scheduled jobs | Idempotency and coordination |
| Infrastructure complexity | Modular monolith deployment |
| Scope expansion | Requirement approval and change control |

---

## 30. Pending Technical Decisions

- Exact framework and dependency versions.
- Production hosting provider.
- Production media storage provider.
- Email delivery provider.
- Session expiration policy.
- Final role and permission matrix.
- Data retention policies.
- Backup frequency and retention.
- Monitoring provider.
- Final architecture approval.

---

### Implemented CMS Backend

Media uploads use bounded multipart parsing, signature and decoder validation,
re-encoding, and a storage abstraction with a development-only local adapter
and a private S3-compatible adapter for production evaluation. API responses
never expose storage keys. Real provider and migration acceptance are pending. Published services, projects, blogs, testimonials and company
logos must reference public images. Content writers lock their content row
before checking its state and share-lock referenced media; media visibility
changes and deletion take an exclusive media row lock before reference checks.
Storage object writes and PostgreSQL writes are not a single atomic resource;
failed cleanup requires storage reconciliation.

The testimonial, registered website-setting and internal redirect controllers
use the shared permission, session, CSRF and audit infrastructure. Redirect
graph writes are serialized by a database advisory lock; public resolution uses
at most six indexed source lookups in a consistent database snapshot. Public
frontend and administrator interface integration remain separate phases.

## 31. Document References

- Original PRASA SRS v2.0
- SRS.md
- SITEMAP.md
- DATABASE.md
- API.md
- SECURITY.md
- TESTING.md
- DEPLOYMENT.md
- ROADMAP.md
- CONTRIBUTING.md

---

### Administration module

The administration module depends on AuthModule and AuditLogsModule and uses
the shared Prisma service. It does not add tables or permissions. Management
mutations acquire a transaction-scoped advisory lock and recheck the actor's
current account, session and grants. The independent reporting service exposes
permission-scoped dashboard statistics and read-only audit projections.

---

End of Document
