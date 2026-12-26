
# Application Security Document

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | Security Specification |
| Version | 1.0 |
| Authentication | Server-Side Sessions |
| Authorization | Role-Based Access Control |
| Password Hashing | Argon2id |
| Security Approach | Defense in Depth |
| Reference | OWASP Security Guidelines |
| Status | Proposed for Approval |

---

## 1. Purpose

This document defines the security controls,
authentication policies, authorization rules,
data protection mechanisms and operational
security requirements of the PRASA application.

---

## 2. Security Objectives

- Protect customer personal information.
- Protect administrator accounts.
- Prevent unauthorized access.
- Maintain data integrity.
- Prevent common web vulnerabilities.
- Protect infrastructure credentials.
- Support incident investigation.
- Maintain secure production operations.

---

## 3. Security Principles

- Least privilege.
- Defense in depth.
- Secure by default.
- Separation of responsibilities.
- Explicit authorization.
- Minimum necessary data collection.
- Fail securely.
- Continuous security improvement.

---

## 4. Authentication

The application shall use server-side sessions.

Authentication shall include:

- Email and password login.
- Secure password verification.
- Account activation checks.
- Session creation and validation.
- Login attempt protection.
- Logout.
- Password recovery.
- Session revocation.

Public website visitors shall not require accounts
in the initial release.

---

## 5. Password Policy

Proposed initial policy:

- Minimum password length: 15 characters.
- Maximum supported length: at least 64 characters.
- Permit spaces and passphrases.
- Do not silently truncate passwords.
- Reject commonly used or compromised passwords.
- Avoid unnecessary composition requirements.
- Do not require routine password rotation
  unless compromise is suspected.

Passwords shall be hashed using Argon2id.

Hashing parameters shall be benchmarked and
reviewed before production release.

Plain-text passwords shall never be stored,
logged or returned through APIs.

---

## 6. Session Security

Sessions shall be stored in PostgreSQL.

Session identifiers shall be generated using
cryptographically secure random values.

Only session token hashes shall be stored.

Production cookie configuration:

- HttpOnly: true
- Secure: true
- SameSite: Lax, subject to integration review
- Path: /
- Host-only cookie where practical

Proposed session policy:

- Idle timeout: 30 minutes.
- Absolute timeout: 8 hours.
- Rotate session identifiers after login.
- Revoke sessions after password reset.
- Revoke sessions after account deactivation.
- Clear cookies on logout.

Timeout values require stakeholder approval.

---

## 7. Password Recovery

Password recovery shall:

1. Accept a registered email address.
2. Return a generic response.
3. Generate a secure random reset token.
4. Store only the token hash.
5. Send the reset link securely.
6. Validate token expiration.
7. Consume the token atomically.
8. Update the password.
9. Revoke existing sessions.
10. Record security activity.

Proposed reset token validity: 15 minutes.

Reset tokens shall be single-use.

Reset pages shall avoid third-party tracking
and prevent token leakage through referrers.

---

## 8. Role-Based Access Control

### 8.1 Supported Roles

SUPER_ADMIN:

- Full authorized system administration.
- Administrator management.
- Role and permission management.
- Security-sensitive settings.
- Audit log access.

ADMIN:

- Website content management.
- Enquiry management.
- Media management.
- Approved website settings.
- Operational dashboard access.

EDITOR:

- Content drafting and editing.
- Media uploads.
- Restricted publishing capabilities.
- No administrator or security management.

### 8.2 Proposed Permission Matrix

| Feature | Super Admin | Admin | Editor |
|---|---|---|---|
| Dashboard | Yes | Yes | Limited |
| View services | Yes | Yes | Yes |
| Create/edit services | Yes | Yes | Yes |
| Publish services | Yes | Yes | No |
| Delete services | Yes | Yes | No |
| View projects | Yes | Yes | Yes |
| Create/edit projects | Yes | Yes | Yes |
| Publish projects | Yes | Yes | No |
| Delete projects | Yes | Yes | No |
| View blogs | Yes | Yes | Yes |
| Create/edit blogs | Yes | Yes | Yes |
| Publish/schedule blogs | Yes | Yes | No |
| Delete blogs | Yes | Yes | No |
| Manage categories/tags | Yes | Yes | No |
| View enquiries | Yes | Yes | No |
| Update enquiries | Yes | Yes | No |
| Delete enquiries | Yes | No | No |
| Manage enquiry notes | Yes | Yes | No |
| Upload media | Yes | Yes | Yes |
| Edit media metadata | Yes | Yes | Yes |
| Delete media | Yes | Yes | No |
| Manage testimonials | Yes | Yes | No |
| Manage redirects | Yes | Yes | No |
| Manage website settings | Yes | Limited | No |
| Manage security settings | Yes | No | No |
| Manage administrators | Yes | No | No |
| Manage roles | Yes | No | No |
| View audit logs | Yes | No | No |

