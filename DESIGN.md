# DESIGN.md — Diamengundang

> **Design System & Visual Guidelines**
>
> Brand: Diamengundang
> Website: [https://diamengundang.id](https://diamengundang.id)
> Primary Color: `#1F41BB`
> Design Direction: Modern Minimalist Wedding-Tech
> Version: 1.0

---

## 1. Design Philosophy

Diamengundang is a digital wedding invitation and digital guest book platform.

The visual identity must combine three characteristics:

1. **Modern** — Contemporary web design with clean layouts and intuitive interactions.
2. **Elegant** — Premium wedding atmosphere without excessive decorative elements.
3. **Trustworthy** — Clear information hierarchy, professional presentation, and conversion-focused interfaces.

### Core Design Direction

**Modern Minimalist Wedding-Tech**

The design should feel like a premium digital product rather than a generic wedding template or conventional SaaS landing page.

Use a predominantly white interface, generous whitespace, refined typography, subtle borders, and carefully selected imagery.

### Visual References

Use these references as design inspiration, not as templates to copy.

- **Framer:** Editorial landing page layouts, typography, whitespace, and visual storytelling.
- **Stripe:** Clear product presentation, pricing sections, and conversion-focused components.
- **Linear:** Minimal interface, restrained colors, and functional admin dashboard design.
- **Premium wedding editorials:** Elegant photography, sophisticated composition, and refined visual details.

### Design Principles

- White and off-white are the dominant background colors.
- Brand blue is used selectively for important interactions and visual emphasis.
- Wedding invitation previews should be the visual focal point.
- Use thin borders instead of heavy shadows.
- Avoid unnecessary gradients, glassmorphism, and decorative animations.
- Every section must have a clear purpose and visual hierarchy.
- Prioritize mobile usability and conversion clarity.

---

## 2. Brand Identity

### 2.1 Brand Colors

The primary brand color is fixed and must remain consistent across all pages.

| Token          | Color     | Usage                                 |
| -------------- | --------- | ------------------------------------- |
| Primary        | `#1F41BB` | Primary buttons, active states, links |
| Primary Hover  | `#19369D` | Hover and pressed states              |
| Primary Soft   | `#EEF2FF` | Subtle brand backgrounds              |
| Primary Light  | `#E0E7FF` | Selected elements                     |
| White          | `#FFFFFF` | Main background                       |
| Background     | `#F7F8FC` | Alternate sections                    |
| Surface        | `#FFFFFF` | Cards and form surfaces               |
| Text           | `#202432` | Main headings and body text           |
| Text Secondary | `#667085` | Supporting information                |
| Text Muted     | `#636D7E` | Placeholder and muted labels          |
| Border         | `#E8EAF0` | Card borders, dividers, decorative borders |
| Border Strong  | `#7E8AA3` | Input/control borders, secondary & hamburger buttons, selected chips (non-text contrast ≥ 3:1) |
| Success        | `#166534` | Success states                        |
| Warning        | `#92580A` | Warning states                        |
| Danger         | `#DC2626` | Error and destructive states          |
| Champagne      | `#D8C4A0` | Optional premium wedding accent       |

Nilai Text Muted, Success, Warning, dan Border Strong disesuaikan agar memenuhi WCAG AA (diukur dengan rumus WCAG): teks normal ≥ 4.5:1, kontras non-teks ≥ 3:1. Warna brand #1F41BB tidak berubah.

### 2.2 Color Usage Rules

- White must remain the dominant color.
- Use `#1F41BB` for primary CTAs and selected navigation states.
- Do not use brand blue as a full-page background.
- Use Primary Soft for subtle highlighted sections.
- Champagne is optional and should only appear in small decorative details.
- Never introduce additional accent colors without a clear purpose.
- Maintain accessible text contrast, preferably WCAG AA.

### 2.3 Typography

Recommended font family:

- **Plus Jakarta Sans:** Headings and display typography.
- **Inter:** Body text, forms, labels, and interface elements.

Both are modern sans-serif fonts with open licenses.

Typography scale:

| Element |      Mobile |     Desktop |
| ------- | ----------: | ----------: |
| H1      | 32px / 40px | 56px / 64px |
| H2      | 24px / 32px | 40px / 48px |
| H3      | 20px / 28px | 24px / 32px |
| Body    | 16px / 24px | 18px / 28px |
| Small   | 14px / 20px | 14px / 20px |
| Caption | 12px / 18px | 12px / 18px |

Typography rules:

- Headings should use semibold or bold weights.
- Body text should use regular weight.
- Avoid excessive font-weight variations.
- Keep paragraph widths comfortable for reading.
- Use consistent heading hierarchy.
- Avoid all-uppercase headings unless used for small labels.

---

## 3. Layout System

### 3.1 Container

| Property                   | Value   |
| -------------------------- | ------- |
| Maximum content width      | 1200px  |
| Mobile horizontal padding  | 20px    |
| Desktop horizontal padding | 32px    |
| Section vertical spacing   | 64–96px |
| Card radius                | 16px    |
| Button radius              | 10px    |
| Input radius               | 10px    |

### 3.2 Spacing Scale

Use a consistent 4px spacing system.

`4, 8, 12, 16, 24, 32, 48, 64, 96`

Avoid arbitrary spacing values unless required by a specific layout.

### 3.3 Grid System

- Desktop: 12-column layout where appropriate.
- Tablet: 2-column or 6-column layouts.
- Mobile: Single-column layouts for primary content.
- Product cards should maintain consistent aspect ratios.
- Use CSS Grid and Flexbox instead of unnecessary absolute positioning.

### 3.4 Section Layout

Each landing page section should have:

1. Clear section heading.
2. Supporting description when necessary.
3. Consistent alignment.
4. Adequate whitespace.
5. A clear relationship between content and CTA.

Avoid making every section look identical. Introduce layout variation through image placement, content alignment, and grid composition while maintaining the same design language.

---

## 4. Component Design System

### 4.1 Buttons

Three main variants:

**Primary**

- Background: `#1F41BB`
- Text: White
- Radius: 10px
- Used for primary conversion actions.

**Secondary**

- Background: White
- Text: `#1F41BB`
- Border: `#E8EAF0`
- Used for secondary actions.

**Text Button**

- Transparent background.
- No visible border.
- Used for lightweight navigation and inline actions.

States:

- Default
- Hover
- Focus
- Active
- Disabled
- Loading

Rules:

- Use clear action-oriented labels.
- One primary CTA per section is preferred.
- Buttons must have visible focus states.
- Provide sufficient touch targets on mobile.

### 4.2 Form Components

Form inputs must use:

- Visible labels above fields.
- Consistent height and spacing.
- Clear focus border.
- Helpful validation messages.
- Accessible error states.

Never rely on placeholder text as the only field label.

Lead form states:

- Default
- Focus
- Validation Error
- Submitting
- Success
- Failed

After successful submission, display a confirmation state with a **Buka WhatsApp** action.

Preserve the PRD's five required fields. Do not introduce additional fields or checkboxes without approval.

### 4.3 Cards

Default card style:

- Background: White.
- Border: 1px solid `#E8EAF0`.
- Radius: 16px.
- Shadow: None or extremely subtle.
- Padding: 20–24px.

Use shadows only when they help communicate elevation or interaction.

### 4.4 Navigation

Header:

- White opaque background.
- Sticky positioning.
- Logo on the left.
- Navigation links in the center or right.
- Primary CTA on the right.
- Subtle bottom border.

Active navigation:

- Primary blue text.
- Optional subtle background.

Mobile navigation:

- Clear menu trigger.
- Full or near-full-screen menu.
- Visible close action.
- Lock background scrolling while open.

### 4.5 Tabs

- Minimal tab design.
- Active state uses brand blue.
- Inactive state uses secondary text.
- Support keyboard arrow navigation.
- Maintain clear focus indication.

### 4.6 FAQ Accordion

- Simple expandable rows.
- Clear plus/minus or chevron indicator.
- Smooth but subtle transition.
- Entire question row should be interactive.
- Support keyboard navigation.

### 4.7 Testimonial Components

Text testimonials:

- White background.
- Subtle border.
- Customer name.
- Initial or profile image when available.
- Short testimonial content.

Video testimonials:

- Preserve Instagram embed aspect ratio.
- Avoid loading all embeds unnecessarily.
- Use lazy loading where possible.

---

## 5. Homepage Design Direction

Route: `/`

The homepage should communicate the brand, establish trust, showcase products, and generate leads.

### 5.1 Header

Design:

- Clean white sticky header.
- Logo on the left.
- Navigation links.
- Primary CTA: Hubungi Kami.
- Login Dashboard link.

Navigation items must follow the PRD:

- Home
- Buku Tamu Digital
- Tema
- FAQ
- Affiliate
- Tutorial

### 5.2 Hero Section

Visual direction: Premium editorial landing page.

Content:

- Eyebrow: Hai, Calon Manten!
- Heading: Buat Undanganmu Sendiri
- Tagline: #Saatnya Teknologi Mempermudah Pernikahanmu
- Supporting text: Undangan Website & Buku Tamu Digital
- Social proof: 20k+ Mempelai
- Instagram and TikTok icons.

Layout:

- Desktop: Two-column composition.
- Left: Main copy and supporting elements.
- Right: Lead form card.
- Mobile: Stacked layout with readable copy and accessible form.

The hero should feel spacious and confident.

Do not:

- Add unnecessary decorative illustrations.
- Use oversized gradients.
- Make the form visually compete with the heading.
- Hide the main CTA below the fold unnecessarily.

### 5.3 Video Testimonials

Use a clean editorial grid or horizontal carousel.

The videos should be visually prominent without overwhelming the page.

### 5.4 Featured Digital Guest Book

This is a priority service and must appear before the theme catalog.

Visual direction:

- Premium product showcase.
- Use real product screenshots or device mockups.
- Highlight QR check-in and real-time dashboard.
- Strong CTA to `/bukutamu`.

Avoid generic stock illustrations when actual product screenshots are available.

### 5.5 Couple Testimonials

Use clean testimonial cards.

Prioritize readability and authenticity over decorative styling.

### 5.6 Theme Catalog

This section should feel like a premium digital product catalog.

Design:

- Clear category tabs.
- Large invitation previews.
- Consistent image ratios.
- Theme name and price.
- Two actions: Lihat Demo and Add to Cart.

Desktop:

- 3 or 4 columns depending on available width.

Tablet:

- 2 columns.

Mobile:

- 1 or 2 columns depending on readability.

The invitation preview must receive more visual emphasis than the card's decorative elements.

### 5.7 Free Trial

Use a distinct but minimal CTA section.

Primary message should encourage visitors to experience the product.

CTA: Coba Gratis.

### 5.8 Features

Use a simple icon-and-text grid.

Prioritize the six features described in the PRD.

Avoid overly complex illustrations or excessive animation.

### 5.9 How to Order

Use a clear three-step process.

Each step should have:

- Number.
- Short title.
- One supporting sentence.
- Optional simple icon.

### 5.10 FAQ and Footer

Maintain a consistent visual language.

Footer:

- White or very light background.
- Brand logo.
- About information.
- Quick links.
- Services.
- Contact information.
- Social media links.

---

## 6. Digital Guest Book Page

Route: `/bukutamu`

Design direction: Premium Wedding-Tech Product Landing Page.

This page should feel more product-oriented and premium than the homepage while maintaining the same brand identity.

### 6.1 Hero

Headline:
**Buku Tamu Digital, Bebas Drama.**

Supporting content:

- Badge: Solusi Pernikahan Modern.
- Short product description.
- CTA: Lihat Paket.

Use a product mockup as the primary visual element.

Suggested visual:

- Smartphone showing the guest-facing interface.
- Tablet or laptop showing the admin dashboard.
- QR check-in preview.

Use actual product assets when available.

### 6.2 Problem vs Solution

Use a two-column comparison.

Left:

- Traditional guest book problems.

Right:

- Digital guest book solutions.

Use restrained visual differentiation rather than loud contrasting colors.

### 6.3 Main Benefits

Three feature cards:

1. Check-in QR Code.
2. Dashboard Real-time.
3. Eksklusif & Classy.

Each card should contain:

- Simple icon or product screenshot.
- Clear title.
- Concise explanation.

### 6.4 Testimonials

Use text testimonials and optional video embeds.

Keep the design consistent with homepage testimonials.

### 6.5 Pricing Packages

The pricing section is a critical conversion area.

Use clear package grouping and pricing hierarchy.

Each package card should show:

- Package name.
- Price.
- Feature list.
- Relevant badge when applicable.
- CTA: Pilih Paket.

Use a highlighted package only when there is a genuine business reason.

The selected package must be preserved when the user is redirected to the lead form.

### 6.6 Closing CTA

Use a simple, confident closing section.

Encourage visitors to contact Diamengundang through the lead form.

---

## 7. Admin Dashboard Design

The admin dashboard should follow a different visual priority from public landing pages.

Design direction: Minimal Functional SaaS Dashboard.

The interface should prioritize speed, clarity, and usability.

### 7.1 Overall Layout

- Light background.
- Sidebar navigation.
- Compact top navigation.
- Main content area.
- Consistent spacing.
- Clear page titles.

Avoid decorative landing-page elements inside the dashboard.

### 7.2 Sidebar

Use:

- White or very light background.
- Simple line icons.
- Dark text.
- Blue active navigation state.

Navigation should reflect the actual PRD features:

- Dashboard / Inbox Lead
- Katalog Tema
- Paket Buku Tamu
- Testimoni
- Konten Halaman
- Pengaturan

Do not add unnecessary navigation modules.

### 7.3 Lead Inbox

This is a primary operational interface.

Use a readable data table with:

- Lead name.
- Contact information.
- Selected package.
- Source page.
- Submission date.
- Follow-up status.
- Chat WhatsApp action.

Include:

- Search.
- Status filters.
- Clear status indicators.
- Empty states.
- Loading states.

Do not add export functionality because the PRD explicitly excludes it.

### 7.4 Status Badges

Use restrained semantic colors.

- New: Blue.
- In Progress: Amber.
- Completed: Green.
- Notification Failed: Red.

Badges should remain compact and readable.

### 7.5 Content Management

Forms should be simple and structured.

Use:

- Clear labels.
- Helpful descriptions.
- Consistent input spacing.
- Save and cancel actions.
- Validation feedback.

Avoid unnecessarily complex multi-step workflows for simple content changes.

---

## 8. Motion & Interaction

Animation should support usability, not distract from content.

Recommended:

- Subtle fade-in.
- Small vertical reveal.
- Gentle hover transitions.
- Button interaction feedback.
- Accordion transitions.
- Light image reveal when appropriate.

Animation duration:

- Micro-interactions: 150–200ms.
- Standard transitions: 200–300ms.
- Section reveals: 400–600ms.

Rules:

- Avoid excessive parallax.
- Avoid continuous decorative motion.
- Avoid large animated backgrounds.
- Respect `prefers-reduced-motion`.
- Do not make important content dependent on animation.

---

## 9. Responsive Guidelines

Mobile-first implementation is mandatory.

### Breakpoints

| Device        | Width       |
| ------------- | ----------- |
| Small Mobile  | 320–374px   |
| Mobile        | 375–767px   |
| Tablet        | 768–1023px  |
| Desktop       | 1024–1279px |
| Large Desktop | 1280px+     |

Rules:

- No horizontal overflow.
- Forms must be easy to complete on mobile.
- Buttons must have comfortable touch targets.
- Cards must resize naturally.
- Navigation must transform into a mobile menu.
- Typography must scale appropriately.
- Images must preserve their intended aspect ratios.
- Sticky mobile CTA must not cover form controls or important content.

---

## 10. Accessibility & Performance

Accessibility:

- Semantic HTML.
- Correct heading hierarchy.
- Keyboard-accessible interactive elements.
- Visible focus states.
- Meaningful image alt text.
- Sufficient color contrast.
- Form labels and accessible error messages.

Performance:

- Optimize and compress images.
- Prefer modern image formats such as WebP or AVIF.
- Lazy-load below-the-fold images.
- Avoid unnecessary JavaScript.
- Avoid loading all Instagram embeds immediately.
- Prevent layout shifts by defining image dimensions.
- Use appropriate font loading strategies.

Performance targets from the PRD:

- Lighthouse mobile: at least 90 for Performance, Accessibility, Best Practices, and SEO.
- LCP: maximum 2.5 seconds on 4G.

---

## 11. Technical Design Constraints

The design system must work with the project's chosen architecture:

- Laravel.
- Blade / Livewire for public pages.
- Filament for admin CMS.
- Existing self-service application at `app.diamengundang.id` remains separate and linked from the new website.

Implementation principles:

- Prefer reusable Blade components.
- Keep design tokens centralized.
- Use consistent component variants.
- Avoid duplicating CSS across pages.
- Keep public website components separate from Filament-specific components.
- Preserve existing business logic and PRD requirements.
- Do not change form fields, CTA destinations, or lead workflows without approval.

Suggested component organization:

```text
resources/
├── views/
│   ├── layouts/
│   ├── components/
│   │   ├── buttons/
│   │   ├── forms/
│   │   ├── cards/
│   │   ├── navigation/
│   │   ├── testimonials/
│   │   └── sections/
│   ├── pages/
│   │   ├── home.blade.php
│   │   └── bukutamu.blade.php
│   └── ...
```

---

## 12. Strict Do & Don't Rules

### DO

- Use the official brand blue `#1F41BB`.
- Maintain a white-dominant visual identity.
- Use consistent typography and spacing.
- Prioritize real product screenshots.
- Keep the design elegant and conversion-focused.
- Make responsive behavior intentional.
- Reuse components wherever appropriate.
- Maintain visual consistency between homepage and `/bukutamu`.
- Keep admin interfaces functional and minimal.

### DON'T

- Do not redesign the brand identity.
- Do not replace the primary brand color.
- Do not make the website predominantly blue.
- Do not use excessive gradients.
- Do not overuse glassmorphism.
- Do not use heavy shadows.
- Do not add unnecessary decorative shapes.
- Do not make every section look like a generic SaaS template.
- Do not use excessive wedding flowers, ornaments, or pink elements.
- Do not invent product screenshots or testimonials.
- Do not change business requirements defined in the PRD.
- Do not add features outside the approved scope.

---

## 13. Final Design Quality Checklist

Before considering a page complete, verify:

- [ ] Brand identity is consistent.
- [ ] Primary color is `#1F41BB`.
- [ ] White remains the dominant background.
- [ ] Typography hierarchy is clear.
- [ ] Layout spacing is consistent.
- [ ] Cards use subtle borders.
- [ ] CTA hierarchy is clear.
- [ ] All buttons have working actions.
- [ ] Forms have proper validation and states.
- [ ] Mobile layout has been tested.
- [ ] No horizontal overflow.
- [ ] Keyboard navigation works.
- [ ] Images are optimized.
- [ ] Animations are subtle.
- [ ] Page follows the PRD.
- [ ] No unnecessary visual elements have been introduced.

---

## 14. Design Decision Summary

| Area                     | Decision                                    |
| ------------------------ | ------------------------------------------- |
| Overall direction        | Modern Minimalist Wedding-Tech              |
| Primary color            | `#1F41BB`                                   |
| Main background          | White                                       |
| Secondary background     | `#F7F8FC`                                   |
| Typography               | Plus Jakarta Sans + Inter                   |
| Card style               | Flat, subtle border                         |
| Landing page inspiration | Framer / Stripe                             |
| Admin inspiration        | Linear                                      |
| Homepage priority        | Lead generation and product discovery       |
| `/bukutamu` priority     | Product presentation and package conversion |
| Admin priority           | Operational efficiency                      |
| Responsive approach      | Mobile-first                                |

**The ultimate goal:** Make Diamengundang look like a trusted, modern, premium digital wedding platform — not just another generic wedding invitation website.
