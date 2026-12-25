
# Testing and Quality Assurance Document

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | Testing Strategy |
| Version | 1.0 |
| Unit Testing | Jest |
| API Testing | Supertest and Postman |
| End-to-End Testing | Playwright |
| Performance Testing | Lighthouse |
| Accessibility Testing | axe-core and Manual Testing |
| CI/CD | GitHub Actions |
| Status | Proposed for Approval |

---

## 1. Purpose

This document defines the testing strategy,
quality requirements, test environments,
acceptance criteria and release validation
process for the PRASA corporate website.

---

## 2. Testing Objectives

- Verify functional requirements.
- Prevent software regressions.
- Validate database integrity.
- Verify authentication and authorization.
- Ensure responsive layouts.
- Improve application reliability.
- Verify SEO configuration.
- Evaluate application performance.
- Verify accessibility.
- Support successful production deployment.

---

## 3. Testing Levels

### 3.1 Unit Testing

Tools:

- Jest
- React Testing Library where appropriate

Test:

- Business services.
- Utility functions.
- Validation logic.
- Permission checks.
- Status transitions.
- Data transformation.
- Reusable UI components.

### 3.2 Integration Testing

Tools:

- Jest
- Supertest
- Dedicated PostgreSQL test database

Test:

- NestJS modules.
- Database repositories.
- Authentication workflows.
- API request validation.
- Transactions.
- Notification job processing.
- Storage provider integration.

### 3.3 End-to-End Testing

Tool: Playwright

Test complete workflows:

- Public website navigation.
- Customer enquiry submission.
- Administrator login.
- Service management.
- Project management.
- Blog publishing.
- Enquiry management.
- Permission restrictions.
- Password recovery.

### 3.4 Manual Testing

Perform:

- Exploratory testing.
- Visual design review.
- Responsive layout review.
- Keyboard navigation.
- Content accuracy review.
- User acceptance testing.

---

## 4. Test Environments

| Environment | Purpose |
|---|---|
| Development | Local implementation |
| Testing | Automated isolated testing |
| Staging | Production-like validation |
| Production | Live application |

Automated tests shall never modify production data.

Use dedicated test credentials and databases.

Email and storage integrations shall use
test adapters or approved sandbox accounts.

---

## 5. Test Directory Structure

backend/
|-- src/
|   |-- modules/
|       |-- auth/
|       |   |-- auth.service.spec.ts
|       |-- services/
|           |-- services.service.spec.ts
|
|-- test/
|   |-- integration/
|   |-- fixtures/
|   |-- auth.e2e-spec.ts
|   |-- enquiries.e2e-spec.ts
|   |-- jest-e2e.json

frontend/
|-- src/
|   |-- components/
|   |-- features/
|
|-- tests/
|   |-- unit/
|   |-- e2e/
|   |-- fixtures/
|
|-- playwright.config.ts

Final directory names may be adjusted during
framework initialization.

---

## 6. Public Website Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| PUB-001 | Open homepage | Homepage loads correctly |
| PUB-002 | Main navigation | All links work |
| PUB-003 | Services dropdown | Six services displayed |
| PUB-004 | Content Writing page | Dedicated page available |
| PUB-005 | About page | Approved company details displayed |
| PUB-006 | Portfolio listing | Published projects displayed |
| PUB-007 | Project details | Correct project information |
| PUB-008 | Blog listing | Published articles displayed |
| PUB-009 | Blog search | Matching articles returned |
| PUB-010 | Category filter | Correct results displayed |
| PUB-011 | Invalid content slug | HTTP 404 page displayed |
| PUB-012 | Get a Quote CTA | Correct form opens |
| PUB-013 | WhatsApp link | Approved contact link opens |
| PUB-014 | Footer links | All links work |
| PUB-015 | Legal pages | Approved content available |
| PUB-016 | Mobile navigation | Menu works correctly |
| PUB-017 | Hidden content | Not publicly accessible |
| PUB-018 | Testimonials | Approved testimonials only |

---

