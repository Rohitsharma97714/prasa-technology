
# PRASA Technology - UI Component Library

## Document Information

| Attribute | Details |
|---|---|
| Document | UI Component Specification |
| Version | 1.0 |
| Framework | React and Next.js |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Status | Proposed for Approval |

---

## 1. Purpose

Define reusable frontend components,
component responsibilities, properties,
interaction behavior and accessibility
requirements for the PRASA application.

## 2. Component Design Principles

- Reusability.
- Composition.
- Single responsibility.
- Type-safe properties.
- Consistent styling.
- Accessibility.
- Responsive behavior.
- Separation of presentation and business logic.
- Minimal unnecessary client-side JavaScript.

## 3. Proposed Component Directory

frontend/src/
|-- app/
|-- components/
|   |-- ui/
|   |-- layout/
|   |-- common/
|   |-- public/
|   |-- admin/
|   |-- forms/
|
|-- features/
|   |-- auth/
|   |-- services/
|   |-- projects/
|   |-- blogs/
|   |-- enquiries/
|   |-- media/
|
|-- hooks/
|-- lib/
|-- types/
|-- config/
|-- styles/

The final structure shall be aligned with
ARCHITECTURE.md during initialization.

## 4. Base UI Components

| Component | Responsibility |
|---|---|
| Button | Interactive actions |
| LinkButton | Navigation styled as a button |
| Input | Single-line text input |
| Textarea | Multi-line text input |
| Select | Option selection |
| Checkbox | Boolean selection |
| RadioGroup | Single choice selection |
| Switch | Toggle configuration |
| Label | Accessible field label |
| Badge | Status indication |
| Card | Content container |
| Avatar | User or customer image |
| Dialog | Modal interaction |
| Drawer | Slide-out panel |
| Dropdown | Action or option menu |
| Tooltip | Supplementary information |
| Accordion | Expandable content |
| Tabs | Related content panels |
| Table | Structured tabular data |
| Pagination | Paginated navigation |
| Spinner | Loading indication |
| Skeleton | Content loading placeholder |
| Alert | Important inline feedback |
| Toast | Temporary operation feedback |
| Separator | Visual content separation |

## 5. Button Component

Proposed TypeScript properties:

    interface ButtonProps {
      variant?: "primary" | "secondary" |
        "accent" | "ghost" | "danger";
      size?: "sm" | "md" | "lg";
      disabled?: boolean;
      isLoading?: boolean;
      fullWidth?: boolean;
      type?: "button" | "submit" | "reset";
      children: React.ReactNode;
      onClick?: React.MouseEventHandler<
        HTMLButtonElement
      >;
    }

The implementation should also support
appropriate native button attributes.

Requirements:

- Accessible focus.
- Disabled state.
- Loading state.
- Duplicate submission prevention.
- Consistent dimensions.
- Optional icons.

Use links for navigation and buttons
for actions.

## 6. Input Component

Proposed properties:

    interface InputProps {
      id: string;
      name: string;
      label: string;
      type?: string;
      placeholder?: string;
      value?: string;
      required?: boolean;
      disabled?: boolean;
      error?: string;
      helperText?: string;
    }

Support native input attributes,
form registration and event handlers.

Requirements:

- Associated label.
- Accessible error message.
- Required field indication.
- Focus-visible styling.
- Appropriate autocomplete values.

## 7. Card Component

Proposed variants:

- Default.
- Outlined.
- Elevated.
- Interactive.

Optional composition:

- CardHeader.
- CardTitle.
- CardDescription.
- CardContent.
- CardFooter.

Interactive cards shall use appropriate
link or button semantics.

## 8. Shared Layout Components

| Component | Responsibility |
|---|---|
| Container | Maximum width and padding |
| Section | Standard section spacing |
| SectionHeading | Heading and description |
| Header | Public website navigation |
| DesktopNavigation | Desktop navigation links |
| MobileNavigation | Mobile menu |
| ServicesDropdown | Service navigation |
| Footer | Global footer |
| Breadcrumbs | Page hierarchy |
| PageHero | Internal page introduction |
| ContactCTA | Shared contact call to action |
| CookieConsent | Consent controls |

## 9. Public Website Components

### Homepage

- HeroSection.
- CompanyIntro.
- ServicesSection.
- WhyChooseSection.
- WorkingProcess.
- FeaturedProjects.
- TechnologyStack.
- TestimonialsSection.
- FAQSection.
- ContactCTA.

### Services