Limited dashboard access shall exclude
unauthorized enquiry and security information.

The seeded matrix above is implemented in the database role-permission catalog.
`SUPER_ADMIN` receives every seed permission. `ADMIN` receives all content,
content-category, media, enquiry, testimonial, settings and redirect
permissions except administrator/role management, audit-log reading, and
enquiry deletion. `EDITOR` receives dashboard, content read/create/update,
and media upload/update permissions only; it cannot publish, unpublish,
schedule, archive, or delete content and cannot manage categories/tags.

### 8.3 Authorization Rules

- Every protected API shall verify permissions.
- Unauthenticated requests shall return HTTP 401.
- Unauthorized requests shall return HTTP 403.
- Resource-level access shall be checked.
- UUIDs shall not replace access control.
- Permission changes shall take effect promptly.
- Editors shall not grant themselves privileges.
- The final active Super Admin shall be protected.
- Publishing permission shall be checked separately
  from content editing permission.

---

## 9. Input Validation

All external input shall be treated as untrusted.

Validation shall cover:

- Request bodies.
- URL parameters.
- Query parameters.
- Cookies.
- File uploads.
- Rich text content.
- External URLs.
- Configuration values.

Unknown request properties shall be rejected
where appropriate.

Server-side validation is mandatory.

---

## 10. SQL Injection Prevention

- Use Prisma parameterized queries.
- Avoid constructing SQL through string concatenation.
- Review all raw SQL operations.
- Validate dynamic sorting and filtering.
- Restrict database privileges.
- Never expose database errors publicly.

---

## 11. Cross-Site Scripting Protection

- Use React's default output escaping.
- Sanitize rich text HTML.
- Restrict allowed HTML tags and attributes.
- Reject unsafe URL schemes.
- Avoid unsafe HTML rendering.
- Apply Content Security Policy.
- Validate uploaded content.
- Prevent arbitrary script insertion.

Content editors shall not be allowed to
insert unrestricted executable scripts.

---

## 12. CSRF Protection

Cookie-based authentication requires protection
against cross-site request forgery.

Controls:

- Session-bound CSRF tokens.
- Origin verification.
- Appropriate SameSite cookies.
- CSRF validation for state-changing requests.
- No state-changing GET endpoints.

Login and other sensitive authentication
workflows shall also receive appropriate
cross-origin request protection.

CORS and SameSite alone shall not be treated
as complete CSRF protection.

---

## 13. CORS Policy

Development:

- Allow the approved local frontend origin.
- Enable credentials only where required.

Production:

- Prefer same-origin frontend and API routing.
- Allow only explicitly approved origins.
- Never combine wildcard origins with credentials.
- Restrict allowed methods and headers.

---

## 14. HTTP Security Headers

Configure appropriate headers:

- Content-Security-Policy
- Strict-Transport-Security
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy
- Frame protection through CSP frame-ancestors

Content Security Policy shall be compatible
with approved Next.js assets and integrations.

HSTS shall be enabled only after HTTPS
configuration has been verified.

---

## 15. Rate Limiting and Abuse Prevention

Protect:

- Login.
- Password recovery.
- Password reset.
- Customer enquiries.
- Public API requests.
- Administrative APIs.

Controls:

- Request rate limits.
- Account-based authentication limits.
- Temporary throttling.
- Generic authentication errors.
- Request body size limits.
- Monitoring of repeated failures.

CAPTCHA may be introduced if actual abuse
justifies its use.

Avoid permanent account lockouts that can
be abused to deny legitimate access.