## 7. Enquiry Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| ENQ-001 | Valid enquiry | Enquiry saved |
| ENQ-002 | Missing name | Validation error |
| ENQ-003 | Invalid email | Validation error |
| ENQ-004 | Invalid phone | Validation error |
| ENQ-005 | Missing consent | Submission rejected |
| ENQ-006 | Invalid service | Request rejected |
| ENQ-007 | Valid submission | NEW status assigned |
| ENQ-008 | Notification creation | Email job saved |
| ENQ-009 | Email provider failure | Enquiry retained |
| ENQ-010 | Transaction failure | Partial records rolled back |
| ENQ-011 | Repeated requests | Rate limiting applied |
| ENQ-012 | Update status | Status saved |
| ENQ-013 | Add internal note | Note saved privately |
| ENQ-014 | Search enquiries | Matching results returned |
| ENQ-015 | Filter enquiries | Correct filtered results |
| ENQ-016 | Unauthorized access | Request denied |
| ENQ-017 | Authorized deletion | Retention rules enforced |

---

## 8. Authentication Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| AUTH-001 | Valid login | Session created |
| AUTH-002 | Invalid password | Login rejected |
| AUTH-003 | Unknown email | Generic error |
| AUTH-004 | Inactive account | Login rejected |
| AUTH-005 | Protected route without session | HTTP 401 |
| AUTH-006 | Expired session | Access rejected |
| AUTH-007 | Logout | Session revoked |
| AUTH-008 | Reuse revoked session | Access rejected |
| AUTH-009 | Forgot password while delivery is disabled | HTTP 503; no token or email job; no account disclosure |
| AUTH-010 | Valid reset token | Deferred until secure delivery is implemented |
| AUTH-011 | Expired reset token | Deferred until secure delivery is implemented |
| AUTH-012 | Used reset token | Deferred until secure delivery is implemented |
| AUTH-013 | Concurrent reset attempts | Deferred until secure delivery is implemented |
| AUTH-014 | Password reset | Deferred until secure delivery is implemented |
| AUTH-015 | Repeated failed login | Throttling applied |
| AUTH-016 | Session fixation attempt | Session rotated |
| AUTH-017 | Missing CSRF token | Unsafe request rejected |

The automated authentication end-to-end tests use an isolated Prisma mock and
cover login, profile, logout, CSRF, password change, and the disabled reset
response. They do not exercise PostgreSQL-backed authentication or reset-token
delivery. Administrative and business CRUD authorization cases below remain
future test scenarios because those endpoints are not implemented.

---

## 9. Authorization Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| RBAC-001 | Super Admin manages users | Allowed |
| RBAC-002 | Admin manages content | Allowed |
| RBAC-003 | Editor creates draft | Allowed |
| RBAC-004 | Editor publishes article | Denied |
| RBAC-005 | Editor accesses enquiries | Denied |
| RBAC-006 | Editor manages roles | Denied |
| RBAC-007 | Admin changes own role | Denied |
| RBAC-008 | Direct unauthorized API request | HTTP 403 |
| RBAC-009 | Permission removed | Access denied promptly |
| RBAC-010 | Last Super Admin deactivation | Prevented |

Test expectations shall match the approved
permission matrix in SECURITY.md.

---

## 10. CMS Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| CMS-001 | Create service | Draft saved |
| CMS-002 | Edit service | Changes saved |
| CMS-003 | Duplicate slug | Conflict returned |
| CMS-004 | Publish service | Public page available |
| CMS-005 | Unpublish service | Public page unavailable |
| CMS-006 | Create project | Project saved |
| CMS-007 | Add project images | Images associated |
| CMS-008 | Create blog draft | Draft remains private |
| CMS-009 | Preview blog | Authorized preview works |
| CMS-010 | Publish blog | Article visible publicly |
| CMS-011 | Schedule blog | Publication time saved |
| CMS-012 | Scheduled publication | Article published once |
| CMS-013 | Change published slug | Redirect works |
| CMS-014 | Delete content | Integrity rules enforced |
| CMS-015 | Update settings | Approved changes displayed |
| CMS-016 | Approve testimonial | Visibility rules applied |
| CMS-017 | Content modification | Audit log created |
| CMS-018 | Publish content | Relevant cache invalidated |

