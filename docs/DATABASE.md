
# Database Design Document

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | Database Design |
| Version | 1.0 |
| Database | PostgreSQL |
| Database Name | prasa_db |
| ORM | Prisma |
| Architecture | Modular Monolith |
| Database Model | Relational |
| Normalization Target | Third Normal Form |
| Proposed Tables | 22 |
| Status | Proposed for Approval |
| Reference | SRS v2.0, Sections 13, 14, 15 and 19 |

---

## 1. Introduction

### 1.1 Purpose

This document defines the relational database design,
entities, attributes, relationships, constraints,
indexes, transactions, security and migration strategy
for the PRASA Technology corporate website.

### 1.2 Database Objectives

- Maintain data integrity.
- Minimize unnecessary data duplication.
- Support dynamic website content.
- Support administrator authentication.
- Enforce role-based access control.
- Store customer enquiries securely.
- Support content publishing.
- Provide efficient data retrieval.
- Support backup and recovery.
- Maintain future scalability.

---

## 2. Database Technology

### PostgreSQL

PostgreSQL shall be used as the primary relational
database.

Reasons:

- ACID-compliant transactions.
- Relational integrity.
- Foreign key constraints.
- Advanced indexing.
- JSONB support.
- Full-text search capabilities.
- Reliable backup and recovery.
- Compatibility with Prisma ORM.

### Prisma ORM

Prisma shall provide:

- Type-safe database queries.
- Database schema management.
- Relationship definitions.
- Database migrations.
- Transaction support.
- Prisma Client generation.
- Development database inspection.

---

## 3. Database Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Database | snake_case | prasa_db |
| Tables | plural snake_case | blog_posts |
| Columns | snake_case | created_at |
| Primary Key | id | id |
| Foreign Key | entity_id | admin_id |
| Boolean | is_prefix | is_active |
| Timestamp | action_at | published_at |
| Prisma Model | PascalCase | BlogPost |
| Prisma Field | camelCase | createdAt |
| Enum Values | UPPER_SNAKE_CASE | IN_PROGRESS |

Prisma @map and @@map shall be used where required
to map application names to database names.

---

## 4. Standard Data Types

| Data | PostgreSQL Type | Prisma Type |
|---|---|---|
| Entity identifier | UUID | String @db.Uuid |
| Short text | VARCHAR(n) | String @db.VarChar(n) |
| Long text | TEXT | String |
| Boolean | BOOLEAN | Boolean |
| Integer | INTEGER | Int |
| Large integer | BIGINT | BigInt |
| Decimal | NUMERIC | Decimal |
| Timestamp | TIMESTAMPTZ | DateTime @db.Timestamptz(3) |
| Structured data | JSONB | Json |
| String array | TEXT[] | String[] |
| Enumeration | ENUM | Prisma Enum |

### Primary Key Strategy

UUID identifiers are proposed for business entities.

Composite primary keys shall be used for
many-to-many relationship tables.

UUID identifiers do not replace authorization checks.

### Timestamp Strategy

All application timestamps shall be stored using
timezone-aware timestamps and handled in UTC.

Display formatting shall be performed according
to the relevant user or business timezone.

---

## 5. Database Table Inventory

### 5.1 Authentication and Authorization

1. admins
2. roles
3. permissions
4. role_permissions
5. sessions
6. password_reset_tokens

### 5.2 Services and Portfolio

7. services
8. projects
9. project_categories
10. project_images

### 5.3 Blog Management

11. blog_posts
12. blog_categories
13. blog_tags
14. blog_post_tags

### 5.4 Enquiry Management

15. enquiries
16. enquiry_notes
17. email_jobs

### 5.5 Media and Testimonials

18. media
19. testimonials

### 5.6 System Management

20. website_settings
21. activity_logs
22. redirects

The original SRS proposes 16 tables.

The following supporting tables are proposed:

- role_permissions
- sessions
- enquiry_notes
- email_jobs
- redirects
- project_images

---

## 6. Database Enumerations

### 6.1 PublicationStatus

- DRAFT
- SCHEDULED
- PUBLISHED
- ARCHIVED

Used by blog_posts.

### 6.2 ContentStatus

- DRAFT
- PUBLISHED
- ARCHIVED

Used by services and projects.

### 6.3 EnquiryStatus

- NEW
- CONTACTED
- IN_PROGRESS
- CLOSED

Used by enquiries.

### 6.4 EmailJobStatus

- PENDING
- PROCESSING
- SENT
- FAILED

Used by email_jobs.

### 6.5 EmailJobType

- ENQUIRY_NOTIFICATION
- PASSWORD_RESET

### 6.6 MediaType

- IMAGE
- DOCUMENT

Only approved file formats shall be enabled.

The initial media implementation may support
images only.

### 6.7 MediaVisibility

- PUBLIC
- PRIVATE

