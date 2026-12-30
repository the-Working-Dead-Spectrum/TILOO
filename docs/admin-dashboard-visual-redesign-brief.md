# TILOO Admin Dashboard — Visual Redesign and Information Architecture Brief

## 1. Purpose

This document is the handoff brief for the designer creating the new TILOO Admin dashboard mockups and the full-stack developer implementing them.

The goal is not to change the dashboard's product capabilities or API behavior. The goal is to give the existing admin tools a coherent, modern SaaS interface with an institutional tone: clear, calm, trustworthy, efficient, and appropriate for a parental-control product handling sensitive family data.

Use this brief to:

1. Produce a complete Figma design system and responsive mockups.
2. Specify page hierarchy, shared components, and interaction states.
3. Give the full-stack developer concrete implementation guidance.
4. Preserve current routes, permissions, workflows, and privacy constraints unless a separate product decision explicitly changes them.

## 2. Product and user context

### Product

TILOO helps parents supervise children's digital activity. The admin dashboard is an internal operations and governance tool; it is not the parent-facing product and must not inherit a child-oriented or playful visual style.

### Admin users

The interface serves staff with different access scopes, including:

- Super administrators
- Editors and content validators
- Support staff
- Data-protection staff
- Operations staff

The UI must reflect each user's effective permissions. It must not imply that a hidden action is authorized merely because a button is visible in a mockup. Server-side authorization remains authoritative.

### Design character

**Modern SaaS with an institutional tone.**

- Modern SaaS: quick scanning, useful summaries, predictable interactions, responsive layouts, and minimal friction for recurring work.
- Institutional tone: restrained color, stable visual patterns, explicit status, clear auditability, and no decorative or playful treatment of sensitive operations.

Avoid both extremes:

- Do not make the product look like a government form or legacy ERP.
- Do not make it look like a consumer social app or a colorful children's product.

## 3. Scope and non-goals

### In scope

- Admin application shell and navigation hierarchy.
- Shared visual language and reusable page patterns.
- All existing admin modules listed in Section 8.
- Loading, empty, error, success, disabled, and confirmation states.
- Desktop, tablet, and mobile behavior.
- Skeleton loading as the standard initial data-loading treatment.
- Figma handoff annotations needed to implement the mockups faithfully.

### Out of scope

- Changing Firebase authentication, MFA rules, RBAC, API contracts, or database behavior.
- Creating new metrics, historical charts, filters, actions, or data fields that the API does not provide.
- Changing user-facing parent or child applications.
- Changing the current URL structure as part of this visual redesign. Existing dashboard URLs use `/dashbord/...`; preserve them in this scope.
- Treating client-side permission checks as a security boundary.
- Showing child-identifiable information on the aggregated overview.

If a mockup requires a new data field or operation, mark it **“Product/API decision required”** rather than designing it as though it already exists.

## 4. Information architecture

Use the following primary navigation groups. Keep the route paths unchanged.

| Group | Page | Route |
|---|---|---|
| Pilotage | Vue d’ensemble | `/dashbord/decision` |
| Exploitation | Supervision | `/dashbord/operations` |
| Exploitation | Annonces de service | `/dashbord/announcements` |
| Gestion | Familles et appareils | `/dashbord/families` |
| Gestion | Équipe et habilitations | `/dashbord/team` |
| Gestion | Support | `/dashbord/support` |
| Contenus | Contenus éducatifs | `/dashbord/education` |
| Contenus | Sites et applications | `/dashbord/sites` |
| Gouvernance | Conformité et RGPD | `/dashbord/compliance` |
| Gouvernance | Audit et sécurité | `/dashbord/audit` |
| Gouvernance | MFA | `/dashbord/mfa` |

### Navigation behavior

- Show only modules and actions allowed by the authenticated user's effective permissions.
- Use one clearly highlighted active page. The active state should be visible without relying on color alone.
- Use group headings to communicate hierarchy; do not add unnecessary nested menus.
- Keep the sidebar scrollable independently when its contents exceed viewport height.
- On mobile, open the same hierarchy in a drawer below the mobile top bar. Close it after navigation and support dismissal by backdrop and keyboard.
- Keep the account identity and logout action in a predictable, low-emphasis area. Do not repeat the product logo in both the sidebar and desktop top bar.
- Do not add notification counts, badges, or system-health indicators unless they are backed by live data.