---

## 11. Media Test Cases

| ID | Test Case | Expected Result |
|---|---|---|
| MED-001 | Upload valid JPEG | Upload successful |
| MED-002 | Upload valid PNG | Upload successful |
| MED-003 | Upload valid WebP | Upload successful |
| MED-004 | Oversized image | Upload rejected |
| MED-005 | Unsupported file | Upload rejected |
| MED-006 | Fake file extension | Upload rejected |
| MED-007 | Malformed image | Upload rejected |
| MED-008 | Excessive image dimensions | Upload rejected |
| MED-009 | Delete referenced image | Conflict returned |
| MED-010 | Unauthorized upload | Request denied |
| MED-011 | Private media access | Authorization required |
| MED-012 | Storage failure | Safe cleanup performed |

---

## 12. Database Testing

Verify:

- Primary key constraints.
- Foreign key relationships.
- Unique constraints.
- Required fields.
- Cascade deletion.
- Restrict deletion.
- Transaction rollback.
- Concurrent operations.
- Session expiration.
- Scheduled publishing.
- Email job processing.
- Database migrations.
- Seed operations.
- Backup restoration.

Use realistic but synthetic test data.

---

## 13. API Testing

Verify:

- HTTP status codes.
- Request validation.
- Response structure.
- Authentication.
- Authorization.
- Pagination.
- Filtering.
- Sorting.
- Error handling.
- File uploads.
- Rate limiting.
- API versioning.

Maintain a Postman collection for
manual API verification.

Exported collections shall not contain
real credentials or session tokens.

---

## 14. Responsive Testing

Proposed viewport widths:

- 320px
- 375px
- 390px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px

Verify:

- Navigation.
- Typography.
- Images.
- Service cards.
- Forms.
- Buttons.
- Footer.
- Admin tables.
- Dialogs.
- Touch interactions.
- Horizontal overflow.

---

## 15. Browser Compatibility

Test supported modern versions of:

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.
- Safari.

Playwright browser engines:

- Chromium.
- Firefox.
- WebKit.

WebKit testing shall be supplemented by
actual Safari testing where available.

---

## 16. Accessibility Testing

Target: WCAG 2.2 Level AA.

Verify:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Form labels.
- Accessible validation messages.
- Image alternative text.
- Colour contrast.
- Heading hierarchy.
- Accessible dialogs.
- Screen reader compatibility.
- Reduced motion preferences.
- Appropriate touch target sizes.

Automated accessibility tools shall be
supplemented by manual testing.

---

## 17. Performance Testing

Proposed public website targets:

| Metric | Target |
|---|---|
| Lighthouse Performance | 90+ |
| Lighthouse Accessibility | 95+ |
| Lighthouse SEO | 95+ |
| Lighthouse Best Practices | 95+ |
| Largest Contentful Paint | <= 2.5 seconds |
| Interaction to Next Paint | <= 200 ms |
| Cumulative Layout Shift | <= 0.1 |

Core Web Vitals targets apply to the
75th percentile of real-user experiences
when sufficient field data is available.

Before launch, use laboratory measurements
and documented test conditions.

Additional checks:

- Optimized images.
- JavaScript bundle size.
- API response latency.
- Database query performance.
- Resource consumption.
- Cache effectiveness.

Proposed API target:

- p95 public read response below 500 ms
  under an agreed representative workload.

Performance targets require validation
against actual hosting and traffic.

---

## 18. SEO Testing

Verify:

- Unique page titles.
- Meta descriptions.
- Canonical URLs.
- XML sitemap.
- Robots.txt.
- Open Graph metadata.
- Structured data.
- Image alternative text.
- Internal links.
- Redirects.
- HTTP 404 behavior.
- Mobile usability.
- Published content indexability.
- Draft and admin content exclusion.

Robots.txt shall not be treated as
an access control mechanism.

---

## 19. Security Testing

