
# PRASA Technology - Design System

## Document Information

| Attribute | Details |
|---|---|
| Document | Design System |
| Version | 1.0 |
| Project | PRASA Technology Corporate Website |
| Framework | Next.js and React |
| Styling | Tailwind CSS |
| Icon Library | Lucide React |
| Design Tool | Figma |
| Status | Proposed for Approval |

---

## 1. Purpose

This document defines the visual identity,
design tokens, typography, spacing, layouts,
responsive behavior and accessibility standards
for the PRASA Technology website and admin panel.

## 2. Design Principles

- Premium corporate appearance.
- Modern technology-focused identity.
- Clean and minimal layouts.
- Consistent visual hierarchy.
- Responsive design.
- Accessible user interfaces.
- Reusable components.
- Performance-oriented implementation.
- Original visual identity.

The design may draw inspiration from established
technology companies but shall not copy their
branding, layouts or proprietary assets.

## 3. Brand Identity

Company Name:

PRASA Technology Private Limited

Temporary Wordmark:

PRASA Technology

The temporary wordmark shall be replaced
with the approved company logo when available.

### Logo Guidelines

- Preserve original proportions.
- Maintain adequate clear space.
- Use approved colour variations.
- Prefer SVG assets.
- Support transparent PNG alternatives.
- Provide accessible alternative text.
- Avoid unauthorized modifications.

## 4. Official Colour Palette

| Token | Hex | Usage |
|---|---|---|
| primary | #0750A5 | Primary actions and links |
| accent | #F58220 | Highlights and visual accents |
| navy | #062B59 | Headings and dark sections |
| white | #FFFFFF | Primary background |
| light-blue | #EFF6FF | Alternate section backgrounds |
| light-gray | #F5F7FA | Cards and secondary backgrounds |
| text | #263445 | Main body text |

## 5. Additional Semantic Colours

Proposed supporting colours:

| Token | Hex | Usage |
|---|---|---|
| muted | #64748B | Secondary text |
| border | #E2E8F0 | Borders and separators |
| success | #15803D | Successful operations |
| success-light | #F0FDF4 | Success backgrounds |
| error | #B91C1C | Errors and destructive actions |
| error-light | #FEF2F2 | Error backgrounds |
| warning | #92400E | Warning messages |
| warning-light | #FFFBEB | Warning backgrounds |
| info | #0750A5 | Informational messages |

Semantic colours shall not be the only means
of communicating a status.

Orange should primarily be used as an accent.
Text placed on orange backgrounds must meet
accessible contrast requirements.

## 6. Typography

### Font Families

- Headings: Poppins.
- Body: Inter.
- Buttons: Poppins Medium.
- Navigation: Inter Medium.
- Fallback: system-ui, sans-serif.

Fonts should be optimized using next/font.

### Typography Scale

| Element | Desktop | Mobile | Weight |
|---|---|---|---|
| Hero Heading | 56px | 36px | 700 |
| H1 | 48px | 32px | 700 |
| H2 | 36px | 28px | 600 |
| H3 | 28px | 24px | 600 |
| H4 | 24px | 20px | 600 |
| H5 | 20px | 18px | 600 |
| H6 | 18px | 16px | 600 |
| Large Body | 18px | 16px | 400 |
| Body | 16px | 16px | 400 |
| Small Text | 14px | 14px | 400 |
| Caption | 12px | 12px | 400 |
| Button | 14-16px | 14-16px | 500 |

### Line Heights

- Hero headings: 1.15.
- Other headings: 1.25.
- Body text: 1.6.
- Buttons: 1.5.

### Typography Rules

- Use a descriptive primary H1.
- Maintain logical heading hierarchy.
- Avoid unnecessary uppercase text.
- Keep paragraph widths readable.
- Use bold text selectively.
- Avoid excessive font weights.

## 7. Spacing System

Use a consistent 4px base spacing scale.

| Token | Value |
|---|---|
| space-1 | 4px |
| space-2 | 8px |
| space-3 | 12px |
| space-4 | 16px |
| space-5 | 20px |
| space-6 | 24px |
| space-8 | 32px |
| space-10 | 40px |
| space-12 | 48px |
| space-16 | 64px |
| space-20 | 80px |
| space-24 | 96px |
| space-32 | 128px |

### Section Spacing

- Desktop: 80-96px vertical padding.
- Tablet: 64px vertical padding.
- Mobile: 48px vertical padding.
- Standard card padding: 24px.
- Mobile card padding: 20px.
- Grid gap: 24px.
- Mobile grid gap: 16px.

## 8. Responsive Breakpoints

| Name | Minimum Width |
|---|---|
| Base | 0px |
| sm | 640px |
| md | 768px |
| lg | 1024px |
| xl | 1280px |
| 2xl | 1536px |

Use mobile-first responsive styling.

Breakpoints shall be adjusted when content
requires a different layout.

## 9. Layout and Grid

### Public Website

- Maximum content width: 1280px.
- Desktop design reference: 1440px.
- Tablet design reference: 768px.
- Mobile design reference: 390px.
- Desktop grid: 12 columns.
- Tablet grid: 8 columns.
- Mobile grid: 4 columns.

### Container Padding

- Mobile: 16px.
- Tablet: 24px.
- Desktop: 32px.

### Card Layout

- Desktop: 3 columns.
- Tablet: 2 columns.
- Mobile: 1 column.

## 10. Border Radius

| Token | Value | Usage |
|---|---|---|
| radius-sm | 4px | Small elements |
| radius-md | 8px | Buttons and inputs |
| radius-lg | 12px | Cards and dialogs |
| radius-xl | 16px | Large visual containers |
| radius-full | 9999px | Pills and avatars |