### Routes outside the admin shell

These are authentication or access-flow pages, not sidebar destinations:

| Page | Route | Purpose |
|---|---|---|
| Root redirect | `/` | Redirect to admin sign-in |
| Sign-in | `/connexion` | Google sign-in entry point |
| MFA verification | `/mfa-verification` | Verify a one-time code and continue to the requested dashboard route |
| Access denied | `/acces-refuse` | Explain that the signed-in account has no authorized staff role |

## 5. Shared visual system

The values below are the design baseline for the mockups. The current implementation has begun adopting these values in `dashboard.tiloo.app/app/assets/css/admin.css`; the Figma library should be the source of truth for any final adjustments.

### Color tokens

| Token | Value | Use |
|---|---:|---|
| Canvas | `#F4F7F8` | Main application background |
| Surface | `#FFFFFF` | Cards, panels, dialogs, sidebar, top bar |
| Ink | `#172E35` | Main headings and primary text |
| Muted text | `#63777D` | Supporting text, metadata, labels |
| Border | `#DCE6E8` | Dividers, table boundaries, control outlines |
| Brand teal | `#075865` | Primary actions, active navigation, links, focus |
| Brand soft | `#E8F3F3` | Subtle active states and informational surfaces |
| Success | existing semantic green | Completed, healthy, enabled |
| Warning | existing semantic amber | Degraded, expiring, needs attention |
| Destructive | existing semantic red | Failed, revoked, delete/suspend confirmation |

Rules:

- Use teal as a restrained accent, not as a large saturated background on every page.
- Use neutral surfaces and strong typography to create hierarchy.
- Reserve semantic colors for actual states and consequential actions.
- A privacy-masked metric is **not an error**: use a neutral lock badge and explanatory text, not red.
- Pair status color with text or an icon. Never make color the only status signal.
- Verify text and control contrast against WCAG 2.2 AA.

### Typography

The current project maps headings to Nunito and body/labels to Commissioner, with a sans-serif fallback. Keep the typography readable and consistent; if the designer proposes alternatives, specify exact font weights and confirm that the developer can load them without introducing an unapproved external dependency.

Recommended scale:

| Element | Suggested size | Treatment |
|---|---:|---|
| Page title | 28–34 px | Semibold/bold, compact line-height |
| Main KPI value | 30–36 px | Semibold, tabular numerals where available |
| Section heading | 18–20 px | Semibold |
| Body | 14–16 px | Regular, comfortable line-height |
| Form label / table header | 12–14 px | Medium/semibold |
| Metadata | 12 px minimum | Muted, never used for critical instructions |

Do not use tiny text to fit dense tables; prefer horizontal scrolling or a responsive row/detail treatment.

### Spacing, radius, and elevation

- Use a consistent 4 px base rhythm, primarily: 4, 8, 12, 16, 24, and 32 px.
- Typical page gutter: 24 px desktop; 16 px mobile.
- Typical gap between major page sections: 24–32 px.
- Form controls: approximately 8–10 px radius.
- Standard cards/panels: approximately 14–16 px radius.
- Larger page intro panel: approximately 18 px radius.
- Use full pills only for compact status badges, not for every button or input.
- Keep shadows subtle: elevation should distinguish surfaces, not make every card float.
- Use consistent 44 px minimum target height for primary actions and important controls.

### Icons

- Use one consistent icon family (the project currently uses Material Symbols).
- Use icons to support labels, not replace labels for important navigation or actions.
- Keep icon size and stroke/weight consistent within a component.
- Decorative icons should be hidden from assistive technology; meaningful icon-only actions require accessible names and tooltips.

### 5.1. Visual direction and design inspiration

The TILOO Admin Dashboard must adopt the visual quality, layout maturity, and user experience standards of modern premium SaaS administration platforms.

The expected result should be visually comparable to contemporary professional dashboards found in established SaaS products: clean layouts, refined typography, well-structured information, elegant data tables, balanced cards, intuitive navigation, and carefully designed interaction states.

