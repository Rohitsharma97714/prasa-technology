
# Software Requirements Specification (SRS)

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Project | PRASA Technology Corporate Website |
| Application Type | Full-Stack Web Application |
| Source SRS Version | 2.0 |
| Architecture | Modular Monolith |
| Development Approach | Custom Development |
| CMS | Custom-Built CMS |
| Status | Under Development |

---

## 1. Introduction

### 1.1 Purpose

This document defines the functional, technical, security,
design and operational requirements for the official corporate
website of PRASA Technology Private Limited.

### 1.2 Project Overview

The application will provide a professional corporate digital
presence, showcase company services and projects, publish
articles, generate customer enquiries and allow authorized
administrators to manage website content.

The application will be developed from scratch without using
WordPress, Wix or other website-building platforms.

### 1.3 Project Objectives

- Establish a professional corporate online presence.
- Build a consistent corporate brand identity.
- Showcase company services and capabilities.
- Generate qualified customer enquiries.
- Improve organic search visibility.
- Showcase completed projects and case studies.
- Publish professional articles and insights.
- Provide a secure custom content management system.
- Support future business expansion.

---

## 2. Company Information

### 2.1 Company Name

PRASA Technology Private Limited

### 2.2 Industry

Information Technology and Digital Services

### 2.3 Vision

To become a trusted technology and digital solutions provider
by delivering innovative, reliable and effective digital services.

### 2.4 Mission

To help businesses grow through modern technology, creative
digital strategies, quality content and reliable IT solutions.

### 2.5 Core Services

1. Web Development
2. App Development
3. Digital Marketing and SEO
4. Content Writing
5. Cyber Security
6. IT Solutions

---

## 3. Project Scope

### 3.1 In Scope

- Responsive corporate website.
- Homepage and company information.
- Services overview and individual service pages.
- Portfolio and project case studies.
- Blog and article publishing.
- Contact and quotation enquiry forms.
- WhatsApp enquiry integration.
- Custom administrator authentication.
- Custom admin dashboard and CMS.
- Role-based access control.
- Media management.
- Email notifications.
- PostgreSQL database integration.
- REST API development.
- Search engine optimization.
- Security implementation.
- Testing and documentation.
- Production deployment.

### 3.2 Out of Scope

The following features are excluded from the initial release:

- Customer registration and login.
- Customer dashboard.
- Online payment gateway.
- Full CRM platform.
- Online service booking.
- Employee management system.
- Advanced project tracking.
- Native Android and iOS applications.
- Customer support ticketing system.

---

## 4. Target Audience

- Small and medium-sized businesses.
- Startups and entrepreneurs.
- Corporate organizations.
- Individuals requiring technology services.
- Businesses requiring digital marketing and SEO.
- Organizations requiring cybersecurity solutions.
- Domestic and international customers.

---

## 5. Technology Stack

### 5.1 Frontend

- Next.js
- React.js
- TypeScript
- Tailwind CSS
- Lucide React

### 5.2 Backend

- Node.js
- NestJS
- TypeScript
- REST APIs

### 5.3 Database

- PostgreSQL
- Prisma ORM
- Prisma Migrations

### 5.4 Authentication and Authorization

- Secure cookie-based sessions.
- HTTP-only cookies.
- Argon2id password hashing.
- Role-Based Access Control (RBAC).
- Password reset functionality.
- Login attempt protection.
- Optional two-factor authentication.

### 5.5 Development and Infrastructure

- Visual Studio Code
- Git and GitHub
- npm
- Docker
- Docker Compose
- Postman
- Swagger / OpenAPI
- GitHub Actions

### 5.6 Testing

- Jest
- Playwright
- Postman

### 5.7 Additional Technologies

- Nodemailer for email notifications.
- Redis when caching becomes necessary.
- Secure object storage for production media.
- CDN where appropriate.

---

## 6. System Architecture

The application will follow a Modular Monolithic Architecture.