---

## 7. Data Dictionary

Notation:

- PK: Primary Key
- FK: Foreign Key
- UQ: Unique Constraint
- NN: Not Null
- NULL: Optional Field
- IDX: Indexed Field

All field lengths and optional attributes below
are proposed implementation specifications.

---

## 7.1 roles

Purpose: Store administrator roles.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(50) | NN, UQ |
| description | TEXT | NULL |
| is_system | BOOLEAN | Default false |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Initial roles:

- SUPER_ADMIN
- ADMIN
- EDITOR

System roles shall be protected against
unauthorized deletion or modification.

---

## 7.2 permissions

Purpose: Store individual application permissions.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| code | VARCHAR(100) | NN, UQ |
| module | VARCHAR(50) | NN |
| description | TEXT | NULL |
| created_at | TIMESTAMPTZ | Default now |

Example permissions:

- services.create
- services.read
- services.update
- services.delete
- blogs.publish
- enquiries.read
- users.manage
- roles.manage
- settings.manage
- audit-logs.read

---

## 7.3 role_permissions

Purpose: Establish many-to-many relationships
between roles and permissions.

| Column | Type | Constraints |
|---|---|---|
| role_id | UUID | PK, FK roles.id |
| permission_id | UUID | PK, FK permissions.id |
| created_at | TIMESTAMPTZ | Default now |

Composite primary key:

(role_id, permission_id)

A role cannot receive the same permission twice.

---

## 7.4 admins

Purpose: Store administrator accounts.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| role_id | UUID | FK roles.id, NN |
| full_name | VARCHAR(120) | NN |
| email | VARCHAR(254) | NN, UQ |
| password_hash | TEXT | NN |
| is_active | BOOLEAN | Default true |
| avatar_media_id | UUID | FK media.id, NULL |
| last_login_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Business rules:

- Email addresses shall be normalized.
- Email uniqueness shall be enforced.
- Passwords shall be hashed using Argon2id.
- Password hashes shall never be exposed by APIs.
- Inactive administrators cannot authenticate.
- The last active Super Admin cannot be removed
  or demoted without an approved recovery process.
- Administrator deactivation is preferred over
  permanent deletion.

---

## 7.5 sessions

Purpose: Store server-side administrator sessions.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| admin_id | UUID | FK admins.id, NN |
| token_hash | VARCHAR(128) | NN, UQ |
| expires_at | TIMESTAMPTZ | NN |
| revoked_at | TIMESTAMPTZ | NULL |
| last_seen_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | Default now |

Business rules:

- Session tokens must be cryptographically random.
- Only session token hashes shall be stored.
- Raw session tokens shall remain in secure cookies.
- Expired or revoked sessions shall be rejected.
- Logout shall revoke the corresponding session.
- Password reset shall revoke existing sessions.
- Expired sessions shall be cleaned periodically.

---

## 7.6 password_reset_tokens

Purpose: Support secure password recovery.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| admin_id | UUID | FK admins.id, NN |
| token_hash | VARCHAR(128) | NN, UQ |
| expires_at | TIMESTAMPTZ | NN |
| used_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | Default now |

Business rules:

- Tokens shall be cryptographically random.
- Only token hashes shall be stored.
- Tokens shall expire.
- Tokens shall be single-use.
- Token consumption and password updates shall
  occur within a database transaction.
- Previous reset tokens shall be invalidated
  after successful password recovery.

---

## 7.7 services

Purpose: Store company service information.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| title | VARCHAR(150) | NN |
| slug | VARCHAR(180) | NN, UQ |
| short_description | VARCHAR(500) | NN |
| description | TEXT | NN |
| featured_media_id | UUID | FK media.id, NULL |
| features | JSONB | NULL |
| benefits | JSONB | NULL |
| process_steps | JSONB | NULL |
| technologies | TEXT[] | Default empty |
| faqs | JSONB | NULL |
| status | ContentStatus | Default DRAFT |
| display_order | INTEGER | Default 0 |
| is_featured | BOOLEAN | Default false |
| seo_title | VARCHAR(150) | NULL |
| meta_description | VARCHAR(320) | NULL |
| published_at | TIMESTAMPTZ | NULL |
| created_by | UUID | FK admins.id, NULL |
| updated_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Initial service categories:

1. Web Development
2. App Development
3. Digital Marketing and SEO
4. Content Writing
5. Cyber Security
6. IT Solutions

Only published services shall appear publicly.

Structured JSONB content shall be validated
against defined application schemas.

---

## 7.8 project_categories

Purpose: Organize portfolio projects.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(100) | NN, UQ |
| slug | VARCHAR(120) | NN, UQ |
| description | TEXT | NULL |
| display_order | INTEGER | Default 0 |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

---

## 7.9 projects

