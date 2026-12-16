
# Website Sitemap and Navigation Design

## PRASA Technology Private Limited

| Attribute | Details |
|---|---|
| Document | Website Sitemap |
| Version | 1.0 |
| Architecture | Modular Monolith |
| Frontend | Next.js App Router |
| Status | Proposed for Approval |
| Reference | SRS v2.0, Sections 9, 10, 13 and 18 |

---

## 1. Purpose

This document defines the website hierarchy, navigation,
URL structure, access restrictions and user journeys for
the PRASA Technology corporate website.

The application consists of two major interfaces:

1. Public Corporate Website
2. Protected Administration Portal

Both interfaces will be implemented using Next.js.

---

## 2. Public Website Sitemap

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
  - Project Details
- Insights / Blog
  - Article Details
- Contact Us
- Get a Quote
- Privacy Policy
- Terms and Conditions
- Cookie Policy
- Disclaimer
- 404 Error Page

---

## 3. Public URL Structure

| Page | URL | Access |
|---|---|---|
| Home | / | Public |
| About Us | /about | Public |
| Services | /services | Public |
| Web Development | /services/web-development | Public |
| App Development | /services/app-development | Public |
| Digital Marketing and SEO | /services/digital-marketing-seo | Public |
| Content Writing | /services/content-writing | Public |
| Cyber Security | /services/cyber-security | Public |
| IT Solutions | /services/it-solutions | Public |
| Our Work | /projects | Public |
| Project Details | /projects/[slug] | Public |
| Insights / Blog | /blog | Public |
| Article Details | /blog/[slug] | Public |
| Contact Us | /contact | Public |
| Get a Quote | /get-a-quote | Public |
| Privacy Policy | /privacy-policy | Public |
| Terms and Conditions | /terms-and-conditions | Public |
| Cookie Policy | /cookie-policy | Public |
| Disclaimer | /disclaimer | Public |
| XML Sitemap | /sitemap.xml | Public |
| Robots | /robots.txt | Public |

Unknown or unavailable public pages will return
a custom 404 page with the appropriate HTTP status.

---

## 4. Main Navigation

### 4.1 Desktop Navigation

The main navigation header shall contain:

- PRASA company logo
- Home
- About Us
- Services dropdown
- Our Work
- Insights / Blog
- Contact Us
- Get a Quote button

The logo shall link to the homepage.

A sticky header may be implemented where appropriate.

### 4.2 Services Dropdown

The dropdown shall contain:

1. Web Development
2. App Development
3. Digital Marketing and SEO
4. Content Writing
5. Cyber Security
6. IT Solutions

Each item shall navigate to its corresponding service page.

### 4.3 Mobile Navigation

The mobile navigation shall provide:

- Company logo.
- Hamburger menu.
- Expandable services menu.
- Main navigation links.
- Get a Quote button.
- Accessible open and close controls.

The menu shall close after successful navigation.

### 4.4 Footer Navigation

The footer shall contain:

#### Company Information

- Company logo.
- Short company introduction.
- Approved contact information.
- Approved social media links.

#### Quick Links

- Home
- About Us
- Services
- Our Work
- Insights
- Contact Us

#### Services

- Web Development
- App Development
- Digital Marketing and SEO
- Content Writing
- Cyber Security
- IT Solutions

#### Legal Links

- Privacy Policy
- Terms and Conditions
- Cookie Policy
- Disclaimer

#### Additional Information

- Copyright notice.
- Approved business contact details.

---

## 5. Public Page Structure

### 5.1 Homepage

Route: /

Sections:

1. Header
2. Hero Section
3. Company Introduction
4. Our Services
5. Why Choose PRASA
6. Our Working Process
7. Featured Projects
8. Technologies We Use
9. Client Testimonials
10. Frequently Asked Questions
11. Contact CTA
12. Footer

Primary CTA: Get a Quote

Secondary CTA: Explore Services

### 5.2 About Us

Route: /about

Sections:

- Company introduction.
- Company background.
- Vision and mission.
- Core values.
- Business capabilities.
- Team introduction, when available.
- Why Choose Us.
- Contact CTA.

### 5.3 Services Overview

Route: /services

Sections:

- Services introduction.
- Six service category cards.
- Business capabilities.
- Working process.
- Contact CTA.

### 5.4 Individual Service Pages

Route: /services/[slug]

Each service page shall contain:

- Service title.
- Service introduction.
- Detailed description.
- Features and benefits.
- Delivery process.
- Relevant technologies or tools.
- Frequently asked questions.
- Related services.
- Enquiry CTA.

All six service categories shall have dedicated URLs.

Content Writing must be treated as an independent
service category.

### 5.5 Our Work

Route: /projects

Sections:

- Portfolio introduction.
- Project categories.
- Project listing.
- Project images and descriptions.
- Project detail links.

Only approved and published projects shall be visible.

### 5.6 Project Details

Route: /projects/[slug]

Proposed page structure:

- Project title.
- Project overview.
- Project images.
- Business requirements.
- Implemented solution.
- Technology stack.
- Project results, where verified.
- Live project URL, where available.
- Related projects.
- Contact CTA.

### 5.7 Insights / Blog

Route: /blog

Sections:

- Blog introduction.
- Article search.
- Category filtering.
- Tag filtering.
- Published article listing.
- Pagination.

Proposed query parameters:

- search
- category
- tag
- page

Example:

/blog?category=web-development&page=1

### 5.8 Article Details

Route: /blog/[slug]

Sections:

- Article title.
- Featured image.
- Author information.
- Publication date.
- Article content.
- Categories and tags.
- Related articles.

Only published articles shall be publicly accessible.

Draft and scheduled articles shall remain unavailable
until their approved publication time.

### 5.9 Contact Us

Route: /contact

Sections:

- Contact introduction.
- Approved company contact details.
- Customer enquiry form.
- WhatsApp contact option.
- Additional company contact information.

### 5.10 Get a Quote

Route: /get-a-quote

The proposed quotation page shall contain a customer
enquiry form focused on business requirements.

Form fields:

- Full name.
- Email address.
- Mobile number.
- Required service.
- Subject.
- Message.
- Privacy consent.
- Company name (optional).
- Budget (optional).

The contact and quotation pages shall reuse the same
enquiry validation and submission logic.

### 5.11 Legal Pages

- /privacy-policy
- /terms-and-conditions
- /cookie-policy
- /disclaimer

Legal content must receive company approval before
production deployment.

### 5.12 Custom 404 Page

The page shall contain:

- Page not found message.
- Return to Home button.
- Relevant navigation links.

Unknown URLs must return HTTP status 404.

---

## 6. Admin Portal Sitemap

- Authentication
  - Login
  - Forgot Password
  - Reset Password
- Dashboard
- Service Management
  - Service Listing
  - Create Service
  - Edit Service
- Project Management
  - Project Listing
  - Create Project
  - Edit Project
  - Project Categories
- Blog Management
  - Article Listing
  - Create Article
  - Edit Article
  - Article Preview
  - Blog Categories
  - Blog Tags
- Enquiry Management
  - Enquiry Listing
  - Enquiry Details
- Testimonial Management
- Media Library
- User Management
- Roles and Permissions
- Website Settings
- Activity Logs
- Logout

---

## 7. Admin Authentication Routes

| Page | URL |
|---|---|
| Admin Login | /admin/login |
| Forgot Password | /admin/forgot-password |
| Reset Password | /admin/reset-password |

These pages shall be accessible without an active
administrator session.

Sensitive authentication operations must be protected
through validation and rate limiting.

---

## 8. Protected Admin Routes

### 8.1 Dashboard

| Page | URL |
|---|---|
| Dashboard | /admin/dashboard |

### 8.2 Service Management

| Page | URL |
|---|---|
| Services | /admin/services |
| Create Service | /admin/services/new |
| Edit Service | /admin/services/[id]/edit |

### 8.3 Project Management

| Page | URL |
|---|---|
| Projects | /admin/projects |
| Create Project | /admin/projects/new |
| Edit Project | /admin/projects/[id]/edit |
| Categories | /admin/projects/categories |

### 8.4 Blog Management

| Page | URL |
|---|---|
| Articles | /admin/blogs |
| Create Article | /admin/blogs/new |
| Edit Article | /admin/blogs/[id]/edit |
| Article Preview | /admin/blogs/[id]/preview |
| Categories | /admin/blogs/categories |
| Tags | /admin/blogs/tags |

### 8.5 Enquiry Management

| Page | URL |
|---|---|
| Enquiries | /admin/enquiries |
| Enquiry Details | /admin/enquiries/[id] |

### 8.6 Testimonial Management