## 11. Shadow System

| Token | Value |
|---|---|
| shadow-sm | 0 1px 2px rgba(15,23,42,0.05) |
| shadow-md | 0 4px 12px rgba(15,23,42,0.08) |
| shadow-lg | 0 12px 32px rgba(15,23,42,0.12) |

Use shadows selectively.

Avoid excessive elevation and decorative effects.

## 12. Button Design

### Primary Button

- Background: Primary Blue.
- Text: White.
- Radius: 8px.
- Minimum height: 44px.
- Font: Poppins Medium.

### Secondary Button

- Background: Transparent or White.
- Border: Primary Blue.
- Text: Primary Blue.

### Accent Button

- Background: Accent Orange.
- Text: Accessible dark colour.
- Used selectively.

### Destructive Button

- Background: Error Red.
- Text: White.
- Used for destructive administrative actions.

### Button States

- Default.
- Hover.
- Active.
- Focus-visible.
- Disabled.
- Loading.

Loading buttons shall prevent duplicate submission.

## 13. Form Design

- Visible labels.
- Minimum input height: 44px.
- Border radius: 8px.
- Clear placeholder text.
- Accessible focus indicators.
- Required field indicators.
- Inline validation messages.
- Accessible error summaries where appropriate.
- Clear submission feedback.

Placeholders shall not replace labels.

## 14. Iconography

Library: Lucide React.

| Usage | Size |
|---|---|
| Small inline icons | 16px |
| Standard icons | 20px |
| Navigation icons | 20-24px |
| Service card icons | 32-40px |
| Feature icons | 24-32px |

Use consistent icon stroke widths.

Decorative icons shall be hidden from
assistive technology.

Icon-only controls shall have accessible names.

## 15. Imagery

Use relevant, professional technology imagery.

Recommended aspect ratios:

- Hero visuals: 4:3 or 16:9.
- Project thumbnails: 16:9.
- Blog thumbnails: 16:9.
- Team photographs: 4:5.
- Avatars: 1:1.

Requirements:

- Approved or properly licensed assets.
- Optimized WebP or AVIF where practical.
- Responsive image sizes.
- Descriptive alternative text.
- Explicit dimensions to reduce layout shifts.
- Lazy loading for non-critical images.

Do not fabricate client logos, projects,
testimonials or company achievements.

## 16. Motion and Interaction

| Interaction | Duration |
|---|---|
| Button hover | 150ms |
| Card hover | 200ms |
| Dropdown transition | 200ms |
| Dialog transition | 250ms |
| Section reveal | 300ms |

Use subtle transitions.

Prefer opacity and transform animations.

Respect prefers-reduced-motion.

Avoid autoplaying visual distractions.

## 17. Public Website Visual System

- White and light backgrounds.
- Navy headings.
- Blue primary buttons.
- Orange highlights.
- Spacious sections.
- Professional photography.
- Clear calls to action.
- Consistent service and project cards.
- Dark navy footer.

## 18. Admin Dashboard Visual System

- Light gray application background.
- White content surfaces.
- Dark navy sidebar.
- Blue active navigation.
- Compact typography.
- Accessible status indicators.
- Responsive data tables.
- Clear form layouts.
- Consistent administrative actions.

### Admin Layout Dimensions

- Desktop sidebar: 256px.
- Collapsed sidebar: 72px.
- Top navigation height: 64px.
- Desktop content padding: 24px.
- Mobile content padding: 16px.

The admin interface shall prioritize
usability and efficient task completion.

## 19. Accessibility

Target: WCAG 2.2 Level AA.

Requirements:

- Normal text contrast of at least 4.5:1.
- Large text contrast of at least 3:1.
- Appropriate non-text contrast.
- Visible keyboard focus.
- Semantic HTML.
- Accessible navigation.
- Accessible form validation.
- Screen reader support.
- Reduced motion support.
- Touch targets preferably 44px or larger.
- No unintended horizontal scrolling.
- Meaningful link and button labels.

Colour combinations shall be tested
before final design approval.

## 20. UI States

All relevant components shall support:

- Default state.
- Loading state.
- Empty state.
- Error state.
- Success state.
- Disabled state.
- Permission-restricted state.

Use skeleton placeholders for appropriate
content loading scenarios.

## 21. Design Token Implementation

Design tokens shall be implemented using
CSS custom properties and Tailwind CSS.

Proposed CSS variables:

    --color-primary: #0750A5;
    --color-accent: #F58220;
    --color-navy: #062B59;
    --color-background: #FFFFFF;
    --color-light-blue: #EFF6FF;
    --color-light-gray: #F5F7FA;
    --color-text: #263445;
    --color-muted: #64748B;
    --color-border: #E2E8F0;
    --color-success: #15803D;
    --color-error: #B91C1C;
    --color-warning: #92400E;

Tailwind integration shall follow the
installed Tailwind version.

## 22. Proposed Figma Structure

- 01 - Design Foundations
- 02 - Components
- 03 - Desktop Public Website
- 04 - Tablet Public Website
- 05 - Mobile Public Website
- 06 - Admin Dashboard
- 07 - Interactive Prototype

## 23. Pending Approvals

- Official company logo.
- Final imagery.
- Final typography scale.
- Component visual styles.
- Homepage design.
- Internal page designs.
- Admin dashboard design.

## 24. References

- Original SRS v2.0
- SITEMAP.md
- ARCHITECTURE.md
- WIREFRAMES.md
- UI_COMPONENTS.md
- WCAG 2.2

---

End of Document