Purpose: Store company portfolio projects.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| category_id | UUID | FK project_categories.id, NULL |
| title | VARCHAR(180) | NN |
| slug | VARCHAR(200) | NN, UQ |
| short_description | VARCHAR(500) | NN |
| description | TEXT | NN |
| business_challenge | TEXT | NULL |
| solution | TEXT | NULL |
| results | TEXT | NULL |
| technologies | TEXT[] | Default empty |
| client_name | VARCHAR(150) | NULL |
| project_url | TEXT | NULL |
| featured_media_id | UUID | FK media.id, NULL |
| status | ContentStatus | Default DRAFT |
| is_featured | BOOLEAN | Default false |
| display_order | INTEGER | Default 0 |
| seo_title | VARCHAR(150) | NULL |
| meta_description | VARCHAR(320) | NULL |
| published_at | TIMESTAMPTZ | NULL |
| created_by | UUID | FK admins.id, NULL |
| updated_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Client names and project results shall only be
published when approved and verified.

---

## 7.10 project_images

Purpose: Associate multiple images with a project.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| project_id | UUID | FK projects.id, NN |
| media_id | UUID | FK media.id, NN |
| caption | VARCHAR(250) | NULL |
| display_order | INTEGER | Default 0 |
| created_at | TIMESTAMPTZ | Default now |

Unique constraint:

(project_id, media_id)

Images shall be displayed according to display_order.

---

## 7.11 blog_categories

Purpose: Organize blog articles.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(100) | NN, UQ |
| slug | VARCHAR(120) | NN, UQ |
| description | TEXT | NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

---

## 7.12 blog_tags

Purpose: Store reusable blog article tags.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| name | VARCHAR(80) | NN, UQ |
| slug | VARCHAR(100) | NN, UQ |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

---

## 7.13 blog_posts

Purpose: Store articles and publishing information.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| category_id | UUID | FK blog_categories.id, NULL |
| author_id | UUID | FK admins.id, NULL |
| author_name | VARCHAR(120) | NN |
| title | VARCHAR(200) | NN |
| slug | VARCHAR(220) | NN, UQ |
| excerpt | VARCHAR(500) | NULL |
| content | TEXT | NN |
| featured_media_id | UUID | FK media.id, NULL |
| status | PublicationStatus | Default DRAFT |
| is_featured | BOOLEAN | Default false |
| seo_title | VARCHAR(150) | NULL |
| meta_description | VARCHAR(320) | NULL |
| canonical_url | TEXT | NULL |
| scheduled_at | TIMESTAMPTZ | NULL |
| published_at | TIMESTAMPTZ | NULL |
| created_by | UUID | FK admins.id, NULL |
| updated_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Business rules:

- Draft articles shall remain private.
- Scheduled articles require scheduled_at.
- Published articles require published_at.
- Scheduled publication shall use UTC timestamps.
- Only published articles shall be publicly accessible.
- Rich text content shall be sanitized.
- Publishing shall require appropriate permissions.

---

## 7.14 blog_post_tags

Purpose: Establish many-to-many relationships
between blog articles and tags.

| Column | Type | Constraints |
|---|---|---|
| blog_post_id | UUID | PK, FK blog_posts.id |
| tag_id | UUID | PK, FK blog_tags.id |
| created_at | TIMESTAMPTZ | Default now |

Composite primary key:

(blog_post_id, tag_id)

---

## 7.15 enquiries

Purpose: Store customer enquiries and business leads.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| service_id | UUID | FK services.id, NULL |
| service_name | VARCHAR(150) | NN |
| full_name | VARCHAR(120) | NN |
| email | VARCHAR(254) | NN |
| phone | VARCHAR(30) | NN |
| company_name | VARCHAR(150) | NULL |
| subject | VARCHAR(200) | NN |
| message | TEXT | NN |
| budget | VARCHAR(100) | NULL |
| privacy_consent | BOOLEAN | NN |
| consent_at | TIMESTAMPTZ | NN |
| consent_version | VARCHAR(30) | NN |
| status | EnquiryStatus | Default NEW |
| source | VARCHAR(50) | NN |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Proposed enquiry sources:

- CONTACT_FORM
- QUOTE_FORM

Business rules:

- Privacy consent must be true for submission.
- Phone numbers shall be stored as strings.
- Email addresses shall be validated.
- Message length shall be limited.
- Every new enquiry shall receive NEW status.
- Customer email shall not be unique because
  customers may submit multiple enquiries.
- Service name shall be retained as a snapshot.
- Internal enquiry information shall never
  be exposed through public APIs.

Budget is an optional proposed field and
requires final stakeholder confirmation.

---

## 7.16 enquiry_notes

Purpose: Store internal administrative enquiry notes.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| enquiry_id | UUID | FK enquiries.id, NN |
| admin_id | UUID | FK admins.id, NULL |
| note | TEXT | NN |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Notes shall be accessible only to authorized
administrators.

