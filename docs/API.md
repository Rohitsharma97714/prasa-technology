
# REST API Design Document

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | REST API Specification |
| Version | 1.0 |
| API Version | v1 |
| Backend | NestJS |
| Architecture | Modular Monolith |
| Communication | REST |
| Data Format | JSON |
| Authentication | Secure Server-Side Sessions |
| Documentation | Swagger / OpenAPI |
| Status | Proposed for Approval |

---

## 1. Introduction

### 1.1 Purpose

This document defines the REST API architecture,
endpoints, authentication mechanisms, authorization,
request formats, response formats, validation,
pagination and error handling for the PRASA
Technology corporate website.

### 1.2 Objectives

- Standardized frontend-backend communication.
- Secure API access.
- Consistent request and response formats.
- Maintainable endpoint structure.
- Reliable data validation.
- Clear API documentation.
- Future API extensibility.

---

## 2. API Configuration

### 2.1 Local Development

Base URL:

    http://localhost:4000/api/v1

Frontend URL:

    http://localhost:3000

### 2.2 Production

Base URL:

    https://<approved-domain>/api/v1

Production shall use HTTPS.

### 2.3 API Versioning

The initial API version shall be v1.

Breaking API changes shall require a new version
or an approved migration strategy.

### 2.4 Content Types

- application/json
- multipart/form-data for file uploads

---

## 3. API Naming Conventions

- Use plural resource names.
- Use lowercase URL paths.
- Use hyphens for multi-word resources.
- Use UUIDs for administrative resource identifiers.
- Use slugs for public content identifiers.
- Use camelCase for JSON properties.
- Use ISO 8601 UTC timestamps.
- Use HTTP methods according to resource operations.

---

## 4. HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve resources |
| POST | Create resources or execute actions |
| PATCH | Partially update resources |
| PUT | Replace a resource or configuration |
| DELETE | Delete resources |

---

## 5. Standard Response Format

### 5.1 Successful Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "id": "resource-uuid"
  }
}
```

### 5.2 Paginated Response

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

### 5.3 Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email address"
      }
    ]
  },
  "requestId": "request-identifier"
}
```

HTTP 204 responses shall not contain a response body.

Production errors shall not expose stack traces,
SQL queries, credentials or internal secrets.

---

## 6. HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful operation |
| 201 | Resource created |
| 204 | Successful operation without body |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Resource conflict |
| 413 | Request or file too large |
| 415 | Unsupported media type |
| 429 | Too many requests |
| 500 | Internal server error |
| 503 | Service unavailable |

---

## 7. Authentication APIs

Base path: /api/v1/auth

| Method | Endpoint | Access |
|---|---|---|
| POST | /login | Public, pre-auth CSRF required |
| POST | /logout | Authenticated, CSRF required |
| POST | /forgot-password | Public, currently disabled (503) |
| POST | /reset-password | Public, currently disabled (503) |
| GET | /profile | Authenticated |
| PATCH | /profile | Authenticated, CSRF required |
| POST | /change-password | Authenticated, CSRF required |
| GET | /csrf-token | Public pre-auth token or authenticated session token |

### 7.1 Login

POST /api/v1/auth/login

First request `GET /api/v1/auth/csrf-token`. It sets a short-lived HttpOnly
pre-authentication cookie and returns a CSRF token. Send that token in
`X-CSRF-Token` and send the exact configured `FRONTEND_URL` in the `Origin`
header with the login request. Missing or untrusted origins are rejected.

Request:

```json
{
  "email": "admin@example.com",
  "password": "<administrator-password>"
}
```

