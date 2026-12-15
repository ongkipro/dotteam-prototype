# DotTeam A1b — Revision 2 Verification Report

**Scope:** UI-01 (Workspace Overview — Owner & Member) and UI-02 (Project Directory & Contextual Detail Panel)  
**Primary Artifact:** `/dotteam-a1b.html` (single source of truth imported via `?raw` in `/src/App.tsx` and mirrored to `/dist/dotteam-a1b.html`)  
**Unit Test Suite:** `/src/logic/dotteam-core.test.ts`

---

## 1. Revision 2 Improvements Implemented

### Business Logic & Scope Integrity
- **Capability-Gated Project Creation:** Enabled project creation for the Owner demo role via an explicit capability check (`canCreateProject(role, overrides)`) and permitted-team validation (`getPermittedTeams`), avoiding permanently hardcoded production role rules. Default Member role is not granted creation access (`open-create-modal` absent in Member UI).
- **Read-Only Milestone Verification & Deferred Workflows:** Removed direct milestone approval toggles and direct task completion checkboxes (`input[type="checkbox"]` count = `0`). `Submit for review`, `Mark reviewed`, and `Resolve blocker` remain explicitly labeled as `Deferred` and open an informational modal explaining that evidence-backed workflows are outside A1b scope rather than simulating approvals.
- **Role Scope Sanitization:** Switching `Owner → Member` immediately sanitizes active view state via `sanitizeStateForRole`, closing any open restricted project detail panel (e.g., `BumiPay Treasury Ops`, outside Member's participating team scope) with zero restricted project leakage in the rendered DOM.
- **Honest Progress & Task Eligibility:** Verified milestone progress (`50/100 approved pts` = `50%`), explicit `Unknown` handling when baseline/basis is missing (never inventing a percentage), recurring retainer period KPIs, `getNextEligibleTask` prioritization (actionable over blocked and in-review, excluding done/canceled), and strictly chronological `sortMilestonesByDate` ordering on Overview.

### Visual Hierarchy, Proportions & Responsive Craft
- **Approved Design Foundation Preserved:** White-first canvas (`#FFFFFF`), subtle surface (`#F8FAFC`), Indigo primary (`#4F46E5`), indigo-only progress bars paired with purposeful team/health accents and compact category icons.
- **Decisions-First Owner Overview & Distinct Member Overview:** Promoted the Owner `Decisions requiring attention` strip above summary metrics with clear kicker/title/subtitle hierarchy; separated Member Overview around `My workspace today`, `Next eligible task`, `Priorities and due dates` (`P0–P3` + `Blocked`), `Daily check-in`, and `Active blockers`.
- **Single-Line Prototype Bar & Visual Polish:** Fixed `.proto-bar` / `.proto-bar-controls` layout so desktop (`1024px`, `1440px`) and tablet (`768px`) controls remain on a single compact strip (`47–49px` tall). Fixed mobile `.decision-strip-main` vertical stacking at `<768px` and stacked right-rail action buttons on Member Overview's `Active blockers` rows so titles retain full width.
- **Adaptive Detail Panel Modality:** Docked non-modal side region at `>=1440px` (`role="region"`, no `aria-modal`, no focus trap) transitioning cleanly to a focus-trapped modal overlay/full-screen dialog at `<1440px` (`role="dialog"`, `aria-modal="true"`).
- **Localization & Accessibility:** 100% key parity between English (`en`) and Indonesian-English hybrid (`id-ID`) dictionaries, localized ARIA labels, keyboard `Escape` dismissal with focus restoration to triggering buttons, and backdrop click scoping so clicking inner `<svg>` icons on modal/sheet close buttons always dismisses reliably.

---

## 2. Actual Verification Results

### Pure Logic Unit Tests (`node:test` via `tsx`)
Command: `npx --yes tsx --test src/logic/dotteam-core.test.ts`  
Result: **12 / 12 PASS** (`0` failures, `0` skipped)
1. `Northstar Commerce` calculates exact `50%` verified progress from approved milestone points.
2. Unknown progress project never invents a percentage when basis or baseline approval is missing.
3. Recurring retainer evaluates period-based KPIs rather than a one-time percentage.
4. Role scope separates Owner full portfolio from Member participating team scope.
5. `sanitizeStateForRole` clears restricted open project and modal state on `Owner → Member` switch.
6. Capability check gates project creation and validates permitted team without hardcoding production roles.
7. `getNextEligibleTask` excludes done/canceled tasks and prioritizes actionable over blocked and `in_review`.
8. `sortMilestonesByDate` orders upcoming milestones strictly chronologically by `dueIso`.
9. Project search, team filter, and health filter combine accurately.
10. Portfolio summary dynamically reflects total projects and excludes unknown and retainer projects from average.
11. EN and ID translation dictionaries have identical keys and required Indonesian hybrid phrases.
12. Locale formatters produce valid EN and ID dates and numbers.

### Live Browser Verification (Playwright Chromium against `http://localhost:3000`)
- **40 / 40 Baseline Layout Matrix Combinations PASSED** (`5` viewports: `320px`, `390px`, `768px`, `1024px`, `1440px` × `2` roles: `owner`, `member` × `2` languages: `en`, `id` × `2` screens: `overview`, `projects`):
  - `layoutFailureCount: 0` (zero horizontal page overflow `scrollWidth <= clientWidth + 1`, non-empty `<h1>` on every screen).
  - `.proto-bar` measured heights: `47px` (`768px`), `49px` (`1024px`), `47px` (`1440px`); hidden on mobile (`<768px`).
- **8 / 8 Alternate State Fixtures PASSED** (`normal`, `loading`, `empty`, `no_results`, `unknown_data`, `stale`, `partial_failure`, `access_denied`):
  - `fixtureFailureCount: 0`, zero overflow, meaningful content rendered across all fixtures.
- **8 / 8 Critical Regression Checks PASSED:**
  1. `createProjectCapability`: Owner created a project (`6 → 7` rows); Member sees `0` create triggers.
  2. `readOnlyAndDeferred`: `0` task/milestone checkboxes rendered; deferred action opens `.modal-card` and closes via `Escape`.
  3. `roleSanitization`: Opening `BumiPay Treasury Ops` as Owner then switching to Member closes `#detail-panel-root` (`0` open) and removes all restricted content from `<main>`.
  4. `chronologicalMilestones`: Rendered `data-milestone-due` sequence strictly ascending (`2026-12-16` → `2026-12-17` → `2026-12-18` → `2026-12-19` → `2026-12-21` → `2026-12-22`).
  5. `adaptiveDetailModality`: `role="region"` (no `aria-modal`) at `1440px`; `role="dialog"` + `aria-modal="true"` at `1024px`.
  6. `escapeAndFocusRestore`: Pressing `Escape` closes detail panel and restores `document.activeElement.id` to the exact triggering button ID.
  7. `mobileTouchAndSheetClose`: All `5` bottom tab bar targets measure `55px` (`>= 44px`); clicking the inner `<svg>` of `#mobile-controls-close` dismisses `.mobile-sheet`.
  8. `searchAndViewSwitch`: Searching `"Northstar"` narrows table to `1` row; switching to Cards renders `7` project cards cleanly.
- **Runtime Errors:** `0` console errors, `0` uncaught page errors.
- **Visual Screenshot Review:** Inspected rendered screenshots for Owner Overview (`1440px`, EN), Member Overview (`1440px`, EN), Project Directory + Docked Detail (`1440px`, EN), and Mobile Owner Overview (`390px`, ID).

### Build & Static Lint Checks
- `compile_applet`: Verified clean Vite production build.
- `lint_applet`: Verified zero TypeScript/lint errors.

---

## 3. Remaining Limitations & Explicitly `UNVERIFIED` Checks

- **`UNVERIFIED` — Repository-Specific `ui-audit` & `delivery-ledger` (TASK-010 / TASK-011):** DotTeam's internal repository-specific `ui-audit` CLI and delivery-ledger verification scripts are not present in this sandbox environment and were **not** executed. Do not treat this prototype review as official TASK-010/011 sign-off.
- **`UNVERIFIED` — Real Physical Devices & Assistive Technologies:** Browser checks ran in headless Chromium viewport emulation only; physical iOS Safari / Android Chrome touch physics, safe-area hardware insets, and live screen-reader traversal (VoiceOver, NVDA, JAWS) remain unverified.
- **`UNVERIFIED` — Real Backend, Authentication, & Production RBAC:** All records are synthetic in-memory client fixtures with no live network calls, database persistence, server-enforced authorization, or production security guarantees.
- **Out-of-Scope / Deferred Features (By Design in A1b):** Full task detail views, evidence-backed review/approval mutations (`Submit for review`, `Mark reviewed`, `Resolve blocker`), and post-A1b modules (`My Work`, `Inbox`, `Client Journey`, `Finance`, `Cash Flow`, `Assets`, `Team`, `Settings`) remain deferred stubs.