- ServiceCard.
- ServiceGrid.
- ServiceHero.
- ServiceOverview.
- ServiceFeatures.
- ServiceBenefits.
- ServiceProcess.
- RelatedServices.

### Projects

- ProjectCard.
- ProjectGrid.
- ProjectFilters.
- ProjectGallery.
- ProjectDetails.
- TechnologyTags.
- RelatedProjects.

### Blogs

- BlogCard.
- BlogGrid.
- BlogSearch.
- BlogFilters.
- BlogMetadata.
- BlogContent.
- RelatedArticles.

### Contact

- ContactInformation.
- EnquiryForm.
- QuoteForm.
- WhatsAppLink.
- FormSuccessMessage.

## 10. ServiceCard Component

Proposed properties:

    interface ServiceCardProps {
      title: string;
      slug: string;
      shortDescription: string;
      iconKey?: string;
      imageUrl?: string;
      isFeatured?: boolean;
    }

Responsibilities:

- Display service icon.
- Display service title.
- Display short description.
- Link to service details.
- Maintain responsive card layout.

Map approved icon keys to local
Lucide React icon components.

Do not dynamically execute icon names
or code supplied by the CMS.

## 11. ProjectCard Component

Proposed properties:

    interface ProjectCardProps {
      title: string;
      slug: string;
      shortDescription: string;
      imageUrl?: string;
      imageAlt?: string;
      category?: string;
      technologies: string[];
      isFeatured?: boolean;
    }

Responsibilities:

- Optimized project thumbnail.
- Project title.
- Short description.
- Technology tags.
- Project details link.

## 12. BlogCard Component

Proposed properties:

    interface BlogCardProps {
      title: string;
      slug: string;
      excerpt: string;
      imageUrl?: string;
      imageAlt?: string;
      category?: string;
      authorName?: string;
      publishedAt: string;
    }

Responsibilities:

- Article image.
- Category.
- Article title.
- Excerpt.
- Publication date.
- Read More link.

## 13. FAQ Component

Proposed properties:

    interface FAQItem {
      id: string;
      question: string;
      answer: string;
    }

    interface FAQSectionProps {
      items: FAQItem[];
      title?: string;
    }

Use accessible accordion controls.

Support keyboard interaction and
appropriate expanded state attributes.

## 14. Enquiry Form Components

Shared form components:

- FormField.
- TextField.
- EmailField.
- PhoneField.
- ServiceSelect.
- BudgetSelect.
- MessageField.
- PrivacyConsentField.
- SubmitButton.
- FormErrorSummary.
- FormSuccessMessage.

Proposed form data:

    interface EnquiryFormData {
      fullName: string;
      email: string;
      phone: string;
      companyName?: string;
      serviceId: string;
      subject: string;
      message: string;
      budget?: string;
      privacyConsent: boolean;
    }

Contact and quote forms shall reuse
the same submission service.

Client-side validation shall improve
usability but shall not replace
backend validation.

## 15. Admin Layout Components

- AdminLayout.
- AdminSidebar.
- AdminTopbar.
- AdminMobileNavigation.
- AdminBreadcrumbs.
- AdminPageHeader.
- ProfileDropdown.
- PermissionGate.

PermissionGate controls frontend visibility
only. Backend authorization is mandatory.

## 16. Dashboard Components

- StatCard.
- StatsGrid.
- EnquiryStatusChart.
- RecentEnquiries.
- RecentActivities.
- QuickActions.
- DashboardSkeleton.

Display only data permitted by the
authenticated user's permissions.

## 17. Admin Data Management Components

- DataTable.
- TableToolbar.
- SearchInput.
- StatusFilter.
- CategoryFilter.
- DateRangeFilter.
- RowActions.
- Pagination.
- EmptyState.
- ErrorState.
- DeleteConfirmationDialog.

Data tables shall support server-side
pagination, filtering and sorting
where required.

## 18. Content Editor Components

- ContentEditor.
- RichTextEditor.
- SlugInput.
- SEOFields.
- FeaturedImagePicker.
- MediaPicker.
- CategorySelect.
- TagSelect.
- PublishPanel.
- ScheduleDatePicker.
- ContentPreview.
- UnsavedChangesWarning.

Rich text content shall be sanitized.

Publishing actions shall require
appropriate backend permissions.

## 19. Enquiry Admin Components

- EnquiryTable.
- EnquiryFilters.
- EnquiryDetails.
- EnquiryStatusBadge.
- EnquiryStatusSelect.
- CustomerInformation.
- EnquiryNotes.
- AddNoteForm.
- ConsentInformation.