---

## 7.17 email_jobs

Purpose: Store reliable background email jobs.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| enquiry_id | UUID | FK enquiries.id, NULL |
| admin_id | UUID | FK admins.id, NULL |
| job_type | EmailJobType | NN |
| status | EmailJobStatus | Default PENDING |
| recipient | VARCHAR(254) | NN |
| payload | JSONB | NULL |
| deduplication_key | VARCHAR(200) | UQ, NULL |
| attempts | INTEGER | Default 0 |
| max_attempts | INTEGER | Default 3 |
| next_attempt_at | TIMESTAMPTZ | Default now |
| locked_at | TIMESTAMPTZ | NULL |
| locked_by | VARCHAR(64) | NULL |
| last_error | TEXT | NULL |
| sent_at | TIMESTAMPTZ | NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Business rules:

- Email failure shall not delete saved enquiries.
- Failed jobs shall support bounded retries.
- Concurrent workers shall claim jobs atomically.
- Abandoned processing jobs shall be recoverable.
- Email delivery may be at-least-once unless
  the provider supports idempotent delivery.
- Job payloads shall contain minimal personal data.
- Raw password reset tokens shall not be stored
  in unencrypted job payloads.
- Password reset delivery shall use a separate
  secure token-delivery workflow.
- Completed job data shall follow retention policies.

---

## 7.18 media

Purpose: Store uploaded file metadata.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| original_name | VARCHAR(255) | NN |
| storage_key | TEXT | NN, UQ |
| storage_provider | VARCHAR(50) | NN |
| mime_type | VARCHAR(100) | NN |
| media_type | MediaType | NN |
| visibility | MediaVisibility | Default PRIVATE |
| size_bytes | BIGINT | NN |
| width | INTEGER | NULL |
| height | INTEGER | NULL |
| alt_text | VARCHAR(250) | NULL |
| caption | VARCHAR(250) | NULL |
| uploaded_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Business rules:

- File contents shall reside in media storage.
- PostgreSQL shall store file metadata.
- File size must be positive.
- File type and size must be validated.
- Storage identifiers shall be generated securely.
- Private files shall require authorization.
- Referenced files shall not be deleted without
  appropriate content updates.

---

## 7.19 testimonials

Purpose: Store approved customer testimonials.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| customer_name | VARCHAR(120) | NN |
| designation | VARCHAR(120) | NULL |
| company_name | VARCHAR(150) | NULL |
| testimonial | TEXT | NN |
| rating | SMALLINT | NULL |
| avatar_media_id | UUID | FK media.id, NULL |
| is_approved | BOOLEAN | Default false |
| is_visible | BOOLEAN | Default false |
| display_order | INTEGER | Default 0 |
| created_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Business rules:

- Testimonials must be genuine.
- Publication requires appropriate approval.
- Only approved and visible testimonials
  shall appear publicly.
- Optional ratings must range from 1 to 5.

---

## 7.20 website_settings

Purpose: Store editable website configuration.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| key | VARCHAR(100) | NN, UQ |
| value | JSONB | NN |
| description | TEXT | NULL |
| is_public | BOOLEAN | Default false |
| updated_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Proposed setting keys:

- company_name
- business_email
- business_phone
- whatsapp_number
- company_address
- social_links
- logo_media_id
- footer_description
- website_title
- default_seo_title
- default_meta_description
- announcement

Business rules:

- Every setting shall have a defined value schema.
- Public settings shall use an explicit allowlist.
- Infrastructure secrets shall not be stored here.
- Logo media references shall be validated
  by the application because JSONB references
  cannot use ordinary foreign key constraints.

---

## 7.21 activity_logs

Purpose: Record important administrative actions.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| admin_id | UUID | FK admins.id, NULL |
| actor_name | VARCHAR(120) | NULL |
| action | VARCHAR(100) | NN |
| entity_type | VARCHAR(80) | NULL |
| entity_id | UUID | NULL |
| metadata | JSONB | NULL |
| request_id | VARCHAR(100) | NULL |
| created_at | TIMESTAMPTZ | Default now |

Example actions:

- ADMIN_LOGIN
- ADMIN_LOGOUT
- SERVICE_CREATED
- SERVICE_UPDATED
- PROJECT_DELETED
- BLOG_PUBLISHED
- ENQUIRY_STATUS_CHANGED
- ROLE_UPDATED
- SETTINGS_UPDATED

Business rules:

- Logs shall be append-only through the application.
- Normal administrators shall not modify logs.
- Sensitive values shall be redacted.
- Passwords and tokens shall never be logged.
- Entity references are intentionally polymorphic.
- Audit records may remain after entity deletion.
- Log retention shall follow approved policies.

---

## 7.22 redirects

Purpose: Preserve SEO-friendly URL changes.