Verify the security requirements defined
in SECURITY.md.

No unresolved critical or high-severity
security vulnerability shall be accepted
without an appropriate release decision.

Security testing shall use authorized
test environments only.

---

## 20. Test Coverage

Proposed initial targets:

- Backend overall line coverage: 80%.
- Critical business logic coverage: 90%.
- Authentication and authorization:
  all important positive and negative paths.
- Public and CMS workflows:
  critical end-to-end scenarios.

Coverage percentage alone does not
guarantee software quality.

---

## 21. Defect Classification

| Severity | Description |
|---|---|
| Critical | Security compromise, data loss or system failure |
| High | Major business feature unavailable |
| Medium | Feature partially incorrect |
| Low | Minor visual or usability issue |

Every defect should include:

- Title.
- Environment.
- Steps to reproduce.
- Expected behavior.
- Actual behavior.
- Severity.
- Supporting evidence.
- Resolution status.

---

## 22. Continuous Integration

Every pull request shall run applicable:

- Dependency installation.
- Linting.
- Type checking.
- Unit tests.
- Integration tests.
- Production build.
- Security checks.

Critical end-to-end tests shall run
before release and where practical
during pull request validation.

Failed mandatory checks shall prevent
merging into protected branches.

---

## 23. User Acceptance Testing

Company stakeholders shall verify:

- Approved branding.
- Approved company information.
- All six service categories.
- Content Writing page and homepage card.
- Portfolio content.
- Blog publishing.
- Enquiry submission.
- Email notifications.
- WhatsApp links.
- Administrator workflows.
- Responsive layouts.
- Legal pages.
- Overall usability.

Acceptance shall be documented.

---

## 24. Release Criteria

- [ ] All required features implemented.
- [ ] Unit tests passed.
- [ ] Integration tests passed.
- [ ] Critical E2E tests passed.
- [ ] API testing completed.
- [ ] Database testing completed.
- [ ] Responsive testing completed.
- [ ] Accessibility reviewed.
- [ ] SEO verified.
- [ ] Security testing completed.
- [ ] Performance evaluated.
- [ ] Critical defects resolved.
- [ ] Backup restoration tested.
- [ ] User acceptance completed.

---

## 25. Test Report Template

Release Version:

Testing Date:

Environment:

Tester:

Total Test Cases:

Passed:

Failed:

Blocked:

Not Executed:

Critical Defects:

Known Limitations:

Release Recommendation:

Stakeholder Approval:

---

## 26. Implemented Foundation and Authentication Tests

The backend currently includes focused tests for environment validation,
optional SMTP/storage configuration, standardized error handling, success and
paginated response formatting, no-content responses, request validation,
request IDs, application initialization, and health liveness/readiness
including database-unavailable behavior. Backend unit tests use mocks; health
end-to-end tests do not connect to or modify a database. Run
`npm run test:backend` and `npm run test:e2e:backend` from the repository root.

Authentication tests cover Argon2id hashing and long/Unicode passphrases,
local password-policy rejection, dummy verification for unknown accounts,
session expiry and activity updates, session-bound CSRF validation, deny-by-
default permission checks, login enumeration-safe responses, cookie-based
login/profile/logout, profile DTO restrictions, password-change session
revocation, untrusted-origin rejection, and disabled password-reset behavior.
The backend unit tests and mocked HTTP end-to-end tests do not connect to a
database. Run them from the repository root with `npm run test:backend` and
`npm run test:e2e:backend`.

### Real PostgreSQL Authentication Integration Tests

The real authentication integration suite uses the real NestJS application,
Prisma service, and PostgreSQL connection. It does not mock Prisma. It covers
seed roles and permissions, bootstrap safeguards, login/session persistence,
token hashing, CSRF and origin checks, current permission resolution, session
expiry and revocation, profile restrictions, password changes and concurrent
credential races, disabled password-reset responses, and safe audit records.

Use a dedicated local PostgreSQL database named `prasa_test`, separate from
the development database `prasa_db`. With the local Compose PostgreSQL service
running, create the database once if it does not already exist:

```powershell
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d postgres -c "CREATE DATABASE prasa_test;"'
```

Copy `backend\test\integration.env.example` to `backend\.env.test` and set
`TEST_DATABASE_URL` to the local PostgreSQL connection for `prasa_test`.
Use an appropriate local database role and do not copy this value into
`backend\.env` or the root `.env`. `.env.test` is ignored by Git. Do not use
production data or a database containing non-test administrator records.

Run the suite from the repository root:

```powershell
npm run test:integration --workspace=backend
```

The runner accepts only a local PostgreSQL host and the exact database name
`prasa_test`, verifies `current_database()` before running database operations,
overrides the child processes' `DATABASE_URL` with `TEST_DATABASE_URL`, and
applies migrations with `prisma migrate deploy`. It never uses the development
database URL as the integration target. The test setup creates generated
temporary administrator credentials, confirms bootstrap passwords are not
overwritten, and removes only integration-owned records identified by its
fixture prefix. It refuses to run when `prasa_test` contains an unrelated
administrator. The test database's seeded system roles and permissions remain
available between runs; no container or database volume is deleted.

The same isolated runner also discovers `content.integration-case.ts` and
verifies service, project, project-category, blog, blog-category, and blog-tag
HTTP workflows against PostgreSQL. These cases use real Prisma queries and
generated temporary administrators/media fixtures, and remove only records
created by their run. They cover draft-only public visibility, permission and
CSRF/origin enforcement, sanitization, private-media projection, reference
validation, audit persistence, tag deletion behavior, scheduling, and
concurrent publication. Unit-level shared content utilities are included in
`npm run test:backend`. Run all database-backed suites with:

```powershell
npm run test:integration --workspace=backend
```

The runner is named `run-postgres-integration.cjs`; it validates that the
connection is local and targets exactly `prasa_test` before applying migrations
or starting tests. Do not set `TEST_DATABASE_URL` to `prasa_db`.

### Implemented Enquiry and Recovery Test Suites

Mocked HTTP E2E suites now cover public enquiry validation and enablement,
password-recovery disabled behavior, trusted Origin and CSRF rejection,
role-protected enquiry routes, status updates and notes.

The real PostgreSQL suite discovers `enquiries.integration-case.ts` and tests
transactional enquiry creation, published-service eligibility, role PII access,
transactional notes and audits, authorized deletion, email-job ownership
claims and reset-token hashing. All suites run only against `prasa_test`.

The real PostgreSQL CMS suite in `cms.integration-case.ts` verifies public and
private media upload/access and role restrictions, draft-by-default testimonial
publication and sanitization, registered settings visibility and authorization,
and redirect chain resolution/cycle rejection. These tests use the real
application and PostgreSQL database; image upload uses generated fixtures and
does not send email. Unit tests cover media signature/decoder validation,
metadata stripping, storage-key safety/collision behavior, setting validation,
and redirect path and graph rules.

PR #20 regression cases cover all documented multipart fields, strict nullable
field and boolean validation, canonical logo UUIDs, concurrent logo assignment
versus media deletion, concurrent publication versus private-image edits across
services/projects/blogs, and public testimonial avatar integrity. CMS cleanup
is gated by confirmed prasa_test identity, restores touched setting snapshots
before deleting generated fixtures, and never targets the development database.
The integration runner explicitly disables real enquiry/reset delivery; recovery
tests use controlled fake transport fixtures. Run independently with
`npm run test:integration --workspace=backend`.

## 27. References

- Original SRS v2.0, Sections 20, 22 and 29
- ARCHITECTURE.md
- DATABASE.md
- API.md
- SECURITY.md
- DEPLOYMENT.md

---

### Administration integration suite

Run `npm run test:integration --workspace=backend` with the existing isolated
`backend/.env.test` configuration; the runner and suite explicitly check
`current_database() = 'prasa_test'`. The suite creates uniquely named
administrator and custom-role fixtures, uses real HTTP authentication and
CSRF, and removes only its own users, roles and associated audit events.
It exercises permission denial, system role immutability, invalid grants,
normalized email, Argon2id storage, credential-free responses, session
ownership/revocation, role changes, activation/deactivation, dashboard
scoping, audit access and two concurrent Super Admin deactivation attempts.
The policy unit suite checks reserved roles and privileged permission grants.
Never run integration tests against development or production databases.