**The objective is to create an interface that looks like a fully developed, production-ready SaaS product, not a basic administrative template or a collection of CRUD pages.**

#### Expected visual characteristics

The designer should draw inspiration from modern SaaS dashboard interfaces featuring:

- A refined application shell with a well-designed sidebar, a discreet top navigation bar, and a spacious main content area.
- A clear visual hierarchy combining page titles, contextual descriptions, section headings, metrics, and supporting information.
- Carefully composed dashboard cards with balanced proportions, subtle borders, restrained shadows, and consistent spacing.
- Professional data tables with clear column hierarchy, elegant status indicators, intuitive actions, and comfortable readability.
- Modern form components, dropdowns, search fields, filters, dialogs, and side panels.
- Consistent use of icons to reinforce navigation and communicate actions.
- Subtle visual details such as hover states, active navigation indicators, focus states, and smooth transitions.
- Well-designed empty states, loading skeletons, error messages, and success feedback.

#### Visual references

The designer should use contemporary SaaS admin dashboards as visual inspiration, particularly interfaces characterized by:

- White or very light neutral surfaces.
- Restrained teal or blue-green accents.
- Minimalist but expressive typography.
- Rounded cards and carefully controlled elevation.
- Spacious layouts that avoid unnecessary visual density.
- Professional tables and structured information panels.
- A consistent and polished component system.

These references are intended to establish the expected level of visual quality and design maturity. They should not be copied literally.

#### Important design expectations

The interface must feel:

- **Premium:** polished, refined, and professionally executed.
- **Modern:** aligned with current SaaS interface conventions.
- **Institutional:** credible and appropriate for an administrative platform handling sensitive family data.
- **Functional:** designed around real administrative workflows rather than decorative presentation.
- **Consistent:** every module must feel like part of the same product.
- **Responsive:** maintaining its visual quality and usability across desktop, tablet, and mobile.

Avoid generic dashboard templates, oversized decorative illustrations, excessive gradients, unnecessary animations, excessive use of colored cards, and interfaces that resemble basic back-office CRUD generators.

The final Figma mockups should demonstrate a level of finish comparable to a commercially released SaaS administration platform.

**The expected visual direction is: Premium SaaS Dashboard × Institutional Trust × Operational Efficiency.**

## 6. Application shell

### Desktop

Target a primary desktop frame of **1440 × 900 px**.

- Fixed left sidebar: approximately 256 px wide.
- Top bar: approximately 68 px high, aligned to the content region to the right of the sidebar.
- Main content: fluid width, maximum content width around 1600 px, centered within the remaining area.
- Sidebar remains independently scrollable; account/logout area stays at its bottom.
- Top bar contains a simple product/section breadcrumb and a restrained security-context label. It must not duplicate the sidebar logo or page heading.
- Main page content starts with a consistent page-intro region: breadcrumb/kicker where useful, one H1, short description, and primary action aligned to the right when present.

### Tablet

Target a representative frame of **1024 × 768 px**.

- Keep navigation available but reclaim content width. The designer should specify whether the sidebar is compact or drawer-based at this width.
- Tables may scroll horizontally; do not shrink columns until labels become unreadable.
- Stack page-intro actions below the title if they do not fit.

### Mobile

Target a representative frame of **390 × 844 px**.

- Mobile top bar: approximately 68 px high with menu, compact brand, and logout.
- Navigation opens as a drawer below the top bar, with a backdrop and clear close behavior.
- One-column content flow; cards stack, forms use full width, and dialogs become near-full-screen sheets when needed.
- Tables must have an intentional mobile pattern: horizontal scrolling with a visible cue, or a row summary that opens a detail view. Do not silently drop important columns.
- Keep primary actions visible and reachable; avoid sticky controls that cover content or keyboard focus.

## 7. Shared component and interaction specifications

### Page intro

Every dashboard page should have:

1. One clear H1 using the module's user-facing name.
2. A short sentence explaining the page's purpose.
3. The primary page action, if one exists.
4. Optional breadcrumb/kicker for hierarchy, but avoid repeating the same information in multiple places.

### Cards and panels