---

## 16. Secure File Uploads

Allowed image formats:

- JPEG
- PNG
- WebP

Maximum upload size: 5 MiB. Maximum decoded image area: 40 million pixels.

Controls:

- Validate actual file signatures.
- Validate MIME type and extension.
- Decode and validate image contents.
- Limit image dimensions and pixel count.
- Generate safe storage identifiers.
- Reject executable files.
- Reject path traversal attempts.
- Remove unnecessary metadata.
- Restrict private file access.
- Store files outside executable directories.

SVG uploads shall remain disabled unless
a secure sanitization process is implemented.

File deletion shall check existing references.

The backend re-encodes accepted images and excludes the source EXIF metadata.
Uploads default to private. Public metadata and content routes filter on
public visibility; private content requires authenticated media access.
Local filesystem storage is development-only; production startup requires
complete private S3-compatible configuration and release approval.

---

## 17. Customer Data Protection

Customer enquiry information may include:

- Full name.
- Email address.
- Phone number.
- Company name.
- Requested service.
- Enquiry message.
- Privacy consent.

Requirements:

- Collect only necessary information.
- Record consent timestamp and policy version.
- Restrict access through RBAC.
- Avoid unnecessary data duplication.
- Protect data during transmission.
- Protect database and backup storage.
- Apply approved retention policies.
- Avoid personal information in analytics events.
- Support authorized deletion requests.

Applicable privacy requirements shall be
reviewed before production release.

---

## 18. Secrets Management

Sensitive values include:

- Database credentials.
- Session secrets.
- SMTP credentials.
- Storage credentials.
- Revalidation secrets.
- Deployment credentials.

Rules:

- Never commit secrets to Git.
- Use local environment files during development.
- Use secure production secret storage.
- Provide placeholders in .env.example files.
- Restrict secret access.
- Rotate compromised credentials immediately.
- Never expose secrets through NEXT_PUBLIC variables.
- Enable repository secret scanning where available.

Removing a secret from a later commit does not
remove it from existing Git history.

---

## 19. Database Security

- Restrict public network access.
- Use least-privilege runtime credentials.
- Separate migration credentials where practical.
- Use encrypted connections where supported.
- Protect backups.
- Review database permissions.
- Apply PostgreSQL security updates.
- Restrict Prisma Studio access.
- Separate development and production databases.

---

## 20. Audit Logging

Record important activities:

- Login and logout.
- Failed authentication events.
- Password reset completion.
- Administrator creation.
- Account deactivation.
- Role changes.
- Permission changes.
- Content creation and deletion.
- Content publication.
- Enquiry status changes.
- Website settings changes.

Audit logs shall include:

- Actor identifier where available.
- Action.
- Entity type.
- Entity identifier.
- Timestamp.
- Request correlation identifier.
- Safe event metadata.

Never log passwords, raw session tokens,
reset tokens or infrastructure credentials.

---

## 21. Dependency Security

- Use supported dependency versions.
- Commit package lock files.
- Review dependency changes.
- Run dependency vulnerability checks.
- Enable Dependabot where appropriate.
- Apply security patches.
- Remove unused dependencies.
- Review third-party packages before installation.

Do not apply breaking dependency updates
automatically without testing.

---

## 22. Infrastructure Security

- HTTPS for all production traffic.
- Restricted firewall rules.
- Private database connectivity.
- Restricted SSH access where applicable.
- Secure container configuration.
- Non-root application processes where practical.
- Protected production deployment credentials.
- Automated backups.
- Production monitoring.
- Regular operating system updates.

---

## 23. Security Testing

Test for:

- Broken access control.
- Authentication bypass.
- SQL injection.
- Cross-site scripting.
- CSRF.
- Session fixation.
- Session expiration.
- Password reset abuse.
- Brute-force protection.
- Insecure file uploads.
- Path traversal.
- Information disclosure.
- Misconfigured CORS.
- Sensitive data exposure.
- Unsafe redirects.
- Dependency vulnerabilities.

Security testing shall be conducted only
against authorized environments.

---

## 24. Incident Response

If a security incident occurs:

1. Identify and document the issue.
2. Restrict affected access.
3. Preserve relevant evidence securely.
4. Revoke compromised sessions or credentials.
5. Assess the affected systems and data.
6. Apply and test corrective measures.
7. Restore normal operation safely.
8. Notify responsible stakeholders.
9. Meet applicable reporting obligations.
10. Document preventive improvements.

---

## 25. Security Release Checklist

- [ ] HTTPS configured.
- [ ] Password hashing verified.
- [ ] Session security verified.
- [ ] CSRF protection verified.
- [ ] RBAC tested.
- [ ] File uploads validated.
- [ ] Rate limiting configured.
- [ ] Security headers configured.
- [ ] CORS reviewed.
- [ ] Database access restricted.
- [ ] Secrets protected.
- [ ] Dependency vulnerabilities reviewed.
- [ ] Audit logging enabled.
- [ ] Backups configured.
- [ ] Recovery tested.
- [ ] Security review completed.

---

## 26. Future Security Enhancements

- Multi-factor authentication.
- Advanced bot protection.
- Centralized security monitoring.
- Automated access reviews.
- Dedicated security event alerting.
- Web application firewall integration.

---

## 27. Pending Approvals and Unimplemented Policies

- Final permission matrix.
- Password recovery token lifetime.
- Upload restrictions.
- Data retention periods.
- Privacy policy.
- Production security configuration.
- Incident response ownership.

---

## 28. Implemented Foundation Controls

The backend currently validates startup configuration, requires long session
and revalidation secrets, restricts CORS to `FRONTEND_URL`, uses Helmet,
limits JSON and URL-encoded bodies to 1 MB, parses cookies, applies a global
rate limit (120 requests/minute in production and a higher local-development
limit), redacts credential fields, bearer tokens and PostgreSQL URLs in
structured logs, and returns safe standardized errors with request IDs.
`FRONTEND_URL` must be an HTTP(S) origin without credentials, path, query or
fragment. Swagger is enabled only outside production.

### Authentication and Authorization Implementation

- Session tokens contain 256 bits of random entropy. Only SHA-256 token hashes
  are stored in PostgreSQL. Session cookies are host-only, HttpOnly,
  `SameSite=Lax`, `Path=/`, and Secure in production; raw tokens are never
  returned in JSON.
- Sessions use a 30-minute idle timeout and an eight-hour absolute lifetime.
  Last activity writes are throttled to once per five minutes. Expired and
  revoked session records are retained for seven days, then deleted by an
  hourly cleanup task.
- Session authentication checks administrator active status and resolves the
  current role permissions from the database for every request. Role and
  permission changes therefore affect subsequent requests. Administrator
  and custom role management are implemented with additional transaction checks.
- Global guards run after request throttling: session authentication, CSRF,
  then permission checks. Public routes must carry explicit public metadata.
  Authenticated-only endpoints are explicitly marked; any other protected
  route without required permission metadata is denied.
- State-changing requests require the exact configured `Origin` and
  `X-CSRF-Token`; missing `Origin` is rejected. Pre-authentication tokens are
  bound to a short-lived HttpOnly nonce cookie. Authenticated tokens are
  HMAC-derived from the individual session token hash and compared in
  constant time.
- Login uses Argon2id with `memoryCost=19456`, `timeCost=2`, `parallelism=1`,
  and `hashLength=32`. Passwords must contain at least 15 Unicode code points,
  support spaces and Unicode, and are limited to 1024 UTF-8 bytes. A small
  local common-password blocklist is enforced; it is not comprehensive
  compromised-password detection. Hashes are upgraded after successful
  verification when parameters change. Login and password changes condition
  their database updates on the exact hash that was verified; a concurrent
  password change therefore prevents a stale login from creating a valid
  session or an older hash from replacing the new password.
- Login is limited to five attempts per IP per 15 minutes and five failed
  attempts per account per configured window. The account limiter stores
  HMAC-derived keys in process memory, prunes expired entries, and caps its
  map at 10,000 accounts. It is not shared across instances; multi-instance
  deployments need shared rate-limit storage for a cross-instance account
  limit. No permanent account lockout is used.
- Password changes require the current password, update the hash and revoke
  all sessions in a transaction, write an audit event in the same transaction,
  and require a new login. Profile updates accept only `fullName`.