Successful response:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "admin-uuid",
    "fullName": "Administrator",
    "email": "admin@example.com",
    "role": "SUPER_ADMIN",
    "permissions": [
      "services.read",
      "services.create"
    ]
  }
}
```

The backend shall set an opaque session identifier
through an HTTP-only cookie.

Raw session tokens shall not be returned in JSON.
The cookie is host-only, uses `Path=/` and `SameSite=Lax`, and is `Secure` in
production. Login is limited to five attempts per IP per 15 minutes and five
failed attempts per account per configured window.

### 7.2 Logout

POST /api/v1/auth/logout

- Revoke the active session.
- Clear the session cookie.
- Record the logout activity.
- Require the trusted `Origin` and a session-bound `X-CSRF-Token`.
- Return HTTP 204 with no body.

### 7.3 Profile and Password Change

`GET /profile` returns only the administrator UUID, full name, normalized
email, role name, and permissions resolved from PostgreSQL for that request.
`PATCH /profile` accepts only `fullName`; email, password, role, activation
state, and permissions cannot be changed through this endpoint.

`POST /change-password` requires the current password and a policy-compliant
new password. On success, the password is rehashed with Argon2id, all of the
administrator's sessions are revoked, an audit event is written transactionally,
the session cookie is cleared, and HTTP 204 is returned. The administrator
must sign in again.

### 7.4 Forgot Password

POST /api/v1/auth/forgot-password

```json
{
  "email": "admin@example.com"
}
```

Secure reset-token delivery is not implemented. This endpoint currently
returns the same HTTP 503 `PASSWORD_RESET_UNAVAILABLE` response for every
valid request and does not create reset tokens or email jobs. It is rate
limited to three requests per hour. This behavior avoids claiming that email
was sent or exposing whether an account exists.

### 7.5 Reset Password

POST /api/v1/auth/reset-password

```json
{
  "token": "example-reset-token",
  "newPassword": "example-new-password"
}
```

The request DTO is documented for the future workflow, but this endpoint
currently returns HTTP 503 `PASSWORD_RESET_UNAVAILABLE` for every valid
request. No reset token is generated, stored, or consumed until a secure
delivery provider is implemented and explicitly enabled.

### 7.6 CSRF and Rate Limits

All state-changing authentication requests require an exact trusted `Origin`
and `X-CSRF-Token`; requests without an `Origin` are rejected. Pre-auth tokens
are bound to a short-lived HttpOnly nonce cookie. The CSRF-token response uses
`Cache-Control: no-store`. Authenticated tokens are
HMAC-derived from that session's token hash and cannot be reused with another
session. Login is limited to five attempts per IP per 15 minutes and five
failed attempts per account per configured window. Forgot-password requests
are limited to three per hour, and reset-password requests to five per 15
minutes. The account limiter is process-local and memory-bounded; deployments
with multiple backend instances need shared rate-limit storage for a
cross-instance account limit.

---

## 8. Public APIs

All public content APIs shall return only approved
and published content.

### 8.1 Services

| Method | Endpoint |
|---|---|
| GET | /api/v1/services |
| GET | /api/v1/services/:slug |

Supported filters:

- featured
- page
- limit

### 8.2 Projects

| Method | Endpoint |
|---|---|
| GET | /api/v1/projects |
| GET | /api/v1/projects/:slug |
| GET | /api/v1/project-categories |

Supported filters:

- category
- featured
- search
- page
- limit

### 8.3 Blogs

| Method | Endpoint |
|---|---|
| GET | /api/v1/blogs |
| GET | /api/v1/blogs/:slug |
| GET | /api/v1/blog-categories |
| GET | /api/v1/blog-tags |

Supported filters:

- category
- tag
- search
- featured
- page
- limit
- sort

Draft and scheduled articles shall not be
accessible through public endpoints.

### 8.4 Testimonials

GET /api/v1/testimonials

Return approved and visible testimonials only. Public responses omit
administrative approval, visibility, creator, and private avatar metadata.

### 8.5 Public Website Settings

GET /api/v1/settings/public

Return only the public keys in the backend setting registry. Unsupported
database keys and SMTP or other operational configuration are never exposed.

### 8.6 Customer Enquiry

POST /api/v1/enquiries

Example request:

```json
{
  "fullName": "Example Customer",
  "email": "customer@example.com",
  "phone": "+910000000000",
  "companyName": "Example Company",
  "serviceId": "service-uuid",
  "subject": "Website Development",
  "message": "I would like to discuss a project.",
  "budget": "To be discussed",
  "privacyConsent": true,
  "source": "QUOTE_FORM"
}
```

Successful response: HTTP 201

```json
{
  "success": true,
  "message": "Your enquiry has been submitted successfully."
}
```

Business rules:

- Validate all required fields.
- Verify requested service where applicable.
- Record privacy consent and policy version.
- Assign NEW status on the server.
- Save enquiry and notification job atomically.
- Process email independently.
- Apply rate limiting and spam protection.
- Do not expose internal enquiry information.
- Public submissions are limited to five requests per ten minutes per IP/account-key context.
- `serviceId` must reference a currently published service. The submitted service name is stored as a snapshot.
- `privacyConsent` must be true. Consent timestamp and `privacy-v1` version are server-derived.
- The public acknowledgement does not confirm SMTP delivery.
- SMTP-disabled deployments persist enquiries without an email backlog.
- Full name is limited to 2–100 characters and subject to 5–150 characters.
- Email is limited to 254 characters, phone to 7–15 digits plus an optional leading `+`,
  company name to 150 characters, budget to 100 characters and message to 3000 characters.

---

## 9. Administrative APIs

Base path: /api/v1/admin

All administrative endpoints require a valid
session and appropriate permissions.

### 9.1 Dashboard

| Method | Endpoint |
|---|---|
| GET | /dashboard/stats |
| GET | /dashboard/recent-activities |

Both routes require `dashboard.read` and return no-store responses.
Stats contain only sections for which the caller has the corresponding module
permission. Content and enquiry statistics are grouped by status using
`{ status, _count: { _all } }`; administrator statistics group by `isActive`.
Recent enquiries expose only ID, service name, status and creation date.
Recent activities contain at most ten events; without `audit-logs.read`, only
the caller's permitted service/project/blog activity is included.

### 9.2 Services Management

| Method | Endpoint |
|---|---|
| GET | /services |
| GET | /services/:id |
| POST | /services |
| PATCH | /services/:id |
| DELETE | /services/:id |
| POST | /services/:id/publish |
| POST | /services/:id/unpublish |

Example create request:

```json
{
  "title": "Web Development",
  "slug": "web-development",
  "shortDescription": "Professional web solutions.",
  "description": "Detailed service information.",
  "technologies": ["React", "Node.js"],
  "displayOrder": 1,
  "isFeatured": true,
  "seoTitle": "Web Development Services",
  "metaDescription": "Explore our web development services."
}
```

New services shall initially be created as drafts.

### 9.3 Projects Management

| Method | Endpoint |
|---|---|
| GET | /projects |
| GET | /projects/:id |
| POST | /projects |
| PATCH | /projects/:id |
| DELETE | /projects/:id |
| POST | /projects/:id/publish |
| POST | /projects/:id/unpublish |

Supported attributes:

- title
- slug
- categoryId
- shortDescription
- description
- businessChallenge
- solution
- results
- technologies
- clientName
- projectUrl
- featuredMediaId
- images
- isFeatured
- displayOrder
- seoTitle
- metaDescription

### 9.4 Project Categories

| Method | Endpoint |
|---|---|
| GET | /project-categories |
| POST | /project-categories |
| PATCH | /project-categories/:id |
| DELETE | /project-categories/:id |

### 9.5 Blog Management

| Method | Endpoint |
|---|---|
| GET | /blogs |
| GET | /blogs/:id |
| POST | /blogs |
| PATCH | /blogs/:id |
| DELETE | /blogs/:id |
| GET | /blogs/:id/preview |
| POST | /blogs/:id/publish |
| POST | /blogs/:id/unpublish |
| POST | /blogs/:id/schedule |
| POST | /blogs/:id/archive |

Example create request:

```json
{
  "title": "Introduction to Web Development",
  "slug": "introduction-to-web-development",
  "excerpt": "An overview of modern web development.",
  "content": "Article content",
  "categoryId": "category-uuid",
  "tagIds": [],
  "authorName": "PRASA Technology",
  "seoTitle": "Introduction to Web Development",
  "metaDescription": "Learn about modern web development."
}
```

Example schedule request:

```json
{
  "scheduledAt": "2027-02-01T09:00:00Z"
}
```

Publication endpoints require publishing permission.

The implemented services, projects, and blog endpoints are mounted under
`/api/v1`; the administrative routes require a valid session, the exact
configured frontend `Origin`, a session-bound `X-CSRF-Token` for mutations,
and the route-specific permission. Create endpoints always create drafts.
Publishing, unpublishing, scheduling, and archiving use explicit state
transitions; public queries return only published records. Category deletion
is rejected while referenced. Blog tags may be deleted while referenced; the
database cascades the post-tag join rows.

Implemented administrative permissions:

| Routes | Required permission |
|---|---|
| Services read/list/detail | `services.read` |
| Create services | `services.create` |
| Update services | `services.update` |
| Delete services | `services.delete` |
| Publish/unpublish services | `services.publish` |
| Projects read/list/detail | `projects.read` |
| Create projects | `projects.create` |
| Update projects | `projects.update` |
| Delete projects | `projects.delete` |
| Publish/unpublish projects | `projects.publish` |
| Blogs read/list/detail/preview | `blogs.read` |
| Create blogs | `blogs.create` |
| Update blogs | `blogs.update` |
| Delete/archive blogs | `blogs.delete` |
| Publish/unpublish/schedule blogs | `blogs.publish` |
| Project categories, blog categories, and blog tags | `categories.manage` |

Public category and tag counts include only eligible `PUBLISHED` content whose
publication timestamp is not in the future. The blog scheduler runs every 30
seconds in non-test processes, processes at most 50 due posts per run, prevents
overlapping runs in one process, and skips or rejects stale/invalid scheduled
content without blocking later rows. Conditional database updates prevent two
workers or two scheduler executions from publishing the same row twice.

Article HTML is sanitized with an allowlist before persistence and again when
returned publicly. Service and project descriptions are sanitized before
storage. Public content projections omit storage keys and other private media
metadata; public records only expose media marked `PUBLIC`. Media upload and
public image content resolution are now available through the media API.

### 9.6 Blog Categories

| Method | Endpoint |
|---|---|
| GET | /blog-categories |
| POST | /blog-categories |
| PATCH | /blog-categories/:id |
| DELETE | /blog-categories/:id |

### 9.7 Blog Tags

| Method | Endpoint |
|---|---|
| GET | /blog-tags |
| POST | /blog-tags |
| PATCH | /blog-tags/:id |
| DELETE | /blog-tags/:id |

### 9.8 Enquiry Management

| Method | Endpoint |
|---|---|
| GET | /admin/enquiries |
| GET | /admin/enquiries/:id |
| DELETE | /admin/enquiries/:id |
| GET | /admin/enquiries/:id/notes |
| POST | /admin/enquiries/:id/notes |
| PATCH | /admin/enquiries/:id/status |

Supported filters:

- status
- serviceId
- search
- fromDate
- toDate
- source
- sort
- page
- limit

Example status update:

```json
{
  "status": "IN_PROGRESS"
}
```

Example internal note:

```json
{
  "note": "Customer requested additional information."
}
```

Supported statuses:

- NEW
- CONTACTED
- IN_PROGRESS
- CLOSED

### 9.9 Media Management

Public endpoints:

| Method | Endpoint |
|---|---|
| GET | /api/v1/media |
| GET | /api/v1/media/:id |
| GET | /api/v1/media/:id/content |

Administrative route paths (prefix `/api/v1`):

| Method | Endpoint |
|---|---|
| GET | /admin/media |
| GET | /admin/media/:id |
| GET | /admin/media/:id/content |
| POST | /admin/media/upload |
| PATCH | /admin/media/:id |
| DELETE | /admin/media/:id |

Upload format:

    Content-Type: multipart/form-data

Form fields:

- file
- altText
- caption
- visibility

Only JPEG, PNG, and WebP image uploads are accepted. Uploads are signature,
MIME, extension, decoder, dimension, and pixel-count validated and re-encoded
without retaining source metadata. Uploads default to private. Only
administrators with media deletion permission can request public visibility or
include a visibility field in a media PATCH request. Metadata-only updates omit
that field. Public list searches match alt text and captions, not original
filenames.
The storage key is never returned by public or administrative metadata APIs.
Public content endpoints return public images only; private content requires
the media update permission.

Referenced media deletion and making media private while used by public
content or the public company logo return 409. References and visibility
checks are serialized with a PostgreSQL row lock.

The local filesystem adapter is for development only. Production startup
fails closed until an approved object-storage adapter is implemented.

### 9.10 Testimonials Management

| Method | Endpoint |
|---|---|
| GET | /testimonials |
| GET | /testimonials/:id |
| POST | /testimonials |
| PATCH | /testimonials/:id |
| POST | /testimonials/:id/publish |
| POST | /testimonials/:id/unpublish |
| DELETE | /testimonials/:id |

Public testimonials are listed at GET /api/v1/testimonials. New records are
created unapproved and hidden; management operations require
`testimonials.manage`.

Supported attributes:

- customerName
- designation
- companyName
- testimonial
- rating
- avatarMediaId
- displayOrder

Approval and visibility are controlled through the publish and unpublish
actions, not directly through the input DTO.

### 9.11 Administrator Management

| Method | Endpoint |
|---|---|
| GET | /users |
| GET | /users/:id |
| POST | /users |
| PATCH | /users/:id |
| POST | /users/:id/activate |
| POST | /users/:id/deactivate |
| POST | /users/:id/revoke-sessions |
| GET | /users/:id/sessions |
| POST | /users/:id/sessions/:sessionId/revoke |

All endpoints require `users.manage`; mutations additionally require a
currently authorized active Super Admin. Lists accept page, limit, search,
roleId and isActive. Account creation accepts fullName, email, password and
roleId. PATCH accepts fullName, email and roleId only. Email is normalized.
Passwords use the existing Argon2id and password policy; no password or token
hash is returned. Disable accounts rather than deleting them. Self-demotion,
self-email-change and self-deactivation are forbidden. A role/email change or
activation/deactivation invalidates sessions, outstanding reset tokens and
queued reset payloads. Action endpoints return 200; creation returns 201.
Session listings are paginated, omit token hashes, and indicate whether a
session remains active under current expiry rules. Revocation returns
`{ revokedSessions: number }`; a session ID must belong to the specified user.

### 9.12 Roles and Permissions

| Method | Endpoint |
|---|---|
| GET | /roles |
| GET | /roles/:id |
| POST | /roles |
| PATCH | /roles/:id |
| DELETE | /roles/:id |
| GET | /permissions |
| PUT | /roles/:id/permissions |

These endpoints require `roles.manage`; mutations additionally require an
active Super Admin. Role listings support page and limit. Create accepts
name (uppercase letters, digits and underscore, 2–50 characters), optional
description and permissions (an array of existing permission codes).
PATCH changes a custom role's name or description. PUT replaces all custom
role permissions atomically and revokes assigned administrators' sessions.
System roles cannot be modified or deleted. Custom roles may not receive
users.manage, roles.manage, audit-logs.read or enquiries.delete.
Deleting an assigned role returns 409 even when its users are inactive.
Successful deletion returns 204.

### 9.13 Website Settings

| Method | Endpoint |
|---|---|
| GET | /settings |
| GET | /settings/:key |
| PATCH | /settings/:key |

The administrative routes are under `/admin/settings`; only registered keys
and validated value types can be read or changed. Public values are available
at `/api/v1/settings/public`.

### 9.14 Activity Logs

Read-only routes require `audit-logs.read`. Responses omit arbitrary metadata
and expose IDs, actor name if stored, action, entity type/ID, request ID and
createdAt. Dates are inclusive ISO-8601 instants; invalid ranges return 400.
Default pagination is page 1, limit 10 (maximum 100).

| Method | Endpoint |
|---|---|
| GET | /activity-logs |
| GET | /activity-logs/:id |

Supported filters:

- adminId
- action
- entityType
- fromDate
- toDate
- page
- limit

Audit logs shall not provide normal update
or deletion endpoints.

### 9.15 Redirect Management

| Method | Endpoint |
|---|---|
| GET | /redirects |
| POST | /redirects |
| PATCH | /redirects/:id |
| DELETE | /redirects/:id |

Administrative routes are under `/admin/redirects`. The public resolver is
`GET /api/v1/redirects/resolve?path=/old-path`. Only normalized internal
paths are accepted; encoded query/fragment separators, loops, chains longer
than five redirects, and reserved
application paths are rejected. Redirect writes are serialized and audited.

---

## 10. Health and Internal APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/v1/health/live | Application liveness |
| GET | /api/v1/health/ready | Deployment readiness |

A secured Next.js internal revalidation endpoint
may be implemented for published content changes.

Internal endpoints shall not expose secrets
or detailed infrastructure information.

### Implemented Foundation

The current backend exposes only `GET /api/v1/health/live` and
`GET /api/v1/health/ready`. Readiness returns HTTP 503 when PostgreSQL cannot be
queried. Responses use the standardized success envelope; errors include the
request ID and do not expose internal exceptions. Paginated results retain the
documented `data` and `meta` shape. Development Swagger is available at
`/api/docs`; it is disabled in production. No business or administrative
endpoints are currently operational.

---

## 11. Pagination

Default page: 1

Default limit: 10

Maximum proposed limit: 100

Example:

    GET /api/v1/blogs?page=1&limit=10

Invalid pagination values shall be rejected.

Pagination shall use deterministic sorting.

---

## 12. Searching and Filtering

Example:

    GET /api/v1/blogs?search=technology&page=1

Rules:

- Validate all query parameters.
- Limit search input length.
- Allow only approved sorting fields.
- Prevent unrestricted database field selection.
- Apply visibility and authorization filters.

---

## 13. Request Validation

NestJS ValidationPipe shall be configured with:

- whitelist: true
- forbidNonWhitelisted: true
- transform: true

Validation libraries:

- class-validator
- class-transformer

Validation shall include:

- Required fields.
- Email formats.
- UUID formats.
- String length.
- Enum values.
- URL formats.
- Date formats.
- Numeric ranges.
- Nested object schemas.

Business-level validation shall be performed
inside the relevant service.

---

## 14. Authentication and Authorization

Protected requests shall use:

- HTTP-only session cookies.
- Authentication guards.
- Permission guards.
- Active account verification.
- CSRF protection for state-changing requests.

Example permissions:

- services.read
- services.create
- services.update
- services.delete
- services.publish
- projects.publish
- blogs.publish
- enquiries.read
- enquiries.update
- enquiries.delete
- media.upload
- users.manage
- roles.manage
- settings.manage
- audit-logs.read

The final permission catalogue shall cover
every protected endpoint.

Frontend navigation restrictions shall not
replace backend authorization.

---

## 15. Rate Limiting

Proposed initial limits:

| Endpoint | Limit |
|---|---|
| Login | 5 attempts per 15 minutes |
| Forgot Password | 3 requests per hour |
| Reset Password | 5 attempts per 15 minutes |
| Public Enquiry | 5 requests per 10 minutes |
| Public Read APIs | 120 requests per minute |
| Admin APIs | 120 requests per minute |

Limits shall be tuned using actual usage.

Authentication limits should consider both
account and network identifiers.

HTTP 429 shall be returned when applicable.

---

## 16. API Error Codes

- VALIDATION_ERROR
- AUTHENTICATION_REQUIRED
- INVALID_CREDENTIALS
- SESSION_EXPIRED
- PERMISSION_DENIED
- RESOURCE_NOT_FOUND
- DUPLICATE_RESOURCE
- INVALID_STATUS_TRANSITION
- INVALID_RESET_TOKEN
- FILE_TOO_LARGE
- UNSUPPORTED_FILE_TYPE
- MEDIA_IN_USE
- RATE_LIMIT_EXCEEDED
- INTERNAL_SERVER_ERROR
- SERVICE_UNAVAILABLE

---

## 17. API Security

- HTTPS in production.
- Secure session cookies.
- CSRF protection.
- Restricted CORS configuration.
- DTO validation.
- Content sanitization.
- Rate limiting.
- Parameterized database operations.
- Secure file upload handling.
- Safe error responses.
- Sensitive data redaction.
- Backend permission enforcement.

---

## 18. API Documentation

Swagger and OpenAPI shall document:

- Endpoint descriptions.
- HTTP methods.
- Request DTOs.
- Response schemas.
- Authentication requirements.
- Error responses.
- Pagination parameters.
- File upload requirements.

Proposed development documentation URL:

    http://localhost:4000/api/docs

Production documentation shall be restricted
or disabled unless explicitly approved.

---

## 19. API Testing

Testing shall include:

- Successful requests.
- Invalid request data.
- Missing authentication.
- Insufficient permissions.
- Missing resources.
- Duplicate resources.
- Pagination.
- Filtering.
- Rate limiting.
- File uploads.
- Transaction failures.
- Session expiration.
- CSRF protection.

Tools:

- Postman
- Jest
- Supertest
- Playwright

---

## 20. Pending Decisions

- Final DTO field limits.
- Complete permission catalogue.
- Rate limit tuning.
- API caching policy.
- Upload size limits.
- Final OpenAPI schemas.
- Enquiry spam protection strategy.

---

## 21. References

- Original SRS v2.0
- ARCHITECTURE.md
- DATABASE.md
- SECURITY.md
- TESTING.md

---

End of Document