- Use panels to group related workflows or data, not as a separate card for every label.
- Every panel needs a concise heading. Add a brief explanation only when it changes how the user acts.
- Keep padding and heading spacing consistent.
- Avoid nested cards unless a distinct sub-object or workflow needs a boundary.

### Tables and lists

- Use tables for comparable, multi-record admin data: team, audit, support, compliance, and sites.
- Table headers remain visible and descriptive. Row hover is subtle and does not imply clickability unless the row is interactive.
- Keep actions in a consistent final column, preferably a labeled action or overflow menu.
- Provide filters above the table, result count where available, empty state, and pagination only if the API supports it.
- On mobile, show the most decision-relevant fields in the row and expose the rest in a detail panel.
- Never place destructive actions beside ordinary actions without spacing, hierarchy, and confirmation.

### Buttons and actions

- One primary action per page section. Use secondary styling for cancel, filter reset, refresh, and non-destructive alternatives.
- Destructive actions use destructive color only at the point of consequence and require a confirmation step.
- Explain the impact and, where relevant, require a reason before suspension, revocation, deletion, or data export.
- Disabled actions need a visible reason when the user may not understand why they are unavailable.
- Do not show actions the role cannot perform.

### Status badges

Use a compact, consistent badge with text and optional icon. Suggested state vocabulary:

- Active / enabled
- Pending / in progress
- Completed
- Suspended / disabled
- Degraded
- Unavailable / failed
- Expired
- Privacy threshold applied

Keep labels in French in the product UI. Prefer clear labels over raw enum values such as `in_progress` or `resolu`.

### Loading skeletons

Skeletons are the standard initial loading treatment across dashboard modules.

- Match the shape and approximate density of the content being loaded (table rows for lists, cards for card grids, KPI tiles for overview).
- Use a restrained neutral shimmer; honor `prefers-reduced-motion`.
- Mark the loading region as a status and provide one screen-reader announcement, not an announcement per skeleton block.
- Do not make skeletons interactive or focusable.
- On refresh when usable data is already present, prefer retaining the existing content and showing a small inline refresh indicator rather than replacing the page with skeletons.

### Empty, error, and success states

- Empty: state what is empty, why that matters, and the next useful action when one exists.
- Error: show a concise human-readable message and retry action where appropriate. Never expose stack traces, SQL, tokens, or raw server payloads.
- Success: confirm the completed action and update the affected row/panel without forcing a full page reload.
- Preserve the page context and entered filters when a request fails.

### Dialogs and detail panels

- Use a dialog for a bounded create/edit/confirmation workflow.
- Use a side panel for inspecting a selected family, ticket, or compliance request while retaining list context.
- Dialogs must have a title, close/cancel affordance, visible primary action, and keyboard focus management.
- Destructive confirmations must state the target and consequence. Do not rely on a generic “Are you sure?” prompt.

## 8. Module-by-module design specification

### 8.1 Pilotage — Vue d’ensemble

**Route:** `/dashbord/decision`  
**Current page:** [`decision.vue`](../dashboard.tiloo.app/app/pages/dashbord/decision.vue)

**Purpose:** Give an authorized staff member a fast, privacy-safe view of platform scale and current aggregate indicators.

**Content currently available:**

- Total families
- Total children
- Total devices
- Families active in the last 30 days
- Revoked authorizations
- Last update timestamp
- Manual refresh
- Privacy threshold masking

**Recommended hierarchy:**

1. Page intro: “Vue d’ensemble” and a concise description.
2. Last-updated timestamp and refresh action.
3. Privacy notice explaining that the overview is aggregated and contains no child-identifiable data.
4. Five KPI tiles in a responsive grid.
5. Loading, error, and no-data state in the same visual area as the KPIs.

**KPI tile anatomy:**

- One simple icon.
- One prominent numeric value.
- One short French label.
- If masked: neutral lock badge and “Valeur masquée pour protéger les données agrégées.”
- Do not show a red state for masking.
- Do not show trend arrows, percentage changes, charts, or comparisons unless historical data is added to the API.

**Rationale:** This is a decision surface, not a data-exploration workspace. The value should be understood in seconds, with privacy constraints visible but not alarming.