| Page | URL |
|---|---|
| Testimonials | /admin/testimonials |
| Create Testimonial | /admin/testimonials/new |
| Edit Testimonial | /admin/testimonials/[id]/edit |

### 8.7 Media Management

| Page | URL |
|---|---|
| Media Library | /admin/media |

### 8.8 User Management

| Page | URL |
|---|---|
| Administrators | /admin/users |
| Create Administrator | /admin/users/new |
| Edit Administrator | /admin/users/[id]/edit |
| Roles and Permissions | /admin/roles |

### 8.9 System Management

| Page | URL |
|---|---|
| Website Settings | /admin/settings |
| Activity Logs | /admin/activity-logs |

Logout shall be implemented as a secure authentication
action rather than a public GET page.

---

## 9. Admin Navigation Structure

### 9.1 Sidebar

- Dashboard

Content Management:

- Services
- Projects
- Blogs
- Categories and Tags
- Testimonials
- Media Library

Lead Management:

- Enquiries

Administration:

- Users
- Roles and Permissions
- Website Settings
- Activity Logs

### 9.2 Top Navigation

- Sidebar toggle.
- Administrator profile information.
- Logout action.

### 9.3 Responsive Behaviour

The admin dashboard shall support desktop, tablet
and mobile screen sizes.

On smaller screens, the sidebar shall be collapsible.

Tables and forms shall remain usable across
supported screen sizes.

---

## 10. Route Access Control

### 10.1 Public Routes

Public website routes shall not require authentication.

Customer account registration and customer login
are excluded from the initial release.

### 10.2 Authentication Routes

Authentication routes shall support:

- Login.
- Forgot password.
- Reset password.

Authenticated administrators visiting the login page
may be redirected to the dashboard.

### 10.3 Protected Routes

All administrative management routes shall require
a valid administrator session.

### 10.4 Permission-Based Routes

Administrative routes shall enforce role-based
permissions.

Supported roles:

- Super Admin
- Admin
- Editor

Navigation items shall be displayed according to
the authenticated administrator's permissions.

The backend shall independently enforce authorization
for every protected API operation.

Hiding a navigation item is not a security mechanism.

The detailed permission matrix will be defined
in SECURITY.md.

---

## 11. User Journeys

### 11.1 Service Enquiry

Home
-> Services
-> Individual Service
-> Get a Quote
-> Submit Enquiry
-> Confirmation

### 11.2 Portfolio Enquiry

Home
-> Our Work
-> Project Details
-> Contact Us
-> Submit Enquiry
-> Confirmation

### 11.3 Blog Visitor

Home
-> Insights
-> Search or Filter Articles
-> Article Details
-> Related Article or Contact CTA

### 11.4 Direct Contact

Home
-> Contact Us
-> Submit Enquiry
-> Confirmation

### 11.5 WhatsApp Enquiry

Public Page
-> WhatsApp CTA
-> Approved Company WhatsApp Number

### 11.6 Administrator Login

Admin Login
-> Credential Validation
-> Session Creation
-> Admin Dashboard

Invalid credentials shall display a safe error message.

### 11.7 Blog Publishing

Admin Dashboard
-> Blog Management
-> Create Article
-> Save Draft
-> Preview
-> Publish or Schedule
-> Public Article Page
-> Sitemap Update

Publishing shall require appropriate permissions.

### 11.8 Enquiry Management

Admin Dashboard
-> Enquiries
-> Enquiry Details
-> Update Status
-> Add Internal Notes

Supported statuses:

- New
- Contacted
- In Progress
- Closed

### 11.9 Password Recovery

Admin Login
-> Forgot Password
-> Submit Email
-> Receive Reset Link
-> Reset Password
-> Admin Login

---

## 12. Next.js App Router Structure

Proposed frontend route structure:

frontend/src/app/
|
|-- layout.tsx
|-- globals.css
|-- not-found.tsx
|-- sitemap.ts
|-- robots.ts
|
|-- (public)/
|   |-- layout.tsx
|   |-- page.tsx
|   |-- about/
|   |   |-- page.tsx
|   |-- services/
|   |   |-- page.tsx
|   |   |-- [slug]/
|   |       |-- page.tsx
|   |-- projects/
|   |   |-- page.tsx
|   |   |-- [slug]/
|   |       |-- page.tsx
|   |-- blog/
|   |   |-- page.tsx
|   |   |-- [slug]/
|   |       |-- page.tsx
|   |-- contact/
|   |   |-- page.tsx
|   |-- get-a-quote/
|   |   |-- page.tsx
|   |-- privacy-policy/
|   |   |-- page.tsx
|   |-- terms-and-conditions/
|   |   |-- page.tsx
|   |-- cookie-policy/
|   |   |-- page.tsx
|   |-- disclaimer/
|       |-- page.tsx
|
|-- admin/
    |-- layout.tsx
    |-- page.tsx
    |
    |-- (auth)/
    |   |-- layout.tsx
    |   |-- login/
    |   |-- forgot-password/
    |   |-- reset-password/
    |
    |-- (protected)/
        |-- layout.tsx
        |-- dashboard/
        |-- services/
        |-- projects/
        |-- blogs/
        |-- enquiries/
        |-- testimonials/
        |-- media/
        |-- users/
        |-- roles/
        |-- settings/
        |-- activity-logs/

Each page directory will contain its required page.tsx
and supporting route files.

Route groups enclosed in parentheses do not appear
in the public URL.

The admin root page shall redirect users according
to their authentication status.

---

## 13. URL Naming Standards

- Use lowercase URLs.
- Use hyphens between words.
- Avoid spaces and unnecessary special characters.
- Use descriptive URL slugs.
- Maintain consistent URL naming.
- Use unique slugs within each content type.
- Use internal identifiers for administrative editing.
- Preserve redirects when published URLs change.
- Avoid exposing sensitive information in URLs.

Examples:

Correct:

/services/web-development
/projects/ecommerce-platform
/blog/benefits-of-cloud-computing

Incorrect:

/Services/WebDevelopment
/blog/Article_Title
/project details

---

## 14. Breadcrumb Navigation

Breadcrumbs shall be implemented where appropriate.

Examples:

Home > Services > Web Development

Home > Our Work > Project Name

Home > Insights > Article Title

Admin Dashboard > Blogs > Edit Article

Public breadcrumbs should support relevant
structured data for SEO.

---

## 15. SEO Sitemap Requirements

The XML sitemap shall include:

- Homepage.
- About Us page.
- Services overview.
- Published service pages.
- Portfolio listing.
- Published project pages.
- Blog listing.
- Published article pages.
- Contact page.
- Get a Quote page.
- Approved indexable legal pages.

The XML sitemap shall exclude:

- Admin routes.
- Authentication routes.
- Draft articles.
- Unpublished projects.
- Hidden services.
- Private preview pages.
- Error pages.
- Non-canonical filter URLs.

The sitemap shall update when relevant content
is published, unpublished or deleted.

---

## 16. Robots and Indexing

The robots.txt configuration shall:

- Permit crawling of public content.
- Reference the XML sitemap.
- Exclude administrative areas from crawling
  where appropriate.

Administrative and private preview pages shall use
appropriate noindex directives.

Robots.txt must not be treated as an authentication
or authorization mechanism.

---

## 17. Navigation Accessibility

Navigation components shall support:

- Keyboard navigation.
- Visible focus indicators.
- Accessible menu controls.
- Semantic navigation elements.
- Descriptive link text.
- Appropriate ARIA attributes.
- Accessible dropdown behaviour.
- Mobile-friendly touch targets.
- Current-page indication.

---

## 18. Navigation Error Handling

The application shall handle:

- Invalid URLs.
- Missing service records.
- Missing project records.
- Missing article records.
- Expired administrator sessions.
- Unauthorized administrative access.
- Failed page loading.

Missing public content shall return an appropriate
404 response.

Unauthenticated admin users shall be redirected
to the login page.

Authenticated users without the required permissions
shall receive an appropriate access-denied response.

---

## 19. Implementation Decisions

The following decisions are proposed for implementation:

- Next.js App Router.
- Separate public and admin layouts.
- Route groups for layout organization.
- Dynamic service, project and blog routes.
- Dedicated Get a Quote page.
- Shared contact and quotation form logic.
- Protected admin route groups.
- Permission-based administrative navigation.
- Dynamic XML sitemap generation.
- Reusable breadcrumb components.

---

## 20. Pending Approvals

- Final company logo.
- Approved company contact information.
- Approved social media URLs.
- Final website content.
- Legal page content.
- Final administrator permission matrix.
- Stakeholder approval of sitemap and navigation.

---

End of Document
