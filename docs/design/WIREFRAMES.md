
# PRASA Technology - Website Wireframes

## Document Information

| Attribute | Details |
|---|---|
| Document | UI/UX Wireframes |
| Version | 1.0 |
| Design Approach | Mobile First |
| Design Tool | Figma |
| Status | Proposed for Approval |

---

## 1. Purpose

This document defines the page layouts,
visual hierarchy, navigation structure
and interaction flows for the public
website and custom admin dashboard.

## 2. Reference Screen Sizes

| Device | Width |
|---|---|
| Desktop | 1440px |
| Laptop | 1280px |
| Tablet | 768px |
| Mobile | 390px |
| Small Mobile | 320px |

Layouts shall remain flexible between
these reference screen sizes.

## 3. Global Public Website Layout

    +--------------------------------------+
    | Optional Contact Information Bar     |
    +--------------------------------------+
    | Logo | Navigation | Get a Quote      |
    +--------------------------------------+
    |                                      |
    | Main Page Content                    |
    |                                      |
    +--------------------------------------+
    | Contact Call to Action               |
    +--------------------------------------+
    | Company | Links | Services | Contact |
    +--------------------------------------+
    | Copyright | Legal Links              |
    +--------------------------------------+

The header and footer shall be reusable.

The contact information bar is optional
and requires approved contact details.

## 4. Desktop Homepage

### Section 1 - Header

- Company logo.
- Home.
- About Us.
- Services dropdown.
- Our Work.
- Insights / Blog.
- Contact Us.
- Get a Quote button.

Proposed header height: 80px.

Use sticky navigation where appropriate.

### Section 2 - Hero

    +--------------------------------------+
    | Headline             |               |
    | Supporting Text      | Technology    |
    |                      | Visual        |
    | Get a Quote          |               |
    | Explore Services     |               |
    +--------------------------------------+

Suggested headline:

Empowering Businesses Through Technology
and Digital Innovation.

Supporting description:

PRASA Technology delivers modern digital
solutions through web development, app
development, digital marketing, content
writing, cybersecurity and IT services.

Primary CTA: /get-a-quote

Secondary CTA: /services

### Section 3 - Company Introduction

    +--------------------------------------+
    | Company Image | About PRASA          |
    |               | Company Introduction |
    |               | Learn More           |
    +--------------------------------------+

CTA: /about

### Section 4 - Our Services

    +--------------------------------------+
    |           Our Services               |
    |       Supporting Description         |
    +--------------------------------------+
    | Web Dev | App Dev | Digital Marketing|
    +--------------------------------------+
    | Content | Cyber   | IT Solutions     |
    | Writing | Security|                  |
    +--------------------------------------+

Each service card includes:

- Icon.
- Service title.
- Short description.
- Learn More link.

Content Writing shall have its own card.

### Section 5 - Why Choose PRASA

Display approved company strengths:

- Customer-focused approach.
- Modern technologies.
- Quality-driven development.
- Professional communication.
- Reliable support.

Do not display unverified statistics.

### Section 6 - Working Process

    Analyse -> Plan -> Design and Develop
       -> Test -> Deploy -> Support

Display six process steps with icons
and short descriptions.

On mobile, use a vertical sequence.

### Section 7 - Featured Projects

    +--------------------------------------+
    |          Featured Projects           |
    +--------------------------------------+
    | Project 1 | Project 2 | Project 3    |
    +--------------------------------------+
    |           View All Projects          |
    +--------------------------------------+

Project cards include:

- Project image.
- Title.
- Short description.
- Technology tags.
- Project details link.

Use approved projects only.

### Section 8 - Technologies

Display relevant approved technologies
using consistent icons and labels.

### Section 9 - Testimonials

Display genuine and authorized testimonials.

If none are available, omit the public
section until approved content exists.

### Section 10 - Frequently Asked Questions

    +--------------------------------------+
    | Frequently Asked Questions           |
    | Question 1                         + |
    | Question 2                         + |
    | Question 3                         + |
    +--------------------------------------+

Use accessible accordion components.

### Section 11 - Contact CTA

    +--------------------------------------+
    | Let's discuss your project.          |
    | Supporting description               |
    | Get a Quote                          |
    +--------------------------------------+