**Responsive behavior:** Five columns only when tiles remain comfortably readable. At smaller widths use three/two/one columns; preserve the tile order and avoid a narrow five-column grid.

### 8.2 Exploitation — Supervision

**Route:** `/dashbord/operations`  
**Current page:** [`operations.vue`](../dashboard.tiloo.app/app/pages/dashbord/operations.vue)

**Purpose:** Help operations staff locate service degradation and verify recovery readiness.

**Data groups currently exposed:**

- Server/service health
- Synchronization status
- Notification provider status
- Backups
- Restore tests
- Device versions
- Compatible devices

**Recommended hierarchy:**

1. Page intro with a short description of operational scope.
2. Health and availability group:
   - Server/service health
   - Notification provider health
3. Data flow group:
   - Synchronization state and errors
4. Recovery group:
   - Backup status
   - Restore-test status
5. Device compatibility group:
   - Installed versions
   - Supported device models/OS versions

Each group should be visually distinct and individually refreshable if the current API/store supports separate refresh calls. Do not invent a single “all systems healthy” status unless the API provides a reliable aggregate.

**Recommended presentation:**

- Use compact status rows or small status cards for a few health endpoints.
- Use tables for longer version/compatibility inventories.
- Put the status label first, then supporting data (last checked, latency, counts/errors).
- Keep refresh controls next to the section they refresh.
- A degraded/down state should be visually prominent, explain the affected service, and avoid relying on color alone.

**Loading:** Skeletons should match each subsection. Do not make seven unrelated spinner patterns.

**Rationale:** The current page is long and every category has similar visual weight. Grouping by operational question—availability, data flow, recovery, compatibility—reduces scanning and helps staff decide what to inspect next.

### 8.3 Exploitation — Annonces de service

**Route:** `/dashbord/announcements`  
**Current page:** [`announcements/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/announcements/index.vue)

**Purpose:** Publish service information for parents without advertising.

**Recommended hierarchy:**

1. Page intro and “Nouvelle annonce” primary action.
2. Active announcements list.
3. Each announcement: title, message, publication date, active/expired state, expiry if available, permitted delete action.
4. Create dialog or mobile sheet with title, message, optional expiry, cancel, and publish.

**Visual rules:**

- Use a readable announcement list; do not treat every announcement as a high-emphasis alert.
- Distinguish active and expired using a compact status badge.
- Deletion is destructive: confirm the specific announcement.
- Preserve the message text in the confirmation/preview if it is important to identify the target.

**Rationale:** Announcements are communications, not system incidents. The UI should be calm and readable, with publishing clearly separated from deletion.

### 8.4 Gestion — Familles et appareils

**Route:** `/dashbord/families`  
**Current page:** [`families/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/families/index.vue)

**Purpose:** Search family accounts and perform authorized support actions while protecting sensitive details.

**Recommended hierarchy:**

1. Page intro.
2. Search/filter bar with a labeled search field and explicit search action.
3. Results table/list with only fields currently provided by the API, such as masked email and account state.
4. Selecting a family opens a detail side panel.
5. The panel is locked until the operator supplies a reason or support reference and obtains the required access grant.
6. Once authorized, show the available family details and devices.
7. Actions: suspend/reactivate family and revoke device, only when permitted.

**Privacy and security rules:**

- Do not reveal family details before the reason/access workflow succeeds.
- Make it clear that access is logged.
- Keep the reason associated with the access request and show the granted access context in the detail view.
- Ask for an explicit reason and confirmation before suspension, reactivation, or device revocation where required by the existing workflow.
- Do not invent family/device counts if they are not actually returned by the API.

**Recommended desktop pattern:** Search/list takes the main width; a selected record opens a right-side detail panel. Avoid permanently reserving a narrow detail column when no family is selected.

**Mobile:** Use a full-screen detail page or sheet after selecting a result. Keep a clear return path to search results.

**Rationale:** This module has the highest privacy sensitivity. The design should make authorization and auditability part of the workflow rather than visually hiding them in small metadata.

### 8.5 Gestion — Équipe et habilitations