### 6.1 Architecture Layers

1. Presentation Layer
2. API Layer
3. Business Logic Layer
4. Data Access Layer
5. Database Layer

### 6.2 Architectural Principles

- Separation of concerns.
- Modular business logic.
- Reusable components.
- Dependency injection.
- Maintainable code.
- Centralized exception handling.
- Secure communication.
- Future scalability.

### 6.3 Backend Modules

- Authentication Module
- Administrator Module
- Roles and Permissions Module
- Services Module
- Projects Module
- Blogs Module
- Enquiries Module
- Media Module
- Notifications Module
- Testimonials Module
- Website Settings Module
- Audit Logs Module
- Dashboard Module

Each module will maintain clearly defined responsibilities.

The backend will initially be deployed as a single application.

---

## 7. Website Sitemap

### 7.1 Public Website

- Home
- About Us
- Services
  - Web Development
  - App Development
  - Digital Marketing and SEO
  - Content Writing
  - Cyber Security
  - IT Solutions
- Our Work
  - Project Listing
  - Project Details
- Insights / Blog
  - Blog Listing
  - Article Details
- Contact Us
- Get a Quote
- Privacy Policy
- Terms and Conditions
- Cookie Policy
- Disclaimer
- 404 Error Page

### 7.2 Admin Panel

- Admin Login
- Forgot Password
- Reset Password
- Dashboard
- Manage Services
- Manage Projects
- Manage Blogs
- Manage Categories and Tags
- Manage Enquiries
- Manage Testimonials
- Media Library
- User Management
- Roles and Permissions
- Website Settings
- Activity Logs
- Logout

---

## 8. User Roles

### 8.1 Website Visitor

- View public website pages.
- Browse services.
- View projects.
- Read published articles.
- Submit customer enquiries.
- Contact the company through WhatsApp.

### 8.2 Super Admin

- Full administrative access.
- Manage administrator accounts.
- Manage roles and permissions.
- Manage website content.
- Manage website settings.
- View administrative activity logs.

### 8.3 Admin

- Manage authorized website content.
- Manage services, projects and blogs.
- Manage customer enquiries.
- Manage media and testimonials.
- Access permitted dashboard functionality.

### 8.4 Editor

- Create and edit authorized content.
- Manage drafts.
- Upload permitted media.
- Publish content only when granted permission.

Detailed permissions will be finalized in SECURITY.md.

---

## 9. Functional Requirements

### FR-01: Homepage

The homepage shall include:

- Responsive navigation header.
- Hero section.
- Company introduction.
- Six major service categories.
- Why Choose Us section.
- Working process.
- Featured projects.
- Technologies section.
- Approved client testimonials.
- Frequently asked questions.
- Contact call-to-action.
- Corporate footer.

Proposed hero heading:

"Empowering Businesses Through Technology and Digital Innovation."

### FR-02: About Us

The system shall display:

- Company overview.
- Company vision and mission.
- Core values.
- Business capabilities.
- Company information.
- Contact call-to-action.

### FR-03: Service Management

The system shall:

- Display all six major service categories.
- Provide dedicated service detail pages.
- Allow authorized administrators to manage services.
- Support service descriptions and relevant images.
- Support SEO metadata and URL slugs.
- Display service-specific enquiry calls-to-action.

Content Writing must have a dedicated service page
and homepage service card.

### FR-04: Project and Portfolio Management

The system shall:

- Display approved company projects.
- Support project categories.
- Provide individual project detail pages.
- Display project descriptions and technologies.
- Support project images and case studies.
- Allow authorized administrators to manage projects.

### FR-05: Blog and Article Management

The system shall:

- Display published articles.
- Support individual article pages.
- Support categories and tags.
- Provide article search.
- Support author information.
- Support featured images.
- Support draft and preview functionality.
- Support scheduled publishing.
- Support article SEO metadata.
- Allow authorized administrators to manage articles.