| Column | Type | Constraints |
|---|---|---|
| id | UUID | PK |
| source_path | VARCHAR(500) | NN, UQ |
| destination_path | VARCHAR(500) | NN |
| status_code | SMALLINT | Default 301 |
| is_active | BOOLEAN | Default true |
| created_by | UUID | FK admins.id, NULL |
| created_at | TIMESTAMPTZ | Default now |
| updated_at | TIMESTAMPTZ | NN |

Business rules:

- Source and destination paths must differ.
- Only approved internal destinations are allowed.
- Redirect loops shall be prevented.
- Redirect chains should be minimized.
- Old published slugs shall not be reused
  without reviewing existing redirects.
- Only approved redirect status codes are allowed.

---

## 8. Entity Relationship Diagram

```mermaid
erDiagram
    ROLES ||--o{ ADMINS : assigned_to
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : contains

    ADMINS ||--o{ SESSIONS : owns
    ADMINS ||--o{ PASSWORD_RESET_TOKENS : requests

    PROJECT_CATEGORIES o|--o{ PROJECTS : categorizes
    PROJECTS ||--o{ PROJECT_IMAGES : contains
    MEDIA ||--o{ PROJECT_IMAGES : provides

    BLOG_CATEGORIES o|--o{ BLOG_POSTS : categorizes
    ADMINS o|--o{ BLOG_POSTS : authors
    BLOG_POSTS ||--o{ BLOG_POST_TAGS : contains
    BLOG_TAGS ||--o{ BLOG_POST_TAGS : assigned_to

    SERVICES o|--o{ ENQUIRIES : requested_for
    ENQUIRIES ||--o{ ENQUIRY_NOTES : contains
    ADMINS o|--o{ ENQUIRY_NOTES : writes
    ENQUIRIES o|--o{ EMAIL_JOBS : triggers
    ADMINS o|--o{ EMAIL_JOBS : associated_with

    ADMINS o|--o{ MEDIA : uploads
    MEDIA o|--o{ ADMINS : avatar
    MEDIA o|--o{ SERVICES : illustrates
    MEDIA o|--o{ PROJECTS : featured_image
    MEDIA o|--o{ BLOG_POSTS : featured_image
    MEDIA o|--o{ TESTIMONIALS : avatar

    ADMINS o|--o{ ACTIVITY_LOGS : generates
    ADMINS o|--o{ WEBSITE_SETTINGS : updates
    ADMINS o|--o{ REDIRECTS : creates
    ADMINS o|--o{ TESTIMONIALS : creates
```

The diagram represents major business relationships.

Additional created_by and updated_by relationships
are defined in the data dictionary.

---

## 9. Relationship Summary

### One-to-Many Relationships

- Role to Administrators.
- Administrator to Sessions.
- Administrator to Password Reset Tokens.
- Project Category to Projects.
- Project to Project Images.
- Blog Category to Blog Posts.
- Administrator to Blog Posts.
- Service to Enquiries.
- Enquiry to Enquiry Notes.
- Enquiry to Email Jobs.
- Administrator to Activity Logs.
- Administrator to Uploaded Media.

### Many-to-Many Relationships

Roles and Permissions:

roles -> role_permissions -> permissions

Blog Posts and Tags:

blog_posts -> blog_post_tags -> blog_tags

Projects and Media:

projects -> project_images -> media

No mandatory one-to-one business relationship
is required in the initial design.

---

## 10. Referential Integrity

| Relationship | On Delete |
|---|---|
| Role to Administrators | RESTRICT |
| Role to Role Permissions | CASCADE |
| Permission to Role Permissions | CASCADE |
| Administrator to Sessions | CASCADE |
| Administrator to Reset Tokens | CASCADE |
| Administrator to Authored Content | SET NULL |
| Administrator to Activity Logs | SET NULL |
| Administrator to Enquiry Notes | SET NULL |
| Administrator to Media | SET NULL |
| Administrator to Settings | SET NULL |
| Administrator to Email Jobs | SET NULL |
| Project Category to Projects | SET NULL |
| Project to Project Images | CASCADE |
| Media to Project Images | RESTRICT |
| Blog Category to Blog Posts | SET NULL |
| Blog Post to Blog Post Tags | CASCADE |
| Blog Tag to Blog Post Tags | CASCADE |
| Service to Enquiries | SET NULL |
| Enquiry to Enquiry Notes | CASCADE |
| Enquiry to Email Jobs | CASCADE |
| Media to Featured Content | RESTRICT |
| Media to Administrator Avatar | SET NULL |
| Media to Testimonial Avatar | SET NULL |

Rules:

- Deletion of business data requires authorization.
- Published content should generally be archived
  before permanent deletion.
- Customer enquiry deletion shall follow
  approved retention requirements.
- Email processing must be coordinated with
  enquiry deletion.