**Route:** `/dashbord/team`  
**Current page:** [`team/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/team/index.vue)

**Purpose:** Manage staff access, roles, account state, MFA posture, and active sessions.

**Content currently exposed:**

- Team member email
- Assigned roles
- Active/disabled state
- MFA state
- Last login
- Active sessions and remote-session revocation
- Invite-admin dialog
- Role descriptions

**Recommended hierarchy:**

1. Page intro and “Inviter un administrateur” primary action.
2. Team table:
   - Staff identity
   - Roles
   - Account state
   - MFA state
   - Last sign-in
   - Actions
3. Session-management panel, visually separate from staff identity management.
4. Role explanation in a secondary panel or contextual help rather than a long parallel column.

**Role presentation:**

- Use readable French role labels in the UI, not database identifiers.
- If a user has multiple roles, show compact chips with a clear overflow treatment.
- Distinguish “MFA enabled” from “MFA required” if the product later exposes both; do not conflate them.
- The `super_administrator` role is exceptional and should have restrained but clear treatment.

**Sensitive actions:** Invite, role change, deactivation/reactivation, and remote session revocation must have clear outcomes and confirmations proportional to impact. The UI must reflect backend permission checks.

**Rationale:** Access management must support comparison across people. A table is more useful than independent profile cards; sessions are a separate operational concern.

### 8.6 Contenus — Contenus éducatifs

**Route:** `/dashbord/education`  
**Current page:** [`education/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/education/index.vue)

**Purpose:** Manage educational content metadata, age suitability, publication lifecycle, previews, and rights evidence.

**Content currently exposed:**

- Title
- Category
- Age band
- Language
- URL
- Rights proof
- Draft/review/published/withdrawn lifecycle
- Preview, publish, withdraw, and urgent-withdraw flows

**Recommended hierarchy:**

1. Page intro and “Nouveau contenu” action.
2. Filters for lifecycle status, category, and age band only if those fields are supported by the existing API.
3. Content list/table as the primary work surface.
4. Content detail or side panel with rights evidence and preview.
5. Clear lifecycle status and permitted action for each item.

**Actions and safety:**

- Publish and withdraw are consequential editorial actions; explain the result.
- Urgent withdrawal should be visually distinct from routine withdrawal and require an explicit reason if the existing workflow requires it.
- Show age suitability as a legible label, not only a color or icon.
- Rights evidence should be easy to inspect, but avoid making raw long URLs dominate the list.

**Rationale:** Staff need to review content and its rights status efficiently. The lifecycle should be visible without making every state equally colorful.

### 8.7 Contenus — Sites et applications

**Route:** `/dashbord/sites`  
**Current page:** [`sites/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/sites/index.vue)

**Purpose:** Inspect the approved/reported/withdrawn site inventory and its age/category suitability.

**Content currently shown:**

- Site name and URL
- Age band
- Status (proposed, reported, withdrawn)
- Report count

**Recommended hierarchy:**

1. Page intro.
2. Main sites table with status and age-band filters only if supported.
3. A site detail panel for long URLs, category, and supported report information if the API returns it.
4. Report-processing actions only if they are in the current UI/API scope and the user's role permits them.

**Rationale:** This data is comparative and benefits from a table. Keep the full URL available without allowing it to overwhelm the site name or status.

### 8.8 Gestion — Support

**Route:** `/dashbord/support`  
**Current page:** [`support/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/support/index.vue)

**Purpose:** Triage family support tickets and communicate with the requester.

**Recommended hierarchy:**

1. Page intro.
2. Ticket queue table with subject, state, created date, and action to open.
3. Selected ticket detail panel with family/reference, description, status, and message history.
4. Reply composer when the ticket is not resolved.
5. Internal-note toggle adjacent to the composer and clearly marked as not visible to the family.

**Visual rules:**

- Status label must be human-readable and consistent.
- Separate internal notes from external replies using both label and visual treatment; do not rely on background color alone.
- Show author and timestamp as supporting metadata.
- Resolved tickets are read-only and should explain why reply controls are absent.
- On mobile, open ticket detail as a full-width view while preserving a clear route back to the queue.