---

### Admin frontend acceptance checklist

Run `npm run lint:frontend`, `npm run typecheck:frontend`,
`npm run build:frontend`, and the full `npm run check`. In addition, use the
local setup in DEPLOYMENT.md and verify the following in a browser:
- Unauthenticated admin routes show no private data and redirect to login.
- Sign in with an authorized administrator, reload and navigate; sign out,
  then verify direct URL access requires a new authenticated session.
- Verify the backend receives the browser Origin and fresh CSRF tokens on
  mutations; confirm session cookies are HttpOnly and not in localStorage.
- Dashboard counts correspond to database rows and permissions; empty
  lists are empty, rather than fictional business data.
- Create/edit an authorized draft, check the API response and verify it is
  still hidden in the public backend API until permitted publication.
- Verify category/tag and media selection, upload type/size restrictions,
  publish/unpublish, scheduling, enquiry notes/status and error handling.
- Verify custom role restrictions, session revocation, profile and password
  changes, immutable system roles and read-only logs. Use isolated fixtures
  for destructive/security-sensitive scenarios and clean only those records.
- Verify a restricted role cannot access forbidden URLs or invoke
  unauthorized mutations even by direct HTTP calls.
- Check responsive navigation, focus, keyboard forms and error states.
- Inspect no-store and no-referrer response headers on admin/recovery pages.
- Run the existing PostgreSQL integration suite only against prasa_test.

The admin UI uses live APIs; this doesn't yet replace the public website's
placeholder/configured content sources. Do not create fictitious testimonials
or enquiries in prasa_db. A separate browser acceptance run is required
before production.

---

End of Document


### Public frontend API integration verification

Run `npm run test:public --workspace=frontend` with development servers
stopped. This isolated smoke runner builds Next.js with generated fixture
content on temporary loopback ports, starts the built application, checks real
HTTP responses and stops the temporary processes. The separate ignored
`.next-public-smoke` output is cleaned up; the runner restores Next-generated
TypeScript configuration changes. It never touches either PostgreSQL database,
actual SMTP, or administrator credentials. The ordinary `npm run check` does
not include this additional smoke build.

Coverage: request-time loading without backend calls during build, second-page
service discovery, published service/project/blog details, rich-text
sanitization, featured project/testimonial/media display, settings allowlist,
contact/quote service choices, dynamic sitemap, ordinary and temporary
redirects, unsafe destinations, admin/recovery exclusion, unpublished details,
empty records, outage handling and same-origin CSRF/enquiry proxy contract.

The fixture does not authenticate against the real API and does not execute
browser form JavaScript. After running `npm run check` and the existing isolated
PostgreSQL integration command, perform these acceptance checks using local
development data (not prasa_test or production):

- Sign in through /admin/login with the authorized local administrator.
- Create uniquely named test services/projects/articles, verify drafts never
  appear in public navigation, content pages, or sitemap. Publish one of each;
  refresh the public website and verify actual data and public images.
- Confirm featured projects and approved visible testimonials on the homepage,
  category/topic filters, and published service choices in both forms.
- Test a public logo/contact/social setting and restore the prior value.
- For a controlled enquiry test only, enable both frontend and backend enquiry
  flags and restart. Keep email delivery disabled. Use synthetic contact data,
  submit through both forms and verify records in the admin enquiry list.
  Disable flags again and remove only the test-owned records afterwards.
- Verify media visibility restrictions, archive/unpublish the exact fixtures
  and confirm their detail URLs return not found. Check safe 301/302 redirect
  rules and removal. Remove only the temporary rules and own test content.
- With API stopped briefly, verify public layout remains usable and content
  routes show an error rather than invented records. Restart API afterwards.