- Database cascade operations shall not delete
  unrelated business entities.
- External media files require application-level
  cleanup because database cascades cannot
  delete object storage files.

---

## 11. Database Normalization

### First Normal Form (1NF)

- Each record has a unique identifier.
- Relational attributes shall be atomic.
- Repeating relational entities shall use
  separate tables.

### Second Normal Form (2NF)

- Non-key attributes shall depend on the
  complete primary key.
- Composite relationship tables shall not
  contain unrelated entity attributes.

### Third Normal Form (3NF)

- Non-key attributes shall not depend on
  unrelated non-key attributes.
- Role information shall remain in roles.
- Permission information shall remain
  in permissions.
- Category information shall remain
  in category tables.

### Intentional Exceptions

The design permits controlled denormalization:

- Service name snapshots in enquiries.
- Author display names in blog posts.
- Actor names in activity logs.
- JSONB for structured presentation content.
- Arrays for simple technology labels.

These exceptions support historical accuracy
and flexible content presentation.

The core relational schema targets 3NF.

---

## 12. Database Indexing Strategy

Primary keys and unique constraints automatically
create supporting indexes in PostgreSQL.

Additional indexes shall be introduced according
to actual query patterns.

| Table | Proposed Index Columns |
|---|---|
| admins | role_id, is_active |
| role_permissions | permission_id |
| sessions | admin_id, expires_at |
| password_reset_tokens | admin_id, expires_at |
| services | status, display_order |
| projects | status, published_at |
| projects | category_id, status |
| project_images | project_id, display_order |
| project_images | media_id |
| blog_posts | status, published_at |
| blog_posts | status, scheduled_at |
| blog_posts | category_id, status |
| blog_posts | author_id |
| blog_post_tags | tag_id |
| enquiries | status, created_at |
| enquiries | service_id, created_at |
| enquiries | email |
| enquiry_notes | enquiry_id, created_at |
| email_jobs | status, next_attempt_at |
| email_jobs | enquiry_id |
| email_jobs | admin_id |
| media | uploaded_by |
| media | media_type, created_at |
| testimonials | is_visible, display_order |
| activity_logs | admin_id, created_at |
| activity_logs | entity_type, entity_id |
| activity_logs | created_at |

Frequently joined foreign keys shall be reviewed
for additional indexes.

Indexes shall be evaluated using query plans
and realistic data volumes.

Excessive indexing shall be avoided.

### Search Strategy

Initial search may use case-insensitive filtering
with Prisma.

If search performance requires improvement:

- PostgreSQL full-text search.
- GIN indexes.
- Trigram indexes.

A dedicated external search engine is not required
for the initial release.

---

## 13. Database Constraints

Database-level constraints shall enforce:

- Primary key uniqueness.
- Foreign key integrity.
- Required fields.
- Unique administrator email.
- Unique role names.
- Unique permission codes.
- Unique content slugs within each content type.
- Unique relationship pairs.
- Valid testimonial ratings.
- Positive media file sizes.
- Non-negative retry attempts.
- Positive maximum retry attempts.
- Valid session expiration.
- Valid reset token expiration.
- Valid redirect status codes.
- Different redirect source and destination paths.
- Required publication timestamps.
- Required customer privacy consent.

PostgreSQL CHECK constraints may be implemented
through reviewed SQL migrations where Prisma
does not directly express the required constraint.

Application validation shall complement
database constraints.

---

## 14. Transaction Management

Prisma transactions shall be used for operations
that must succeed or fail as a single unit.

### 14.1 Customer Enquiry Creation

1. Validate enquiry data.
2. Begin transaction.
3. Create enquiry record.
4. Create notification job.
5. Commit transaction.
6. Return successful submission.
7. Process email independently.

If enquiry or job creation fails,
the transaction shall roll back.

### 14.2 Password Reset

1. Validate reset token.
2. Begin transaction.
3. Atomically consume unused reset token.
4. Update administrator password hash.
5. Revoke existing sessions.
6. Invalidate other reset tokens.
7. Record security activity.
8. Commit transaction.

Concurrent reset attempts shall not consume
the same token more than once.

### 14.3 Role Permission Updates

1. Verify administrator authorization.
2. Begin transaction.
3. Validate requested permissions.
4. Update role permission relationships.
5. Record activity log.
6. Commit transaction.

### 14.4 Content Publishing

1. Validate content and permissions.
2. Begin transaction.
3. Update publication status.
4. Update publication timestamp.
5. Create required redirect records.
6. Record activity log.
7. Commit transaction.
8. Trigger frontend cache revalidation.

External HTTP, email and storage operations
shall not unnecessarily remain inside
database transactions.

Failed external operations shall support
appropriate retry or reconciliation.

---

