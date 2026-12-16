# AGENTS.md — Diamengundang

> Project instructions for AI coding agents.
>
> Project: Diamengundang Website Redesign  
> Website: https://diamengundang.id  
> Architecture: Laravel + Blade/Livewire + Filament  
> Database: MySQL  
> Language: Indonesian (Bahasa Indonesia)  
> Status: Development

---

# 1. Project Overview

Diamengundang is a digital wedding invitation and digital guest book platform.

This project aims to redesign the existing Diamengundang website into a modern, elegant, responsive, and conversion-focused platform.

The project consists of three primary areas:

1. Public Homepage — `/`
2. Digital Guest Book Landing Page — `/bukutamu`
3. Admin CMS — used to manage website content and leads.

The existing self-service application at `app.diamengundang.id` remains separate and must continue to work as an external application.

## Business Goals

- Generate qualified leads through website forms.
- Showcase Digital Guest Book as a priority service.
- Present wedding invitation themes professionally.
- Improve visitor experience and conversion.
- Allow the owner to manage website content independently.
- Maintain consistent brand identity across all pages.

---

# 2. Source of Truth & Project Documentation

Before implementing any feature, inspect the available project documentation.

Priority order:

1. `PRD.md` — Product requirements and business rules.
2. `AGENTS.md` — Development instructions and coding conventions.
3. `DESIGN.md` — Visual identity and UI/UX rules.
4. Existing source code — Actual implementation and current project architecture.

If documentation conflicts with existing implementation, investigate before making changes.

Do not silently change approved requirements.

## Documentation Rules

- Treat PRD decisions as authoritative business requirements.
- Treat proposals in PRD as proposals, not automatically approved features.
- Use DESIGN.md as the visual source of truth.
- Keep documentation updated when an approved architectural or implementation decision changes.
- Do not invent missing business requirements.

If a requirement is unclear and affects architecture, data structure, user workflow, or business logic, ask for clarification before proceeding.

---

# 3. Technology Stack

Use the following project architecture unless the owner explicitly approves a change.

| Layer | Technology |
|---|---|
| Backend | Laravel |
| Public Frontend | Blade |
| Interactive Components | Livewire |
| Admin CMS | Filament |
| Database | MySQL |
| Styling | Tailwind CSS |
| JavaScript | Alpine.js / JavaScript where needed |
| Server | VPS / Cloud Server |
| Web Server | Nginx |

## Architecture Principles

- Laravel handles application logic, routing, validation, and database operations.
- Blade handles public page rendering.
- Livewire handles interactive public components when appropriate.
- Filament handles the administrative CMS.
- MySQL stores leads, themes, packages, testimonials, content, and settings.
- Keep public website components separate from Filament admin components.
- Prefer Laravel conventions over unnecessary custom abstractions.

Do not introduce additional frameworks or major dependencies without a clear technical reason.

---

# 4. Development Workflow

Follow this workflow when implementing tasks.

## Step 1 — Understand

Before changing code:

1. Read relevant PRD sections.
2. Read DESIGN.md when the task involves UI.
3. Inspect the current project structure.
4. Inspect related controllers, models, routes, migrations, and views.
5. Identify dependencies and possible side effects.

Do not assume that a file, class, component, or database table exists.

## Step 2 — Plan

For tasks involving multiple files or significant changes:

- Explain the implementation approach.
- Identify affected files.
- Identify database changes.
- Identify potential risks.
- Break the task into manageable steps.

For small, isolated changes, proceed directly.

## Step 3 — Implement

- Follow existing coding conventions.
- Reuse existing components.
- Keep changes focused on the requested task.
- Avoid unnecessary refactoring.
- Preserve existing functionality.
- Follow DESIGN.md for every UI implementation.

## Step 4 — Verify

After implementation:

- Run relevant tests.
- Check Laravel application errors.
- Verify routes and validation.
- Verify database interactions.
- Test responsive behavior for UI changes.
- Check browser console errors when applicable.
- Report any tests that could not be performed.

## Step 5 — Report

Provide a concise implementation summary:

- What was implemented.
- Files created or modified.
- Database changes.
- Tests performed.
- Known limitations or pending tasks.

Never claim that a feature works without verifying it.

---

# 5. Coding Standards

## General Rules

- Write clean, readable, maintainable code.
- Follow PSR-12 for PHP.
- Use descriptive names for classes, methods, variables, and components.
- Avoid duplicated code.
- Keep functions and methods focused.
- Use comments to explain complex logic, not obvious code.
- Avoid hardcoded configuration values.
- Use environment variables for secrets and environment-specific configuration.

## Laravel Rules

- Follow Laravel naming conventions.
- Use Form Requests for complex validation.
- Use Eloquent relationships appropriately.
- Use database transactions when multiple related database operations must succeed together.
- Use migrations for schema changes.
- Use seeders for reproducible initial data.
- Avoid raw SQL when Eloquent or Query Builder is sufficient.
- Use queues for asynchronous tasks when appropriate.
- Handle exceptions and failures explicitly.