### FR-06: Customer Enquiry Management

The system shall provide enquiry forms containing:

- Full name.
- Email address.
- Mobile number.
- Required service.
- Subject.
- Message.
- Privacy consent.
- Company name (optional).
- Budget (optional).

The system shall:

- Validate submitted information.
- Store enquiries in the database.
- Send configured email notifications.
- Display submission confirmation.
- Allow administrators to search and filter enquiries.
- Allow administrators to update enquiry status.
- Support internal enquiry notes.

Enquiry statuses:

- New
- Contacted
- In Progress
- Closed

### FR-07: Administrator Authentication

The system shall:

- Provide secure administrator login.
- Validate administrator credentials.
- Securely hash passwords.
- Create secure authenticated sessions.
- Support password reset.
- Support logout.
- Protect administrative routes.
- Prevent unauthorized access.
- Enforce role-based permissions.

### FR-08: Admin Dashboard

The dashboard shall provide:

- Enquiry statistics.
- Service statistics.
- Project statistics.
- Blog statistics.
- Recent enquiries.
- Relevant administrative activity.
- Navigation to authorized management modules.

### FR-09: Media Management

The system shall:

- Support authorized file uploads.
- Validate file types and sizes.
- Store media metadata.
- Support media previews.
- Support media selection and reuse.
- Allow authorized media deletion.
- Prevent unsafe file uploads.

### FR-10: Testimonial Management

The system shall:

- Allow authorized testimonial management.
- Display approved client testimonials.
- Support relevant client information.
- Prevent publication of fabricated testimonials.

### FR-11: Website Settings

The system shall support management of:

- Company contact information.
- Social media links.
- Relevant website configuration.
- SEO settings.
- Approved branding assets.

### FR-12: Email Notifications

The system shall:

- Send notifications for customer enquiries.
- Support administrator password reset emails.
- Handle email delivery failures safely.
- Protect email service credentials.

### FR-13: Audit Logging

The system shall record relevant administrative activities:

- Authentication events.
- Content creation.
- Content modification.
- Content deletion.
- Permission changes.
- Website settings changes.

Audit logs must not expose passwords or session secrets.

### FR-14: WhatsApp Integration

The system shall provide WhatsApp enquiry links using
the approved company contact number.

---

## 10. Database Requirements

### 10.1 Database Technology

PostgreSQL shall be used as the primary relational database.

Prisma ORM shall manage:

- Database models.
- Relationships.
- Queries.
- Migrations.
- Data access.

### 10.2 Proposed Database Entities

- admins
- roles
- permissions
- services
- projects
- project_categories
- blog_posts
- blog_categories
- blog_tags
- blog_post_tags
- enquiries
- testimonials
- media
- website_settings
- activity_logs
- password_reset_tokens

### 10.3 Database Standards

- Primary and foreign keys.
- Appropriate normalization.
- Unique constraints.
- Required field constraints.
- Database indexes.
- Transaction management.
- Data integrity.
- Secure database credentials.
- Automated production backups.

Additional supporting entities may be introduced during
database design.

Detailed schemas will be defined in DATABASE.md.

---

## 11. API Requirements

### 11.1 API Architecture

REST API

### 11.2 API Version

/api/v1

### 11.3 Public API Groups

- Services
- Projects
- Blogs
- Testimonials
- Enquiries
- Public website settings

### 11.4 Authentication API Groups

- Login
- Logout
- Forgot password
- Reset password
- Administrator profile

### 11.5 Protected Admin API Groups

- Administrators
- Roles and permissions
- Services
- Projects
- Blogs
- Categories and tags
- Enquiries
- Media
- Testimonials
- Website settings
- Activity logs
- Dashboard

### 11.6 API Standards

- JSON request and response formats.
- Appropriate HTTP status codes.
- Request validation.
- Centralized exception handling.
- Authentication and authorization.
- Pagination where required.
- Search and filtering where required.
- Swagger / OpenAPI documentation.