## 15. Enquiry Lifecycle

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> CONTACTED
    NEW --> IN_PROGRESS
    NEW --> CLOSED
    CONTACTED --> IN_PROGRESS
    CONTACTED --> CLOSED
    IN_PROGRESS --> CONTACTED
    IN_PROGRESS --> CLOSED
    CLOSED --> IN_PROGRESS
```

Reopening closed enquiries is a proposed
administrative capability.

All important status changes shall be recorded
through administrative activity logs.

---

## 16. Blog Publication Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SCHEDULED
    DRAFT --> PUBLISHED
    SCHEDULED --> PUBLISHED
    SCHEDULED --> DRAFT
    PUBLISHED --> ARCHIVED
    PUBLISHED --> DRAFT
    ARCHIVED --> DRAFT
```

Rules:

- Scheduled articles require a publication time.
- Scheduled publishing shall be safe to retry.
- Only published articles appear in public APIs.
- Unpublishing shall invalidate cached content.
- Publication changes shall update the XML sitemap.

---

## 17. Prisma Architecture

Proposed directory structure:

backend/
|-- prisma/
|   |-- schema.prisma
|   |-- migrations/
|   |-- seed.ts
|
|-- src/
|   |-- prisma/
|       |-- prisma.module.ts
|       |-- prisma.service.ts
|
|-- prisma.config.ts

Exact configuration files shall depend on
the selected Prisma version.

### Proposed Prisma Models

| Database Table | Prisma Model |
|---|---|
| admins | Admin |
| roles | Role |
| permissions | Permission |
| role_permissions | RolePermission |
| sessions | Session |
| password_reset_tokens | PasswordResetToken |
| services | Service |
| projects | Project |
| project_categories | ProjectCategory |
| project_images | ProjectImage |
| blog_posts | BlogPost |
| blog_categories | BlogCategory |
| blog_tags | BlogTag |
| blog_post_tags | BlogPostTag |
| enquiries | Enquiry |
| enquiry_notes | EnquiryNote |
| email_jobs | EmailJob |
| media | Media |
| testimonials | Testimonial |
| website_settings | WebsiteSetting |
| activity_logs | ActivityLog |
| redirects | Redirect |

---

## 18. Database Migration Strategy

Development workflow:

1. Modify the Prisma schema.
2. Generate a migration.
3. Review generated SQL.
4. Apply migration locally.
5. Regenerate Prisma Client.
6. Run automated tests.
7. Commit schema and migration files.
8. Apply approved migrations to staging.
9. Apply tested migrations to production.

Development commands:

    npx prisma validate
    npx prisma migrate dev
    npx prisma generate
    npx prisma studio

Production migration command:

    npx prisma migrate deploy

Rules:

- Migration files shall be tracked in Git.
- Production migrations shall be reviewed.
- Existing applied migrations shall not
  be modified casually.
- Destructive changes require backups.
- Production shall not use migrate reset.
- Production shall not rely on db push.
- Production migration rollback shall use
  a reviewed recovery or forward-fix strategy.

Commands and configuration shall be verified
against the installed Prisma version.

### Implemented Foundation

The backend currently uses Prisma ORM and Prisma Client 7.10.1 with the
PostgreSQL `pg` driver adapter. Its schema
defines the 22 tables listed above, using PostgreSQL UUIDs, mapped snake_case
names, UTC-compatible timestamps, explicit foreign-key deletion rules,
documented indexes, and the specified enums. The Prisma Client uses the
explicit `prisma-client` output and a root `prisma.config.ts`; no legacy
`prisma-client-js` generator or schema-URL configuration is mixed into this
setup. Generated Client source is excluded from Git and regenerated by
backend build, type-check, test, and development-start scripts.

The initial migration must be reviewed before it is applied. The seed is
idempotent and contains the three system roles, permission mappings, the six
existing service records as drafts, and only approved company/SEO settings.
No initial administrator is created unless all administrator credentials are
provided through environment variables; a supplied password must satisfy the
15-character policy and local common-password blocklist and is hashed using
the same explicit Argon2id parameters as authentication. Existing account
credentials are never updated by reseeding. The seed refuses to create a
second bootstrap Super Admin. It also removes the `enquiries.delete` grant
from the seeded `ADMIN` role to match the documented role matrix. No projects,
articles, testimonials, or contact details are seeded.

To initialize the first administrator, set `ADMIN_FULL_NAME`, `ADMIN_EMAIL`,
and `ADMIN_PASSWORD` in the ignored `backend/.env`, then run
`npm run db:seed`. The password must be at least 15 characters. If any of the
three values is missing while the others are present, seeding fails rather
than creating a partial or default account. Only the first Super Admin is
created; repeated seeding with the same account is a no-op, and another
bootstrap account is refused. Remove those local values after initialization.