- Authentication endpoints and standardized error responses use
  `Cache-Control: no-store` so private administrator profile data and auth
  responses are not stored by shared or browser caches.
- The `ADMIN` seed no longer grants `enquiries.delete`, matching the documented
  role matrix. Permission decisions use database relationships, not client
  role claims. Administration writes serialize account/role changes and
  explicitly prevent removing the last active Super Admin.
- The seed creates no administrator unless all three bootstrap variables
  (`ADMIN_FULL_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`) are supplied. It uses
  Argon2id, refuses a second bootstrap Super Admin, and does not replace an
  existing administrator password. Re-running it reconciles seed-owned role
  permissions and creates missing seed catalog/settings rows; it does not
  delete content or overwrite existing service or setting values.
- Password-reset initiation and completion return HTTP 503
  `PASSWORD_RESET_UNAVAILABLE`. No reset tokens are generated, persisted, or
  delivered. `PASSWORD_RESET_DELIVERY_ENABLED` is required to remain `false`;
  configuration rejects attempts to enable it until an approved secure
  notification provider is implemented.
- Audit events use `activity_logs`. Successful login, logout, profile updates,
  password changes, failed login attempts and unavailable reset requests are
  recorded without passwords, hashes, raw tokens, cookies, authorization
  headers, or submitted email addresses. Successful state changes and their
  audit rows are transactional. Failed-login audit write failures are logged
  with a generic message while the login remains rejected.

Do not enable authentication-dependent business or administrative routes
until those routes have explicit permission metadata and corresponding
authorization tests. Reverse proxies must not be trusted implicitly: Express
`trust proxy` is unset; configure only known proxy addresses and have the
proxy overwrite forwarded headers. Production provider verification, shared
rate limiting and admin frontend acceptance remain outstanding.

### Administrator management controls

Administrator and role mutations require the existing permission guard, trusted
Origin, session-bound CSRF, and revalidation of the active Super Admin and
session inside the transaction. A dedicated PostgreSQL transaction advisory
lock serializes management writes; administrator row locks coordinate with
login, password changes and recovery. This invariant assumes account changes
use these API paths; direct SQL or out-of-band scripts must preserve it.
Self-deactivation, self-demotion and self-email changes are rejected.
System roles are immutable and privileged permissions cannot be granted to
custom roles. Account access changes revoke sessions and outstanding reset
tokens and scrub pending/processing reset job payloads. Email changes are
included in login credential comparison and recovery rechecks the current
active recipient under a row lock. Recovery uses Read Committed transactions
with the administrator lock acquired before token revalidation or mutation;
concurrent consumption must allow exactly one success. Other explicit
management and credential mutations coordinate using the same row lock.
Already executing requests or already
delivered messages cannot be recalled; revoked reset tokens are unusable.
Changes and audit records commit together. Audit and dashboard projections
exclude arbitrary audit metadata, credential hashes, raw tokens and customer
contact details. Existing unresolved dependency findings remain production
blockers until reviewed and remediated.

The service, project, and blog content APIs now use the existing permission
guard and require CSRF/origin validation for mutations. Rich HTML is stored
after allowlist sanitization; public responses are restricted to published
records and omit media storage keys and other private metadata. Publication
and edit transitions use conditional database updates, category deletion
checks references within the delete statement, and audit events for content
mutations are written in the same transaction. The blog scheduler runs in each
backend process; database conditions prevent duplicate publication, but
production operation still needs monitoring of scheduler availability and
database failures. Later backend phases implement enquiry APIs, secure recovery
and development-only media uploads. Persistent external storage, the admin UI,
and public frontend integration remain pending. Do not consider these content
endpoints production-ready until deployment integrations and operational
controls are validated.

## 29. Dependency Audit Snapshot (2026-12-18)

`npm audit` reports 24 vulnerable dependency instances (21 moderate, 3 high);
the instances correspond to six distinct advisories:

- **High — GHSA-7589-6fvf-x4pw:** ReDoS in Effect's
  `Schema.TemplateLiteral` compiled regex, affecting `effect@3.20.0`.
  Dependency path: backend development dependency `prisma@7.10.1` →
  `@prisma/config@7.10.1` → `effect@3.20.0`. Prisma's config package pins
  Effect exactly at 3.20.0; Effect 3.22.1 is outside the affected range, but
  no compatible Prisma 7 config release was available in this audit. The
  Prisma CLI is declared as a development dependency, while its lockfile
  entries are `devOptional` because `@prisma/client` has an optional `prisma`
  peer. Consequently, `npm audit --omit=dev` still reports the three high-
  severity package nodes in this path. The application does not directly
  import Effect or Prisma config; this is not treated as resolved or harmless.
  Reachability from user-facing API requests was not established; Prisma
  config parsing is the known local tool surface.
- **Moderate — GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c, GHSA-c6wh-w8c3-cv3g:**
  filesystem traversal after timeout, missing brace-expansion limits for
  `ignore` patterns, and an absolute-ignore-pattern bypass in affected
  `glob` versions. `glob@13.0.6` through `@nestjs/cli@11.0.24` is affected
  by all three advisories; `glob@7.2.3` through Jest 29's reporting,
  configuration, runtime and test-exclusion packages is included in the
  advisory aggregate for the absolute-ignore-pattern issue.
- **Moderate — GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4:** globparts
  amplification denial of service and incorrect literal matching from
  `minimatch.escape()`. Affected `minimatch@10.2.6` is nested under the
  Nest CLI's `glob@13.0.6`.

The glob and minimatch advisories are confined to development tooling in the
current dependency tree; they are not dependencies of the API runtime. Their
filesystem-pattern risks still apply when the affected CLI or test tooling
processes patterns. `npm audit` offers no compatible non-breaking fix for this
tree: its suggested remediation would downgrade Prisma to 6.12.0 or upgrade
Nest CLI to 12.0.15. Neither was applied; no unverified override was added.
Follow-up is required to adopt patched Prisma 7 configuration and compatible
Nest/Jest tooling, then rerun both audit commands.

Real PostgreSQL authentication and content integration tests use only the separate local
`prasa_test` database. The test runner rejects non-local hosts and any database
name other than `prasa_test`, verifies the connected database identity before
migrations, and passes its dedicated `TEST_DATABASE_URL` to child processes.
Keep that URL in the ignored `backend/.env.test`; never point it at `prasa_db`.

## 29. Enquiry and Password-Recovery Controls

Public enquiry submission is disabled unless `ENQUIRIES_ENABLED=true`. It
requires pre-authentication CSRF and the exact configured origin. Full name,
subject, message, phone, email, company and budget fields are bounded and
unknown properties are rejected. Published services only may be selected.

Enquiry persistence and required notification-job creation are transactional.
SMTP and password-reset delivery remain disabled by default. Separate flags
control enquiry notifications and password-reset delivery. Email jobs use
bounded batches, 10-minute processing leases, claim-owner fencing and a maximum
of five attempts. At-least-once delivery is possible; exactly-once delivery
cannot be guaranteed.

Password-reset tokens are 256-bit random values whose SHA-256 hashes are stored.
Reset URLs are encrypted with AES-256-GCM using a dedicated 32-byte key,
fresh nonce and job-context associated data. Successful resets consume the
token, update the password, revoke sessions, invalidate other reset tokens,
invalidate obsolete reset jobs and record an audit event in one transaction.

### CMS Controls

- Media uploads accept only JPEG, PNG and WebP; multipart bytes, dimensions,
  pixels and concurrent upload admission are bounded; files are decoded and
  re-encoded. Generated keys and private storage are used; client filenames are
  not public search fields. Local storage must not be under a public web root.
- Media visibility PATCH fields require media.delete, including no-op values.
  Media updates and deletion lock the media row before checking references.
  Content updates/publication lock the content row before reading state, then
  share-lock the effective media IDs. Company logo UUIDs are canonicalized and
  reference checks accept existing UUID case variants.
- Testimonial publication checks image visibility. Website settings are
  allowlisted; environment secrets are not settings. Redirects reject external,
  reserved, traversal and encoded query/fragment paths and serialize graph
  changes; resolution uses a bounded indexed lookup and no-store responses.
- Real production storage acceptance and storage orphan reconciliation are outstanding.
  Private access cannot retract bytes already downloaded or in flight.