Detailed endpoint contracts will be defined in API.md.

---

## 12. Brand Identity and UI/UX

### 12.1 Design Direction

- Premium enterprise corporate design.
- Clean and modern interface.
- Original PRASA brand identity.
- Professional technology-focused appearance.
- Consistent layouts.
- Accessible navigation.
- Subtle animations.

### 12.2 Colour Palette

| Purpose | Colour | Hex |
|---|---|---|
| Primary | Corporate Blue | #0750A5 |
| Accent | Orange | #F58220 |
| Dark | Navy Blue | #062B59 |
| Background | White | #FFFFFF |
| Secondary Background | Light Blue | #EFF6FF |
| Neutral Background | Light Grey | #F5F7FA |
| Main Text | Dark Grey | #263445 |

### 12.3 Typography

- Headings: Poppins
- Body: Inter
- Buttons: Poppins Medium
- Navigation: Inter or Poppins Medium

### 12.4 Logo

The approved official PRASA logo shall be used.

Current status: Official logo not yet available.

A temporary text-based logo will be used during development
until the company approves the official logo.

### 12.5 Responsive Design

The website shall support:

- Mobile devices.
- Tablets.
- Laptops.
- Desktop computers.

The application shall use responsive layouts, readable
typography and accessible navigation.

---

## 13. SEO Requirements

- Page-specific titles and meta descriptions.
- SEO-friendly URL slugs.
- Semantic HTML.
- XML sitemap.
- Robots.txt.
- Canonical URLs.
- Open Graph metadata.
- Structured data.
- Image alternative text.
- Appropriate heading hierarchy.
- Internal linking.
- Redirect management.
- Google Search Console integration.
- Google Analytics integration with appropriate consent.
- Sitemap updates when relevant content is published.

---

## 14. Security Requirements

- HTTPS in production.
- Secure password hashing.
- Secure session management.
- HTTP-only authentication cookies.
- Role-based access control.
- Backend authorization checks.
- Input validation and sanitization.
- SQL injection prevention.
- Cross-site scripting protection.
- CSRF protection where applicable.
- Rate limiting.
- Secure HTTP headers.
- File upload validation.
- Brute-force login protection.
- Environment variable protection.
- Secure error handling.
- Database backups.
- Dependency security updates.
- Administrative activity logging.

Sensitive credentials must never be committed to GitHub.

Detailed security requirements will be defined in SECURITY.md.

---

## 15. Non-Functional Requirements

### NFR-01: Performance

- Fast page loading.
- Optimized images.
- Lazy loading where appropriate.
- Efficient database queries.
- Code splitting.
- Browser caching.
- Optimized API responses.
- Strong Core Web Vitals.

### NFR-02: Scalability

The application shall support future traffic growth and
additional business modules.

### NFR-03: Maintainability

The codebase shall follow modular design, reusable
components and consistent coding standards.

### NFR-04: Reliability

The application shall provide reliable database operations,
appropriate error handling and backup mechanisms.

### NFR-05: Accessibility

The website shall support semantic HTML, keyboard navigation,
accessible forms and appropriate colour contrast.

### NFR-06: Compatibility

The website shall support modern browsers and responsive
layouts across supported devices.

### NFR-07: Security

The application shall protect administrative accounts,
customer enquiries and sensitive configuration.

---

## 16. Testing Requirements

The project shall undergo:

- Unit testing.
- Integration testing.
- Functional testing.
- API testing.
- Database testing.
- Responsive testing.
- Security testing.
- Performance testing.
- Accessibility testing.
- End-to-end testing.
- User acceptance testing.

Detailed test cases will be defined in TESTING.md.

---

## 17. Deployment Requirements

### 17.1 Development Environment

- Local Next.js application.
- Local NestJS application.
- PostgreSQL database.
- Environment variables.
- Docker-based development infrastructure.