**Rationale:** Support staff need both queue scanning and focused conversation. A list/detail layout preserves context better than navigating away for every ticket.

### 8.9 Gouvernance — Conformité et RGPD

**Route:** `/dashbord/compliance`  
**Current page:** [`compliance/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/compliance/index.vue)

**Purpose:** Review and process data-subject requests while preventing actions before identity verification.

**Request types currently represented:** access, rectification, opposition, erasure, and export.

**Recommended hierarchy:**

1. Page intro.
2. Request queue/table: request type, requester, status, identity-verification state, creation date, and open action.
3. Selected request detail panel.
4. Verification state and available actions.
5. Confirmation dialog for export, deletion, or processing.

**Safety rules:**

- Make “identity not verified” a blocking state, not a subtle warning.
- Do not enable export or erasure before the required verification and permission checks succeed.
- Destructive and data-export actions require a clear consequence statement and confirmation.
- Show that processing is journaled when that is true in the current workflow.
- Display export/download controls only when a valid export URL is returned.

**Rationale:** This is a regulated, high-impact workflow. The UI should make the next permitted step obvious and the prohibited steps visibly unavailable.

### 8.10 Gouvernance — Audit et sécurité

**Route:** `/dashbord/audit`  
**Current page:** [`audit/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/audit/index.vue)

**Purpose:** Investigate administrative actions using an immutable event log.

**Content currently exposed:**

- Action
- Author
- Target
- Timestamp
- IP address
- Filters for author, action, target, and date range

**Recommended hierarchy:**

1. Page intro and immutability statement.
2. Filter panel: author, action, target, date range; apply/reset controls.
3. Result count.
4. Audit table sorted newest-first if the API guarantees that order.
5. Optional event detail panel if details are available from the API.

**Visual rules:**

- Do not style the log as editable content.
- Keep timestamps and target identifiers readable and copyable.
- IP is metadata and should not dominate the row.
- Do not offer delete/edit controls.
- Empty filtered results should distinguish “no events” from “filters returned no matches.”

**Rationale:** This page is investigative, so predictable filters, stable columns, and immutable treatment matter more than decorative summaries.

### 8.11 Gouvernance — MFA

**Route:** `/dashbord/mfa`  
**Current page:** [`mfa/index.vue`](../dashboard.tiloo.app/app/pages/dashbord/mfa/index.vue)

**Purpose:** Set up or verify the current staff member's TOTP multi-factor authentication.

**Recommended setup sequence:**

1. Explain the setup briefly.
2. Present QR code and manual secret as separate recovery/setup options.
3. Ask for the six-digit code.
4. Show verifying, invalid-code, setup-expired, and success states.
5. When already enabled, show a calm confirmation and avoid re-presenting the setup secret.

**Security rules:**

- Treat the setup secret as sensitive. Do not expose it in a screenshot or persistent success state.
- Clearly explain that the six-digit code is time-based.
- Use numeric input mode, one-time-code autocomplete, and a visible label.
- Ensure QR is rendered as an actual image, not by putting an `otpauth://` URI into an image source.

**Rationale:** MFA is a short, security-critical workflow. A step-by-step card reduces ambiguity and helps prevent accidental disclosure of the secret.

## 9. Authentication and access pages

### Sign-in — `/connexion`

The current product decision is Google-only admin authentication. The new mockup should therefore:

- Make Google the single primary sign-in action.
- Remove email/password fields and the “or” separator if they are not part of the supported admin flow.
- Explain that staff access is restricted and may require approval, if that approval workflow is active in the target environment.
- Provide clear loading, Google failure, unapproved-account, and API-unavailable states.
- Avoid implying that a successful Google identity alone grants admin privileges.

The current page file is [`connexion.vue`](../dashboard.tiloo.app/app/pages/connexion.vue).

### MFA verification — `/mfa-verification`

- Focus on one six-digit code field and one primary verification action.
- Show an explicit invalid/expired code message and preserve the return destination safely.
- Show loading without replacing the whole screen.
- Do not display proof tokens or internal authentication details.

The current page file is [`mfa-verification.vue`](../dashboard.tiloo.app/app/pages/mfa-verification.vue).

### Access denied — `/acces-refuse`

