
# Contribution and Development Guidelines

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | Contribution Guidelines |
| Version | 1.0 |
| Version Control | Git |
| Repository Hosting | GitHub |
| Branching Strategy | Simplified Git Flow |
| Commit Convention | Conventional Commits |
| Development Method | Iterative Development |
| Status | Active Development Guidelines |

---

## 1. Purpose

This document defines the development workflow,
branching strategy, coding standards, commit
conventions, pull request process and quality
requirements for the PRASA Technology project.

---

## 2. Repository Structure

prasa-technology/
|-- frontend/
|-- backend/
|-- docs/
|-- infrastructure/
|-- .github/
|   |-- workflows/
|-- README.md
|-- .gitignore
|-- .env.example

Additional configuration files shall be
introduced during project initialization.

---

## 3. Development Prerequisites

- Git.
- GitHub account.
- Supported Node.js LTS version.
- npm.
- Docker Desktop.
- Docker Compose.
- Visual Studio Code.
- Postman.
- Modern web browser.

Contributors shall use approved dependency
versions and project configuration.

---

## 4. Git Branching Strategy

### main

Purpose:

- Stable production-ready code.
- Approved releases.
- Production deployment source.

Direct development commits should not
be made to main.

### develop

Purpose:

- Integration of completed features.
- Staging-ready application.
- Preparation for releases.

### feature/*

Purpose:

- New functionality.
- Project documentation.
- UI components.
- Business modules.

Examples:

- feature/project-documentation
- feature/frontend-setup
- feature/backend-setup
- feature/homepage
- feature/authentication
- feature/service-management
- feature/blog-management

### fix/*

Purpose:

- Correct non-production defects.

Examples:

- fix/mobile-navigation
- fix/enquiry-validation

### hotfix/*

Purpose:

- Urgent production corrections.

Examples:

- hotfix/session-validation
- hotfix/enquiry-submission

Hotfixes shall be integrated back into
develop after production release.

### release/*

Optional branches for release preparation.

Example:

- release/v1.0.0

---

## 5. Development Workflow

### Step 1 - Update develop

    git switch develop
    git pull origin develop

### Step 2 - Create Feature Branch

    git switch -c feature/feature-name

### Step 3 - Implement Feature

- Follow approved requirements.
- Follow architecture boundaries.
- Write maintainable code.
- Add appropriate validation.
- Add appropriate tests.
- Update relevant documentation.

### Step 4 - Review Changes

    git status
    git diff

### Step 5 - Stage Changes

    git add path/to/changed-file

Stage only intended files.

### Step 6 - Commit

    git commit -m "feat: implement feature"

### Step 7 - Push

    git push -u origin feature/feature-name

### Step 8 - Create Pull Request

Base branch: develop

Compare branch: feature/feature-name

### Step 9 - Review

- Review implementation.
- Verify automated checks.
- Resolve review feedback.
- Confirm requirements.

### Step 10 - Merge

Merge approved changes into develop.

Delete completed feature branches
when they are no longer required.

---

## 6. Conventional Commits

Commit format:

    type(scope): description

Scope is optional.

### Commit Types

| Type | Purpose |
|---|---|
| feat | New functionality |
| fix | Bug correction |
| docs | Documentation |
| style | Formatting without behavior changes |
| refactor | Internal code restructuring |
| test | Test changes |
| chore | Maintenance tasks |
| build | Build system changes |
| ci | CI/CD changes |
| perf | Performance improvements |
| revert | Revert previous changes |

### Examples

    feat(frontend): implement responsive header
    feat(auth): add session authentication
    feat(blog): implement scheduled publishing
    fix(enquiries): validate customer email
    docs: complete system architecture
    test(auth): add login integration tests
    chore: update project dependencies
    ci: configure GitHub Actions workflow
    perf(blog): optimize article queries

### Commit Rules

- Use clear descriptions.
- Use imperative wording.
- Keep commits focused.
- Avoid unrelated changes.
- Do not commit credentials.
- Do not commit generated build outputs.
- Do not commit node_modules.
- Review changes before committing.