- The prior audits' Effect/Prisma and mysql2 high findings remain production
  review blockers; glob/minimatch development-tool advisories also remain
  tracked. Re-run both npm audit commands on the final lockfile; do not use
  an automatic forced major upgrade or downgrade.

## 30. References

- Original SRS v2.0, Section 19
- OWASP Top 10
- OWASP Application Security Verification Standard
- OWASP Cheat Sheet Series
- ARCHITECTURE.md
- DATABASE.md
- API.md

---

End of Document

## System hardening review (2026-12-24)

The public and administrative Next.js pages share browser security headers:
`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, a restrictive
Permissions-Policy for camera/microphone/geolocation, and a baseline CSP
restricting framing, plugins, base URLs and form destinations. Public pages
use `strict-origin-when-cross-origin`; administration and password recovery
retain `no-referrer`, `no-store` and noindex headers. Next.js no longer
advertises its framework through X-Powered-By. The baseline CSP does not
restrict script sources; selecting a nonce-based script policy and validating
it in real browsers remains a release task. HTTPS/HSTS must be configured and
verified at the production edge, not forced onto localhost.

Public enquiry creation and malformed/oversized JSON responses explicitly
send `Cache-Control: no-store`. Existing session, CSRF, permission and
private-response cache controls remain unchanged.

### Dependency release gate

The local developer audit reported seven vulnerable package nodes (four high,
three moderate); the production-dependency audit reported four high nodes.
These counts describe affected dependency nodes, not seven distinct defects.

- GHSA-7589-6fvf-x4pw: Prisma config pins Effect 3.20.0. The advisory's fixed
  version is 3.22.1; Prisma 7.10.1 does not declare that version.
- GHSA-f763-mv98-7rv9: Prisma pins mysql2 3.24.4; the advisory's fixed version
  is 3.25.0. The application's database adapter is PostgreSQL, not MySQL;
  this alone does not establish that an advisory is unreachable.
- GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c, GHSA-g3hv-75wg-m249 and
  GHSA-c859-jr93-m5j4: glob/minimatch tooling findings under Nest CLI.
  These do not appear in the reported production-dependency audit.

The audit suggestions to install Prisma 8.0.1 and Nest CLI 12.1.0 are major
version changes. No forced update, dependency override, lockfile change,
migration reset or exception to the production release gate is made here.
Review compatible upstream patches or a separately tested major upgrade.
Re-run both npm audit commands using the release lockfile. Unresolved high
findings must be resolved or explicitly reviewed and accepted by the
responsible security owner before production; the current development build
is not a production approval.

The earlier local-only storage guard is superseded by the production
preparation phase below. Real provider validation and release approval
remain mandatory.

## Production preparation security controls

- Startup requires explicit production approval, HTTPS frontend origin,
  PostgreSQL verified TLS and a database other than prasa_db/prasa_test,
  distinct 64-character random hex secrets and complete S3 configuration.
  This is a configuration check, not proof of deployed infrastructure security.
- The S3 adapter uses private objects, validated UUID keys, conditional writes
  and authenticated backend streaming; it does not publish raw storage URLs.
  A provider mismatch blocks reads and deletion. Verify actual bucket policies,
  encryption, credentials, timeouts and conditional operations in staging.
- SMTP requires encrypted authenticated delivery in production; implicit TLS
  on the secure port or required STARTTLS, with certificate verification.
  Both mail features default to disabled.
- Production DB migration is a separate explicitly approved job with identity
  and TLS checks. Development/test databases and volumes are never reused.
- Application containers use non-root processes and loopback-published ports;
  deploy behind a reviewed HTTPS reverse proxy. Shared rate-limit storage,
  trusted proxy configuration, operational monitoring and a full CSP review
  remain open.
- The CI workflow runs system tests against disposable PostgreSQL and has
  independent high audit checks. No CD or secret access is configured.
  The existing Effect/mysql2 high and glob/minimatch moderate findings remain
  unresolved unless a new verified audit proves otherwise. Do not force fixes.

No domain, provider, real data, business email, production credentials or
deployment has been supplied. See DEPLOYMENT.md for approval and recovery gates.