- State plainly that the account is not authorized for the admin console.
- Offer the supported next action (return to sign-in or contact the administrator).
- Do not disclose internal role names, permission rules, or account existence details unnecessarily.
- Do not hard-code a local parent-app URL in the final production design.

The current page file is [`acces-refuse.vue`](../dashboard.tiloo.app/app/pages/acces-refuse.vue).

## 10. Accessibility and responsive acceptance criteria

The Figma file and implementation should satisfy:

- Keyboard navigation reaches every control in logical order.
- Focus is clearly visible and not obscured by sticky headers, dialogs, or drawers.
- Page title is the single H1; sections use ordered H2/H3 headings.
- Inputs have persistent labels; placeholders are examples, not labels.
- Icon-only controls have accessible names.
- Dialogs have a title, close control, keyboard focus handling, and return focus to the trigger.
- Statuses use text plus color/icon, not color alone.
- Text and component contrast meets WCAG 2.2 AA.
- Reduced-motion preference disables shimmer/transition motion that is not essential.
- Layouts remain usable at 200% zoom and on the representative mobile frame.
- Tables preserve all important data and actions at narrow widths through an intentional mobile pattern.

## 11. Figma deliverables

The designer should deliver:

1. **Foundations page**
   - Color styles, typography, spacing, radius, shadow, icon rules, and status tokens.
2. **Components page**
   - Buttons, text fields, selects, chips, tables, KPI tiles, status rows, skeletons, empty/error states, dialogs, detail panels, sidebar, and mobile drawer.
3. **Desktop frames (1440 × 900)**
   - Application shell
   - Vue d’ensemble
   - Supervision
   - Familles et appareils
   - Équipe et habilitations
   - Contenus éducatifs
   - Sites et applications
   - Support
   - Conformité et RGPD
   - Audit et sécurité
   - MFA
   - Sign-in and MFA verification
4. **Responsive frames**
   - At minimum: Vue d’ensemble, a table/list page, a detail-panel page, and one dialog at 1024 × 768 and 390 × 844.
5. **State variants**
   - Initial skeleton loading
   - Refreshing with existing data
   - Empty result
   - Error with retry
   - Normal populated state
   - Disabled/restricted action
   - Destructive confirmation
6. **Prototype flows**
   - Sign-in → dashboard
   - Sign-in → MFA challenge → intended page
   - Family search → justification/access grant → family detail
   - Open ticket → reply/internal note
   - Compliance request → identity gate → confirmation
   - Invite admin or publish content → success state
7. **Developer annotations**
   - Component names and variants
   - Responsive behavior and breakpoints
   - Data needed for each field
   - Permission requirements for each action
   - Loading/error/empty state rules
   - Whether an element is static, interactive, or API-dependent

## 12. Developer implementation rules

- Preserve current endpoints, request/response shapes, routes, authentication, MFA, RBAC, and audit behavior.
- Treat the Figma design as a presentation and information-architecture specification, not permission to invent backend fields.
- Use shared components for repeated visual patterns; do not create near-identical page-specific buttons, badges, tables, or skeletons.
- Keep server errors visible as safe, human-readable messages. Never swallow errors or show a success-shaped fallback.
- Do not log or render access tokens, MFA proofs, secrets, or database credentials.
- Keep child and family information out of aggregated overview surfaces.
- Keep destructive operations confirmable and permission-gated.
- Preserve functional behavior when replacing cards with tables, drawers, or responsive row layouts.
- Add visual states to the component library before implementing each module, so pages remain consistent.

## 13. Definition of design acceptance

The redesign is ready for full-stack implementation when:

- All current admin modules and auth/access pages have a consistent visual language.
- The sidebar hierarchy matches Section 4 and does not expose unauthorized navigation.
- Every page has normal, skeleton, empty, error, and relevant action states.
- Sensitive workflows make access controls, identity gates, auditability, and destructive consequences clear.
- Desktop, tablet, and mobile behavior is specified rather than left to developer guesswork.
- All displayed fields and actions are backed by current API behavior or explicitly marked as requiring a product/API decision.
- The Figma prototype can be followed without relying on undocumented assumptions.