Customer personal information shall
only be displayed to authorized users.

## 20. Media Components

- MediaGrid.
- MediaCard.
- MediaUploader.
- UploadProgress.
- MediaPreview.
- MediaDetailsPanel.
- MediaPicker.
- ImageAltTextInput.
- MediaDeleteDialog.

Requirements:

- Client-side upload feedback.
- Server-side file validation.
- Accessible image descriptions.
- Safe error handling.
- Upload cancellation where practical.

## 21. Authentication Components

- LoginForm.
- PasswordInput.
- ForgotPasswordForm.
- ResetPasswordForm.
- ChangePasswordForm.
- SessionExpiredMessage.

Session credentials shall be managed
through secure HTTP-only cookies.

Do not store session tokens in localStorage.

## 22. Status Components

### Content Status

| Status | Visual Treatment |
|---|---|
| DRAFT | Neutral gray |
| PUBLISHED | Green |
| SCHEDULED | Blue |
| ARCHIVED | Neutral gray |

### Enquiry Status

| Status | Visual Treatment |
|---|---|
| NEW | Blue |
| CONTACTED | Neutral gray |
| IN_PROGRESS | Amber |
| CLOSED | Green |

### Administrator Status

| Status | Visual Treatment |
|---|---|
| ACTIVE | Green |
| INACTIVE | Neutral gray |

All badges shall include readable labels.

Exact status values shall match
the approved backend enums.

## 23. Feedback Components

### LoadingState

Display an appropriate spinner or skeleton.

### EmptyState

Display:

- Relevant icon.
- Clear heading.
- Helpful description.
- Optional next action.

### ErrorState

Display:

- Safe error message.
- Retry action where appropriate.
- Navigation alternative where appropriate.

### Toast

Used for temporary operation feedback.

### ConfirmationDialog

Used before destructive actions.

Display the action, consequences,
cancel option and confirmation option.

## 24. Server and Client Components

Prefer Next.js Server Components for:

- Public page rendering.
- Static content.
- Server-side data retrieval.
- Non-interactive sections.

Use Client Components for:

- Interactive navigation.
- Forms.
- Dialogs.
- Accordions.
- Interactive filters.
- Rich text editors.
- Interactive charts.

Keep client component boundaries focused.

## 25. Component Accessibility

Every component shall consider:

- Semantic HTML.
- Keyboard interaction.
- Focus management.
- Accessible labels.
- Screen reader announcements.
- Colour contrast.
- Touch target dimensions.
- Reduced motion.
- Appropriate disabled behavior.

Dialogs shall manage focus and return
focus to the triggering control.

## 26. Component Performance

- Avoid unnecessary re-rendering.
- Optimize images.
- Avoid unnecessary dependencies.
- Load heavy editors only when required.
- Use pagination for large datasets.
- Keep client bundles small.
- Avoid premature optimization.
- Measure before introducing complex caching.

## 27. Component Testing

Test:

- Rendering.
- Supported variants.
- User interactions.
- Validation errors.
- Loading states.
- Empty states.
- Disabled states.
- Accessibility.
- Responsive behavior.

Use React Testing Library and Playwright
where appropriate.

## 28. Implementation Priority

### Priority 1 - Foundations

- Button.
- LinkButton.
- Input.
- Card.
- Container.
- Section.
- SectionHeading.
- Header.
- Footer.

### Priority 2 - Public Website

- HeroSection.
- ServiceCard.
- ProjectCard.
- BlogCard.
- FAQSection.
- ContactCTA.
- EnquiryForm.

### Priority 3 - Admin Foundation

- AdminSidebar.
- AdminTopbar.
- DataTable.
- StatCard.
- Badge.
- Dialog.
- Pagination.
- SearchInput.

### Priority 4 - Advanced CMS

- RichTextEditor.
- MediaPicker.
- MediaUploader.
- PublishPanel.
- SEOFields.
- PermissionGate.
- EnquiryNotes.

## 29. Definition of Done

A component is complete when:

- Required functionality is implemented.
- TypeScript properties are defined.
- Design tokens are used.
- Responsive behavior is verified.
- Accessibility is reviewed.
- Relevant states are implemented.
- Applicable tests pass.
- Component usage is documented.

## 30. References

- DESIGN_SYSTEM.md
- WIREFRAMES.md
- ARCHITECTURE.md
- API.md
- SECURITY.md
- TESTING.md

---

End of Document