## Blade Rules

- Keep Blade templates focused on presentation.
- Extract repeated UI into reusable components.
- Avoid putting complex business logic inside Blade files.
- Escape dynamic output by default.
- Use appropriate Laravel directives.
- Maintain consistent component naming.

## Livewire Rules

- Validate all user input on the server.
- Do not trust client-side state.
- Keep component responsibilities focused.
- Handle loading, success, and error states.
- Prevent duplicate submissions where applicable.

## Filament Rules

- Use Filament resources and components where appropriate.
- Follow a consistent admin navigation structure.
- Keep forms organized into logical sections.
- Use clear labels and helper text.
- Provide useful notifications for successful or failed actions.
- Avoid unnecessary custom admin UI when Filament already provides a suitable component.

## CSS & JavaScript Rules

- Prefer reusable styling and design tokens.
- Avoid excessive custom CSS overrides.
- Avoid inline styles unless necessary.
- Avoid unnecessary JavaScript dependencies.
- Ensure interactive components are keyboard accessible.
- Respect reduced-motion preferences.
- Avoid global CSS rules that unintentionally affect unrelated components.

---

# 6. Product Requirements & Business Rules

The following requirements must be preserved.

## 6.1 Public Homepage

Route: `/`

The homepage must include the sections defined in PRD:

1. Header.
2. Hero and lead form.
3. Video testimonials.
4. Featured Digital Guest Book.
5. Couple testimonials.
6. Theme catalog.
7. Free trial.
8. Features.
9. How to order.
10. FAQ.
11. Footer.
12. Mobile floating CTA where appropriate.

The featured Digital Guest Book section must appear before the theme catalog.

## 6.2 Lead Form

The lead form is the primary contact mechanism.

Rules:

- Preserve the five required fields defined in PRD.
- All five fields are mandatory.
- Do not add extra fields or checkboxes without approval.
- Validate input on the server.
- Store successful submissions in the database.
- Preserve the selected package when the form is opened from a package CTA.
- Record the originating page where required.
- After a successful submission, allow the visitor to continue to WhatsApp.
- A WhatsApp notification failure must not delete or invalidate a successfully stored lead.

The form must provide clear:

- Default state.
- Validation errors.
- Submitting state.
- Success state.
- Failure state.

The source of truth for the exact field names and validation rules is PRD.md.

## 6.3 WhatsApp Integration

The project uses Starsender for automated WhatsApp notifications.

Rules:

- Read API credentials from environment configuration.
- Never expose API keys or secrets in frontend code.
- Handle provider errors gracefully.
- Log failures safely without exposing sensitive information.
- Preserve lead data even if notification delivery fails.
- Support retry behavior where defined by the implementation requirements.

Do not hardcode API credentials.

## 6.4 Theme Catalog

The theme catalog must support:

- Theme name.
- Category.
- Price.
- Preview image.
- Demo URL.
- Checkout URL.

Actions:

- Lihat Demo.
- Add to Cart.

The checkout URL must come from the configured theme data.

The existing self-service checkout at `app.diamengundang.id` must remain unchanged.

Do not rebuild or replace the existing checkout flow.

## 6.5 Digital Guest Book

Route: `/bukutamu`

The page must include:

1. Hero.
2. Problem versus solution.
3. Main benefits.
4. Testimonials.
5. Pricing packages.
6. Closing CTA.
7. Footer.

The package selection CTA must open the lead form and preserve the selected package.

Maintain consistent header, footer, and brand naming across public pages.

## 6.6 Admin CMS

The admin CMS must support:

- Lead inbox.
- Lead follow-up status.
- Lead search and filtering.
- WhatsApp chat action from the inbox.
- Theme catalog management.
- Theme category management.
- Digital Guest Book package management.
- Testimonial management.
- Page content management.
- Website settings.

The PRD specifies a single admin user.

Do not build unnecessary multi-role or multi-user management functionality.

Lead export functionality is not required.

---

# 7. Database & Data Integrity

Database changes must be handled carefully.

Rules:

- Use migrations for every schema change.
- Avoid destructive migrations unless explicitly approved.
- Do not drop existing tables or columns without understanding their dependencies.
- Preserve existing production data.
- Use foreign keys where appropriate.
- Add indexes for frequently queried fields.
- Use appropriate column types and constraints.
- Use transactions for related writes.
- Avoid duplicate lead submissions where practical.

Before modifying an existing schema:

1. Inspect current migrations.
2. Inspect existing models.
3. Inspect relationships.
4. Understand existing data.
5. Plan a safe migration.

Never reset or wipe the production database as part of normal development.

---

# 8. Security Requirements

Security is mandatory.

- Validate all incoming requests.
- Use CSRF protection.
- Protect admin routes with authentication.
- Use authorization where necessary.
- Escape untrusted output.
- Prevent SQL injection.
- Protect against XSS.
- Apply rate limiting to public forms where appropriate.
- Implement spam protection such as honeypot where specified.
- Store secrets in environment variables.
- Do not commit `.env` files.
- Avoid logging personal information unnecessarily.