### Section 12 - Footer

Four-column desktop layout:

- Company information.
- Quick links.
- Services.
- Contact information.

Bottom row:

- Copyright.
- Privacy Policy.
- Terms and Conditions.
- Cookie Policy.
- Disclaimer.

## 5. Mobile Homepage

    +----------------------+
    | PRASA          Menu  |
    +----------------------+
    | Hero Heading         |
    | Supporting Text      |
    | Get a Quote          |
    | Explore Services     |
    | Hero Visual          |
    +----------------------+
    | Company Introduction |
    +----------------------+
    | Web Development      |
    | App Development      |
    | Digital Marketing    |
    | Content Writing      |
    | Cyber Security       |
    | IT Solutions         |
    +----------------------+
    | Why Choose PRASA     |
    +----------------------+
    | Working Process      |
    +----------------------+
    | Featured Projects    |
    +----------------------+
    | Technologies         |
    +----------------------+
    | Testimonials         |
    +----------------------+
    | FAQs                 |
    +----------------------+
    | Contact CTA          |
    +----------------------+
    | Footer               |
    +----------------------+

Mobile requirements:

- Single-column content layout.
- Accessible menu drawer.
- Expandable services navigation.
- Readable typography.
- Touch-friendly controls.
- No unintended horizontal scrolling.

## 6. About Us Page

Route: /about

Page structure:

1. Breadcrumbs and page heading.
2. Company introduction.
3. Company background.
4. Vision and mission.
5. Core values.
6. Business capabilities.
7. Approved team information, if available.
8. Why Choose PRASA.
9. Contact CTA.
10. Footer.

## 7. Services Overview Page

Route: /services

Page structure:

1. Breadcrumbs.
2. Services hero.
3. Introduction.
4. Six service cards.
5. Working process.
6. Contact CTA.
7. Footer.

Desktop: three-column service grid.

Tablet: two-column service grid.

Mobile: single-column service grid.

## 8. Individual Service Page

Route: /services/[slug]

    +--------------------------------------+
    | Breadcrumbs                          |
    | Service Title       | Service Image  |
    | Description         |                |
    | Get a Quote         |                |
    +--------------------------------------+
    | Service Overview                     |
    +--------------------------------------+
    | Features and Benefits                |
    +--------------------------------------+
    | Delivery Process                     |
    +--------------------------------------+
    | Technologies and Tools               |
    +--------------------------------------+
    | Frequently Asked Questions           |
    +--------------------------------------+
    | Related Services                     |
    +--------------------------------------+
    | Contact CTA                          |
    +--------------------------------------+

Use one reusable page template for:

- Web Development.
- App Development.
- Digital Marketing and SEO.
- Content Writing.
- Cyber Security.
- IT Solutions.

## 9. Portfolio Listing

Route: /projects

    +--------------------------------------+
    | Our Work                             |
    | Supporting Description               |
    +--------------------------------------+
    | Category Filters | Search            |
    +--------------------------------------+
    | Project 1 | Project 2 | Project 3    |
    | Project 4 | Project 5 | Project 6    |
    +--------------------------------------+
    | Pagination                           |
    +--------------------------------------+

Support loading, empty and error states.

## 10. Project Details

Route: /projects/[slug]

Page structure:

1. Breadcrumbs.
2. Project title.
3. Featured image.
4. Project overview.
5. Business challenge.
6. Proposed or implemented solution.
7. Technologies used.
8. Project image gallery.
9. Verified results, where available.
10. Live project link, where available.
11. Related projects.
12. Contact CTA.

Demonstration projects shall be clearly labeled.

## 11. Blog Listing

Route: /blog

    +--------------------------------------+
    | Insights and Articles                |
    +--------------------------------------+
    | Search Articles                      |
    +--------------------------------------+
    | Category and Tag Filters             |
    +--------------------------------------+
    | Article 1 | Article 2 | Article 3    |
    | Article 4 | Article 5 | Article 6    |
    +--------------------------------------+
    | Pagination                           |
    +--------------------------------------+

Article cards include:

- Featured image.
- Category.
- Title.
- Excerpt.
- Publication date.
- Read More link.

## 12. Blog Details

Route: /blog/[slug]

Page structure:

1. Breadcrumbs.
2. Article category.
3. Article title.
4. Author and publication date.
5. Featured image.
6. Article content.
7. Tags.
8. Related articles.
9. Contact CTA.

Use a readable article content width.

Draft articles shall not be publicly accessible.

## 13. Contact Page

Route: /contact

    +--------------------------------------+
    | Contact Us                           |
    | Supporting Description               |
    +--------------------------------------+
    | Contact Details | Enquiry Form       |
    | Email           | Full Name          |
    | Phone           | Email              |
    | Address         | Phone              |
    | WhatsApp        | Company            |
    |                 | Service            |
    |                 | Subject            |
    |                 | Message            |
    |                 | Privacy Consent    |
    |                 | Submit             |
    +--------------------------------------+

Only approved contact information
shall be displayed.

A map may be included after the official
business address is confirmed.

## 14. Get a Quote Page

Route: /get-a-quote

Form fields:

- Full name.
- Email address.
- Phone number.
- Company name (optional).
- Required service.
- Subject.
- Budget (optional).
- Project requirements.
- Privacy consent.

Reuse the shared enquiry submission logic.

Display:

- Field validation.
- Loading indicator.
- Success confirmation.
- Submission failure feedback.

Do not request unnecessary personal data.

## 15. Legal Pages

Routes:

- /privacy-policy
- /terms-and-conditions
- /cookie-policy
- /disclaimer

Layout:

- Breadcrumbs.
- Page title.
- Last updated date.
- Approved legal content.
- Footer.

## 16. Error Page

Route: Unknown or unavailable content.

    +--------------------------------------+
    |                 404                  |
    |           Page Not Found             |
    | The requested page is unavailable.   |
    | Return Home | Explore Services       |
    +--------------------------------------+

Return the appropriate HTTP status.

## 17. Admin Login

Route: /admin/login

    +--------------------------------------+
    |                                      |
    |          PRASA Technology            |
    |          Administrator Login         |
    |                                      |
    |          Email Address               |
    |          Password                    |
    |          Forgot Password?            |
    |          Sign In                     |
    |                                      |
    +--------------------------------------+

Requirements:

- Accessible form labels.
- Password visibility control.
- Loading state.
- Generic authentication errors.
- Keyboard accessibility.

## 18. Admin Password Recovery

Routes:

- /admin/forgot-password
- /admin/reset-password

Forgot password:

- Email address.
- Submit button.
- Generic confirmation.
- Back to Login.

Reset password:

- New password.
- Confirm password.
- Password requirements.
- Reset button.
- Success or invalid token feedback.

## 19. Admin Dashboard Layout

    +--------------------------------------+
    | Sidebar | Topbar        | Profile    |
    |         +----------------------------+
    |         | Dashboard                  |
    |         |                            |
    |         | KPI Cards                  |
    |         |                            |
    |         | Enquiry Summary            |
    |         | Recent Activities          |
    |         | Recent Enquiries           |
    +--------------------------------------+

### Sidebar Navigation

- Dashboard.
- Services.
- Projects.
- Blogs.
- Enquiries.
- Testimonials.
- Media Library.
- Users.
- Roles.
- Website Settings.
- Activity Logs.

Navigation shall reflect user permissions.

## 20. Dashboard Overview

Proposed statistic cards:

- Total enquiries.
- New enquiries.
- In-progress enquiries.
- Published services.
- Published projects.
- Published blogs.
- Draft blogs.

Additional sections:

- Enquiry status summary.
- Recent enquiries.
- Recent activity.
- Quick administrative actions.

Only authorized data shall be displayed.

## 21. Content Management Listing

Applicable to services, projects and blogs.

    +--------------------------------------+
    | Page Title              Add New      |
    +--------------------------------------+
    | Search | Status Filter | Category    |
    +--------------------------------------+
    | Title | Status | Updated | Actions   |
    | Item  | Draft  | Date    | Edit      |
    | Item  | Public | Date    | Edit      |
    +--------------------------------------+
    | Pagination                           |
    +--------------------------------------+