Authentication uses `sessions.expires_at` for the eight-hour absolute lifetime
and `last_seen_at` for the 30-minute idle timeout. Expired and revoked sessions
are retained for seven days before hourly cleanup. No schema migration was
required for these policies.

---

## 19. Database Seeding Strategy

Initial seed data shall include:

### Roles

- SUPER_ADMIN
- ADMIN
- EDITOR

### Permissions

- Approved application permissions.
- Initial role-permission relationships.

### Services

- Web Development
- App Development
- Digital Marketing and SEO
- Content Writing
- Cyber Security
- IT Solutions

### Website Settings

- Approved company name.
- Default website title.
- Approved contact details when available.
- Initial SEO defaults.

### Initial Administrator

The first Super Admin shall be created
through a secure initialization process.

Credentials shall not be hardcoded.

Seed operations shall be idempotent.

Development sample projects, articles and
testimonials shall not be published as
genuine production company content.

---

## 20. Database Security

- Use strong database credentials.
- Store credentials in environment variables.
- Restrict public database access.
- Apply least-privilege access.
- Separate migration and runtime credentials
  where practical.
- Use secure database connections.
- Use parameterized database queries.
- Avoid unsafe raw SQL.
- Hash administrator passwords.
- Hash session and password reset tokens.
- Restrict access to customer personal data.
- Protect database backups.
- Redact sensitive information from logs.
- Restrict Prisma Studio to development
  or controlled administrative environments.

---

## 21. Data Retention and Deletion

Proposed retention categories:

- Customer enquiries.
- Internal enquiry notes.
- Expired sessions.
- Used password reset tokens.
- Completed email jobs.
- Administrative activity logs.
- Archived content.
- Unreferenced media.
- Database backups.

Exact retention periods require approval
from company stakeholders.

Expired security tokens shall be cleaned
periodically.

Customer personal data shall be retained
only for legitimate business purposes.

Permanent deletion shall be authorized,
auditable and consistent with applicable
privacy requirements.

---

## 22. Backup and Recovery

Production database backups shall support:

- Automated scheduled backups.
- Encrypted backup storage.
- Restricted backup access.
- Defined backup retention.
- Periodic restore testing.
- Documented recovery procedures.

Proposed initial targets:

- Recovery Point Objective: 24 hours.
- Recovery Time Objective: 4 hours.

These targets require infrastructure and
stakeholder approval.

Media storage shall have a separate backup
or recovery strategy.

---

## 23. Environment Configuration

Proposed local configuration:

Database Name: prasa_db
Database Host: localhost
Database Port: 5432

Example connection string:

    DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/prasa_db?schema=public"

Actual credentials shall never be committed.

Separate databases shall be maintained for:

- Development.
- Automated testing.
- Staging.
- Production.

Test operations shall never target
the production database.

---

## 24. Database Testing

Database tests shall verify:

- CRUD operations.
- Primary key constraints.
- Foreign key constraints.
- Unique constraints.
- Required fields.
- Transaction rollback.
- Session expiration.
- Password reset token consumption.
- Role-permission relationships.
- Enquiry persistence.
- Email job creation.
- Concurrent email job processing.
- Scheduled publication.
- Content visibility.
- Cascade deletion behavior.
- Pagination.
- Search and filtering.
- Migration execution.
- Backup restoration.

---

## 25. Database Performance

The application shall:

- Retrieve only required fields.
- Avoid unnecessary relationship loading.
- Prevent N+1 query problems.
- Use pagination for large listings.
- Use appropriate database indexes.
- Monitor slow queries.
- Configure connection pooling appropriately.
- Avoid long-running transactions.
- Use bounded background job processing.

Optimization decisions shall be based
on measured performance.

---

## 26. Pending Decisions

- Exact PostgreSQL version.
- Exact Prisma version.
- Final role-permission matrix.
- Customer enquiry budget field approval.
- Data retention periods.
- Session expiration duration.
- Password reset token expiration.
- Email retry policy.
- Rich text content representation.
- Production database provider.
- Backup frequency and recovery targets.
- Final database schema approval.

---

### CMS Reference Consistency

No schema migration is required for the media, testimonial, setting and redirect
backend. The existing foreign keys protect service/project/blog image references.
The company logo is a JSON setting, not a foreign key; it is normalized to a
lowercase UUID and checked under the same exclusive media row lock as other
references. The setting writer and testimonial/reference writers take a shared
media row lock; published content edits and publication first lock the content
row so the validated media relationship cannot be replaced concurrently.

Do not manually change media references or visibility outside the CMS write
protocol. Direct SQL can bypass application-level checks. Local filesystem
cleanup is separate from the database transaction and requires reconciliation
on failure.

## 27. Document References

- Original PRASA SRS v2.0
- SRS.md
- SITEMAP.md
- ARCHITECTURE.md
- API.md
- SECURITY.md
- TESTING.md
- DEPLOYMENT.md

---

End of Document