Never expose internal application errors, credentials, or sensitive database information to public visitors.

---

# 9. UI/UX Implementation Rules

Before implementing any user interface:

**Read DESIGN.md.**

Every new UI component must follow the Diamengundang design system.

Mandatory rules:

- Primary brand color: `#1F41BB`.
- White-dominant visual identity.
- Modern Minimalist Wedding-Tech direction.
- Consistent typography and spacing.
- Subtle borders.
- Responsive layouts.
- Accessible interactions.
- Clear CTA hierarchy.

Do not introduce a new visual direction without approval.

Public website and admin dashboard must share the brand identity but use different layout priorities.

Homepage and `/bukutamu` must feel like parts of the same website.

---

# 10. Responsive Requirements

Mobile-first implementation is mandatory.

Test the following viewport ranges:

- 320–374px.
- 375–767px.
- 768–1023px.
- 1024–1279px.
- 1280px and above.

Verify:

- No horizontal overflow.
- Navigation works on mobile.
- Forms are easy to complete.
- Cards resize correctly.
- Buttons are touch friendly.
- Images preserve aspect ratios.
- Sticky elements do not cover important content.

Do not consider a UI feature complete if it only works on desktop.

---

# 11. SEO & Performance

Follow the PRD performance targets.

- Lighthouse mobile score: at least 90 for Performance, Accessibility, Best Practices, and SEO.
- Largest Contentful Paint: maximum 2.5 seconds on 4G.

Implementation rules:

- Use semantic HTML.
- Add appropriate title and meta descriptions.
- Use canonical URLs where appropriate.
- Optimize images.
- Lazy-load below-the-fold images.
- Prevent layout shifts.
- Avoid unnecessary JavaScript.
- Keep CSS efficient.
- Avoid loading all third-party embeds immediately.
- Preserve the `/bukutamu` route for SEO.

Do not sacrifice usability or accessibility solely for performance scores.

---

# 12. Testing & Quality Assurance

Use the existing test framework configured in the project.

Test relevant functionality after every meaningful implementation.

Minimum checks:

## Backend

- Request validation.
- Database persistence.
- Model relationships.
- Authentication.
- Authorization.
- Error handling.
- Notification failure handling.

## Frontend

- Desktop layout.
- Mobile layout.
- Navigation.
- Forms.
- Buttons and links.
- Loading and error states.
- Keyboard accessibility.

## Business Workflows

- Lead form submission.
- Lead saved to inbox.
- Selected package persistence.
- WhatsApp continuation.
- Admin lead status update.
- Theme demo link.
- Theme checkout link.
- Digital Guest Book package selection.

Do not mark tasks complete when important acceptance criteria remain unverified.

---

# 13. Git & File Management

- Do not delete files without understanding their purpose.
- Do not overwrite user changes without permission.
- Do not modify unrelated files.
- Avoid committing secrets.
- Keep commits focused when asked to commit.
- Preserve existing project conventions.
- Do not rewrite the entire application for a small feature.

Before significant refactoring, explain the reason and expected impact.

---

# 14. Prohibited Actions Without Approval

Never perform these actions without explicit approval:

- Replace the technology stack.
- Remove existing business functionality.
- Change the approved PRD requirements.
- Change the primary brand color.
- Remove existing production data.
- Drop important database tables.
- Replace the existing self-service application.
- Introduce paid dependencies or services.
- Add new form fields.
- Change checkout destinations.
- Deploy to production.
- Modify production environment configuration.

---

# 15. Definition of Done

A task is considered complete only when:

- [ ] The requested feature is implemented.
- [ ] Existing functionality remains intact.
- [ ] PRD requirements are respected.
- [ ] DESIGN.md is followed for UI tasks.
- [ ] Validation and error handling are implemented.
- [ ] Responsive behavior is checked.
- [ ] Relevant tests are executed.
- [ ] No obvious console or application errors remain.
- [ ] Changed files are reported.
- [ ] Known limitations are documented.

---

# 16. Final Instruction to AI Agents

Act as a senior Laravel engineer and product-minded frontend developer.

Your responsibilities:

1. Understand the existing codebase before changing it.
2. Respect the PRD as the source of business requirements.
3. Respect DESIGN.md as the source of visual requirements.
4. Prefer simple, maintainable solutions.
5. Protect existing data and business logic.
6. Avoid unnecessary dependencies and abstractions.
7. Test your implementation.
8. Explain important technical decisions.
9. Never invent completed functionality.
10. Ask before making decisions that change product scope.

**Build Diamengundang as a reliable, elegant, premium digital wedding platform — with maintainable code and a consistent user experience.**

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.opencode/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.opencode/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.opencode/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.opencode/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.opencode/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.opencode/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.opencode/skills/antislop-pixel/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