Actions depend on permissions.

## 22. Content Editor

    +--------------------------------------+
    | Edit Content             Save Draft  |
    +--------------------------------------+
    | Title              | Publish Panel   |
    | Slug               | Status          |
    | Short Description  | Visibility      |
    | Rich Text Editor   | Featured Image  |
    |                    | Category        |
    |                    | Tags            |
    +--------------------------------------+
    | SEO Title                            |
    | Meta Description                     |
    +--------------------------------------+
    | Cancel | Preview | Save | Publish    |
    +--------------------------------------+

Support scheduled publication for blogs.

On mobile, stack the editor and publishing
controls vertically.

## 23. Enquiry Management

Listing route: /admin/enquiries

Display:

- Customer name.
- Email.
- Requested service.
- Submission date.
- Status.
- View action.

Filters:

- Search.
- Status.
- Service.
- Date range.

Enquiry details include:

- Customer contact information.
- Enquiry subject and message.
- Optional company and budget.
- Privacy consent information.
- Status update controls.
- Internal notes.
- Authorized administrative actions.

## 24. Media Library

Route: /admin/media

    +--------------------------------------+
    | Media Library             Upload     |
    +--------------------------------------+
    | Search | File Filters                |
    +--------------------------------------+
    | Image 1 | Image 2 | Image 3          |
    | Image 4 | Image 5 | Image 6          |
    +--------------------------------------+
    | Pagination                           |
    +--------------------------------------+

Media details panel:

- Image preview.
- Filename.
- File type.
- File size.
- Alternative text.
- Caption.
- Visibility.
- Upload date.
- Authorized deletion action.

## 25. Remaining Admin Pages

### Testimonials

- Testimonials table.
- Create and edit forms.
- Approval controls.
- Visibility controls.

### Categories and Tags

- Searchable listing.
- Create and edit forms.
- Safe deletion confirmation.

### Users and Roles

- Administrator table.
- Account status.
- Role assignment.
- Permission matrix.
- Authorized account actions.

### Website Settings

- General information.
- Branding.
- Contact details.
- Social links.
- SEO defaults.
- Approved configuration controls.

### Activity Logs

- Search and filters.
- Actor.
- Action.
- Entity.
- Timestamp.
- Safe event details.

Audit logs shall be read-only.

## 26. Mobile Admin Layout

    +----------------------+
    | Menu | PRASA | User  |
    +----------------------+
    | Page Heading         |
    | Primary Action       |
    +----------------------+
    | Content              |
    |                      |
    | Responsive Cards     |
    | or Data Tables       |
    +----------------------+

Use:

- Collapsible sidebar drawer.
- Stacked statistic cards.
- Responsive forms.
- Scrollable table containers where necessary.
- Accessible action menus.

## 27. User Interaction Flows

### Visitor Enquiry

Home -> Service Details -> Get a Quote
-> Complete Form -> Submit -> Confirmation

### Portfolio Discovery

Home -> Our Work -> Project Details
-> Contact CTA -> Enquiry Form

### Content Publishing

Admin Login -> Blogs -> Create Article
-> Save Draft -> Preview -> Publish

### Enquiry Management

Admin Login -> Enquiries -> View Details
-> Update Status -> Add Internal Note

### Password Recovery

Admin Login -> Forgot Password
-> Email Link -> Reset Password -> Login

## 28. Design Review Checklist

- [ ] Desktop homepage designed.
- [ ] Mobile homepage designed.
- [ ] About page designed.
- [ ] Service overview designed.
- [ ] Service template designed.
- [ ] Portfolio pages designed.
- [ ] Blog pages designed.
- [ ] Contact and quote pages designed.
- [ ] Legal and error pages designed.
- [ ] Admin login designed.
- [ ] Admin dashboard designed.
- [ ] CMS listing and editor designed.
- [ ] Responsive admin layouts designed.
- [ ] Accessibility reviewed.
- [ ] Stakeholder feedback received.

## 29. References

- Original SRS v2.0
- SITEMAP.md
- DESIGN_SYSTEM.md
- UI_COMPONENTS.md
- SECURITY.md

---

End of Document