### 17.2 Production Environment

- Node.js-compatible hosting.
- Production PostgreSQL database.
- Custom domain.
- HTTPS / SSL certificate.
- DNS configuration.
- Secure environment variables.
- Production media storage.
- Email service configuration.
- Automated database backups.
- Error monitoring.
- Production logging.

Proposed domain: prasatechnology.com

Domain availability must be verified before purchase.

Detailed deployment instructions will be defined in
DEPLOYMENT.md.

---

## 18. Development Methodology

The project will follow an iterative, milestone-based approach.

1. Requirement analysis.
2. System design.
3. UI/UX design.
4. Project setup.
5. Frontend development.
6. Backend development.
7. Database development.
8. CMS and admin dashboard development.
9. Integration and testing.
10. Production deployment.
11. Maintenance.

The detailed development timeline will be maintained
in ROADMAP.md.

---

## 19. Project Deliverables

- Complete responsive corporate website.
- Next.js frontend source code.
- NestJS backend source code.
- REST API implementation.
- PostgreSQL database schema.
- Prisma models and migrations.
- Custom CMS and admin dashboard.
- Authentication and authorization system.
- Customer enquiry management.
- Portfolio management.
- Blog management.
- Media management.
- SEO configuration.
- Security implementation.
- GitHub repository.
- Technical documentation.
- Testing report.
- Production deployment.

---

## 20. Acceptance Criteria

The project shall be considered ready for final acceptance when:

- All approved website pages are implemented.
- Approved corporate branding is applied.
- All six service categories are available.
- Content Writing has a dedicated service page.
- Website navigation works correctly.
- Responsive layouts work across supported devices.
- Approved projects are displayed correctly.
- Blog publishing works correctly.
- Customer enquiries are validated and stored.
- Email notifications work.
- WhatsApp enquiry links work.
- Administrator authentication is secure.
- Role-based permissions are enforced.
- Authorized administrators can manage content.
- Media uploads are validated.
- REST APIs function correctly.
- Database operations are reliable.
- SEO fundamentals are implemented.
- Security testing is completed.
- Production HTTPS is enabled.
- Required documentation is delivered.
- User acceptance testing is completed.
- The application is successfully deployed.

---

## 21. Maintenance and Support

- Security updates.
- Dependency updates.
- Database backups.
- Error monitoring.
- Bug fixes.
- Performance optimization.
- Content updates.
- Security reviews.
- Recovery testing.
- Periodic access reviews.

---

## 22. Future Enhancements

- Customer registration and login.
- Customer dashboard.
- CRM integration.
- Online payments.
- Online service booking.
- Advanced project tracking.
- Live chat.
- Newsletter management.
- Multilingual website.
- Customer support ticketing.
- Mobile application integration.
- Advanced analytics.
- Automated marketing workflows.

These features require separate approval.

---

## 23. Pending Decisions and Approvals

- Official company logo.
- Approved company contact information.
- Approved company content and portfolio.
- Final role and permission matrix.
- Production hosting provider.
- Domain availability and registration.
- Production email provider.
- Data retention and backup policies.
- Final stakeholder approval of requirements.

---

## 24. Technical Decisions

The following implementation decisions have been selected
during project planning:

- Modular Monolithic Architecture.
- Next.js frontend.
- NestJS backend.
- PostgreSQL database.
- Prisma ORM.
- Custom-built CMS.
- Docker-based development environment.
- Secure cookie-based authentication.
- GitHub-based version control.
- Feature-based Git branching.

Microservices, RabbitMQ and Kubernetes are not required
for the initial release.

---

## 25. Document References

- Original PRASA Software Requirements Specification v2.0.
- ARCHITECTURE.md
- DATABASE.md
- API.md
- SITEMAP.md
- SECURITY.md
- TESTING.md
- DEPLOYMENT.md
- ROADMAP.md
- CONTRIBUTING.md

---

End of Document