---

## 7. Pull Request Guidelines

Every pull request should include:

- Clear title.
- Description of changes.
- Related issue or requirement.
- Testing performed.
- Screenshots for visual changes.
- Database migration information if applicable.
- Security implications if applicable.
- Known limitations.

### Pull Request Template

## Summary

Describe the changes.

## Related Issue

Reference the related issue or requirement.

## Changes

Describe the implemented changes.

## Testing

Describe the tests performed.

## Screenshots

Provide screenshots when applicable.

## Checklist

- [ ] Code follows project conventions.
- [ ] Requirements are implemented.
- [ ] Relevant tests pass.
- [ ] Documentation is updated.
- [ ] No secrets are included.
- [ ] Security implications are reviewed.
- [ ] Database migrations are reviewed.
- [ ] UI changes are responsive.

---

## 8. Branch Protection

Recommended protection for main and develop:

- Require pull requests.
- Require applicable CI checks.
- Prevent unauthorized force pushes.
- Prevent unauthorized branch deletion.
- Require review where practical.
- Restrict production deployment permissions.

For solo development, documented self-review
may be used until another reviewer is available.

Independent review is preferred for
security-sensitive and production changes.

---

## 9. Coding Standards

### General

- Write readable and maintainable code.
- Use descriptive names.
- Avoid unnecessary duplication.
- Keep functions focused.
- Avoid unnecessary complexity.
- Remove unused code.
- Handle errors explicitly.
- Document important technical decisions.

### TypeScript

- Enable strict type checking.
- Avoid unnecessary any types.
- Define clear interfaces and types.
- Validate external data at runtime.
- Use appropriate null handling.
- Prefer explicit domain types.

### Naming Conventions

| Element | Convention |
|---|---|
| Variables | camelCase |
| Functions | camelCase |
| Classes | PascalCase |
| Interfaces | PascalCase |
| React Components | PascalCase |
| Constants | UPPER_SNAKE_CASE |
| Database Tables | snake_case |
| API Paths | kebab-case |
| General Source Files | kebab-case |
| React Component Files | Project-defined consistent convention |

---

## 10. Frontend Guidelines

- Use reusable React components.
- Prefer Server Components where appropriate.
- Use Client Components only when required.
- Maintain responsive layouts.
- Follow approved design tokens.
- Use semantic HTML.
- Provide accessible form labels.
- Provide loading and error states.
- Avoid exposing private environment variables.
- Avoid unnecessary client-side JavaScript.
- Use approved API service abstractions.

### Component Responsibilities

Components should primarily handle
presentation and user interaction.

Complex application logic should reside
in suitable hooks, features or services.

---

## 11. Backend Guidelines

- Follow NestJS module boundaries.
- Keep controllers lightweight.
- Place business logic in services.
- Use DTOs for request validation.
- Use dependency injection.
- Use repositories where beneficial.
- Apply authentication and permission guards.
- Use centralized exception handling.
- Use transactions for atomic operations.
- Avoid circular dependencies.
- Avoid exposing internal database models
  without appropriate response transformation.

---

## 12. Database Guidelines

- Use Prisma for database access.
- Define appropriate relationships.
- Maintain relational integrity.
- Review generated migrations.
- Use parameterized queries.
- Use transactions where required.
- Avoid unnecessary database queries.
- Use pagination.
- Add indexes based on query requirements.
- Do not modify production data manually
  without authorization.

Commit database schema and migration changes
together where appropriate.

---

## 13. Security Guidelines

- Never commit passwords or secrets.
- Use approved authentication mechanisms.
- Enforce backend authorization.
- Validate external input.
- Sanitize rich text.
- Validate file uploads.
- Avoid sensitive data in logs.
- Review dependencies.
- Protect customer personal information.
- Report security issues privately.

Security vulnerabilities shall not be
published in public issues containing
sensitive implementation details.

---

## 14. Documentation Guidelines

Update documentation when changing:

- Project requirements.
- Architecture.
- Database schema.
- API contracts.
- Security policies.
- Deployment configuration.
- Testing procedures.
- Development workflows.