- Check responsive navigation, keyboard access, browser console, accessibility,
  caching headers, Lighthouse performance and SEO with approved launch settings.

A passing fixture smoke test is not a substitute for real browser acceptance
against the deployed NestJS API. Record observed results and remaining defects.

## System hardening and release acceptance

From the repository root, with the isolated local PostgreSQL test database
configured as described above, run:

```powershell
npm run check:system
npm audit
npm audit --omit=dev
git diff --check
```

The combined check fails immediately if lint, types, unit tests, mocked HTTP
tests, either build, the fixture-based Next.js public smoke test, or the
isolated PostgreSQL integration suites fail. The two dependency audits are
separate release gates; a passing functional check does not waive them.
The system check is not a substitute for browser or production-provider tests.

Mocked HTTP suites explicitly disable enquiry submission and SMTP delivery
and use Prisma substitutes. The enquiry and password-recovery HTTP tests no
longer instantiate a live Prisma connection. The raw JSON parser regression
tests verify safe 400/413 envelopes, request IDs and no-store headers.
The real PostgreSQL enquiry test additionally checks the successful response's
no-store header. The Next.js fixture smoke test verifies browser security
headers and private admin/recovery cache and indexing restrictions, including
the admin dashboard URL. It does not execute real browser JavaScript.

### Controlled local browser acceptance (no real mail)

Use only the local development installation with an authorized test admin.
Do not use production, the isolated automated test database, real customer
information, or real customer email addresses. Record the before/after
configuration and stop both development servers before changing flags.
Keep `PASSWORD_RESET_DELIVERY_ENABLED=false` and
`ENQUIRY_NOTIFICATION_DELIVERY_ENABLED=false` in backend environment settings.
Set `ENQUIRIES_ENABLED=true` in the effective backend environment and
`NEXT_PUBLIC_ENQUIRIES_ENABLED=true` in frontend/.env.local only for this
short test. Restart both servers and verify their effective configuration.

1. Publish a uniquely named temporary service. Confirm it appears in the
   contact and quote service choices.
2. Submit the contact and quote forms separately with synthetic names, a
   unique subject/reference such as PRASA-QA-<timestamp>, a synthetic
   example.invalid email, and a synthetic phone accepted by validation.
   Verify consent is required and successful submission is acknowledged.
3. In the admin enquiry list verify both entries, their source, service and
   status; verify status update and internal note. Do not create live email
   jobs. An Editor must not access the administrative enquiry screens/API.
4. Log out and verify direct administrative API access is denied. Sign in
   again and verify navigation matches the user's returned permissions.
   Inspect response headers in browser DevTools. Check keyboard navigation,
   responsive layouts and console errors.
5. Disable both enquiry submission flags again, restart both servers and
   confirm submission is disabled. Remove only the exact temporary fixtures
   (enquiries before the referenced service), using an authorized account.
   Leave all existing content, users, volumes and settings intact.

Record results, failures and unresolved warnings. The last PostgreSQL
integration run must identify `prasa_test`; never run migrations or test
cleanup against `prasa_db`. Test-owned synthetic data is not company content.


### Production preparation verification

Run `npm ci`, `npm run check:system`, `npm audit`, and
`npm audit --omit=dev`. All integrations target only the isolated
`prasa_test` database; the CI workflow creates its own disposable service.
S3 adapter unit tests intercept SDK requests (no real credentials or provider)
and cover exact-key operations, conditional writes, streams and missing versus
unauthorized objects. The real PostgreSQL CMS test checks a provider mismatch
cannot read or delete media in the active store. Environment schema tests
exercise explicitly approved production settings and reject unsafe or incomplete
TLS, secret, and storage combinations.

Review the Compose config with config --quiet, build container targets and
perform staging acceptance **after** provider selection. A successful Next.js
standalone build is not a deployed container test. Verify health, cookies,
uploads, email, reverse proxy and actual backup restoration before a production
release. Do not run the migration profile or enable delivery during local
tests. The high-advisory CI audit check is expected to fail until compatible
remediation is verified. Record actual test results separately; don't count
proposed checks as passed.