Use Markdown for repository documentation.

Use Mermaid diagrams where appropriate.

Documentation shall distinguish between:

- Proposed design.
- Approved decisions.
- Implemented functionality.
- Known limitations.

---

## 15. Testing Guidelines

Before creating a pull request:

- Run applicable unit tests.
- Run applicable integration tests.
- Verify affected user workflows.
- Run lint checks.
- Run TypeScript checks.
- Verify production build where appropriate.

Bug fixes should include regression tests
where practical.

Do not disable failing tests without
documenting and resolving the underlying issue.

---

## 16. Code Review Guidelines

Review:

- Requirement correctness.
- Code readability.
- Architecture consistency.
- Input validation.
- Authorization.
- Database integrity.
- Error handling.
- Test coverage.
- Performance.
- Accessibility.
- Security.
- Documentation.

Review feedback shall remain constructive
and focused on the implementation.

---

## 17. Issue Management

Recommended issue categories:

- feature
- bug
- documentation
- enhancement
- security
- testing
- infrastructure
- performance
- accessibility

### Priority Levels

- P0: Critical
- P1: High
- P2: Medium
- P3: Low

### Issue Template

Title:

Description:

Business Requirement:

Acceptance Criteria:

Priority:

Estimated Effort:

Dependencies:

Status:

---

## 18. Definition of Ready

A task is ready for implementation when:

- Requirements are sufficiently clear.
- Acceptance criteria are defined.
- Dependencies are identified.
- Required design information is available.
- Security implications are understood.
- Task scope is manageable.

---

## 19. Definition of Done

A task is complete when:

- Required functionality is implemented.
- Code follows project standards.
- Validation is implemented.
- Authorization is implemented where required.
- Relevant tests pass.
- Documentation is updated.
- Changes are reviewed.
- Required CI checks pass.
- Pull request is merged.

---

## 20. Dependency Management

- Use approved package managers.
- Commit package lock files.
- Review new dependencies.
- Avoid unnecessary packages.
- Prefer maintained libraries.
- Review dependency licenses.
- Apply security updates.
- Test breaking upgrades.
- Do not blindly apply forced dependency fixes.

---

## 21. Environment Management

- Use .env files for local secrets.
- Use .env.example for documented placeholders.
- Use separate environment configurations.
- Never expose production credentials.
- Never commit private keys.
- Never commit customer data.
- Validate required environment variables.

---

## 22. Git Safety

Avoid destructive Git operations unless
their impact is understood.

Examples requiring caution:

- git reset --hard
- git clean -fd
- git push --force

Do not rewrite shared branch history
without explicit approval.

If credentials are accidentally committed,
revoke and rotate them immediately and
follow an approved history cleanup process.

---

## 23. Release Versioning

Use Semantic Versioning:

    MAJOR.MINOR.PATCH

Examples:

- v0.1.0: Initial development milestone.
- v0.5.0: Integrated development milestone.
- v1.0.0: First approved production release.
- v1.0.1: Backward-compatible bug fix.
- v1.1.0: Backward-compatible feature addition.
- v2.0.0: Breaking changes.

Release tags shall identify approved
application versions.

---

## 24. Release Workflow

1. Complete required features.
2. Merge approved changes into develop.
3. Deploy to staging.
4. Complete testing.
5. Obtain release approval.
6. Create release pull request into main.
7. Merge approved release.
8. Create release tag.
9. Deploy production.
10. Run production smoke tests.
11. Document release notes.

---

## 25. Development Conduct

Contributors shall:

- Communicate clearly.
- Respect project requirements.
- Protect confidential information.
- Report blockers promptly.
- Avoid misleading progress reports.
- Respect company intellectual property.
- Follow approved security policies.
- Maintain professional collaboration.

---

## 26. References

- ROADMAP.md
- ARCHITECTURE.md
- DATABASE.md
- API.md
- SECURITY.md
- TESTING.md
- DEPLOYMENT.md
- Conventional Commits
- Semantic Versioning

---

End of Document
