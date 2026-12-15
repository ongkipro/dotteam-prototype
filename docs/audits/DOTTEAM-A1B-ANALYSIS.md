# DOTTEAM-A1B-ANALYSIS.md

## 1. PDF Comprehension

- **Pages analyzed**: All 10 pages of `DotTeam-A1b-Visual-Reference-Brief.pdf` (`DESIGN REVIEW / A1b / REVISION 2`, 15 Dec 2026) read visually and via OCR:
  - **01 Brief**: Scope locked (`UI-01 + UI-02 only`, standalone HTML, shared synthetic data). Priority: **(1) Behavior & role boundaries → (2) Design tokens & scope → (3) Visual targets → (4) Existing functionality & data**.
  - **02 Matrix**: One DotTeam language blending Linear (shell), monday.com (color), Attio (directory/detail), ClickUp (My Work/priorities), Apple HIG (craft/accessibility); Basecamp deferred.
  - **03–06 Screens**: Decision-first UI-01 Owner, assigned-work UI-01 Member, readable UI-02 Directory, scope-validated read-only UI-02 Detail.
  - **07–10 Shell, Contract, Corrections, Acceptance**: Adaptive breakpoints (`320–1440px`), color/indigo-bar/type contract, six P0/P1 fixes, hybrid Indonesian rules, 40-combination verification gate.
- **Visual references understood**: Side-by-side renders of `/dotteam-a1b.html` vs. earlier A1b candidate (`Pages 03, 05`, composition only; keep current data); current Member Desktop (`Page 04`), Detail Drawer (`Page 06`), Tablet `768px` / Mobile `390px` / Narrow `320px` (`Page 07`); Northstar fixture (`Page 08`) proving health (`At risk`) is independent of completion (indigo `#4F46E5` bar).
- **Missing / inaccessible content**: External repo artifacts on Page 10 (`DEC-009`, `spec 03`, `spec 04`, `design/refs/modules`, `report.json`, `TASK-010/011 ledger`, `ui-audit`) are outside this workspace. Page 02 `SOURCE` labels are static text without links/screenshots. Sub-10px labels in Pages 03/05 thumbnails are only partially legible.

---

## 2. Current Prototype Assessment

Audited against `/dotteam-a1b.html` and `/src/logic/dotteam-core.test.ts`:

- **Visual strengths**: White-first foundation (`#FFFFFF`/`#F8FAFC`), approved palette, radii (`6/8/12px`), `2px` focus ring, `prefers-reduced-motion`, distinct Owner/Member layouts, icon+label health badges, hairline containers, mobile rows/sheet, zero overflow (`320–1440px`).
- **Visual weaknesses**: Health-colored milestone bars (`green`/`amber`/`pink`) violate indigo-only completion; undersized type (`19px` page title, missing on UI-02 canvas; `13.5px` section; `22px` metric; `14px` mobile body); Owner Overview lacks freshness metadata and puts metrics above Decisions instead of a Decision strip first; no category icons; Directory List omits `riskReason`; tablet rail is `68px` (vs. `64px`).
- **UX & navigation issues**: Role/Lang/Fixture controls mix inside `.top-header`; modals, sheet, and overlay/mobile drawers lack a `Tab`/`Shift+Tab` focus trap (overlay uses `role="region"`); re-render resets `.main-scroll.scrollTop`; Priorities rows lack project links; tablet rail toggle is `40px` (`<44px`); `320px` search placeholder clips; 5 hardcoded English `aria-label`s; Indonesian drift (`Data mungkin tidak terbaru`, `Ciutkan sidebar`, `Terhambat` overloaded for `Blocked` and `Off track`).
- **Business logic issues**:
  - Owner → Member switch leaves restricted drawer/draft open; `.detail-header` and `aria-label` leak restricted name, client (`BumiPay Financial`), and code (`BPT-09`) before scope validation.
  - One-click `toggle-milestone` mutates Northstar `50% → 80%`.
  - Direct task completion (`toggle-task`); `nextTask` stays pinned when `done` and hardcodes `priorityHigh`; missing canonical task states, separate `Blocked` flag, and `P0–P3`.
  - `createProjectRecord()` produces unapproved `0%` instead of `Unknown`, couples `health`/`lifecycle` to `progressModel`, and allows Member to pick restricted teams.
  - `metricScopeOwner` hardcodes `"All 6 workspace projects"`; `"Verified progress: 56%"` implies org-wide completion; `Upcoming milestones` is unsorted (`Dec 16, 19, 22, 18, 17`).

---

## 3. Required Improvements

| Screen ID | Current Problem | Proposed Correction | PDF Page | Priority |
|---|---|---|---|---|
| UI-02 Detail / Shell | Role switch keeps restricted drawer/draft open; header & `aria-label` leak metadata. | Revalidate scope on role switch, clearing restricted state; show neutral denied panel with zero name/client/code. | 06, 09 | Critical |
| UI-02 Detail | One-click `toggle-milestone` flips Northstar `50% → 80%`. | Make verified milestones read-only; remove `toggle-milestone` and `toggleApproveHint`. | 06, 09 | Critical |
| UI-01 Member | Direct completion checkboxes; `done` task stays Next; hardcoded `High`; non-canonical states; no project link. | Use canonical states (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, `Canceled`), separate `Blocked`, `P0–P3`; remove direct completion; recompute next eligible task excluding `Done`/`Canceled` with blocker context; add project link per row; defer review mutations. | 04, 09 | Critical |
| UI-02 Create / Core | New milestone project shows unapproved `0%`; coupled fields; Member picks restricted team. | Require `baselineApproved: true` + valid weights before scoring (else `Unknown`); decouple lifecycle, health, progress; scope Member teams. | 09 | High |
| UI-01 Owner | Hardcoded `"All 6 workspace projects"`; ambiguous `"Verified progress: 56%"`. | Interpolate `{total}`; relabel 4th metric **Average of scored projects** with `{scored}/{unknown}/{retainer}` counts. | 09 | High |
| UI-01 / UI-02 / Detail | Milestone bars colored by health. | Use Indigo (`#4F46E5`) for all milestone bars; keep retainer KPIs (`#0F766E`) and `Unknown` distinct. | 03, 06, 08 | High |
| Shell / Modals / Detail | No modal/overlay focus trap; scroll resets; unsorted milestones. | Add `Tab`/`Shift+Tab` focus trap + dialog semantics on modals/sheets/overlay drawers; restore scroll & focus; sort by ISO `dueIso`. | 03, 05, 06, 09 | High |
| UI-01 Owner | No freshness strip; metrics precede Decisions; prototype controls in top header. | Add date/scope/period/freshness strip, `24px` title, and single indigo Decision strip **before** metrics; separate prototype bar. | 03, 08 | High |
| All Screens | Undersized type, missing UI-02 heading, 5 English `aria-label`s. | Apply `24/32`, `18/24`, `14/20`, mobile `16/24`, metric `28/36`; add `24px` UI-02 heading + metadata; localize all `aria-label`s. | 05, 07, 08, 10 | High |
| All Screens (ID) | `Data mungkin tidak terbaru`, `Ciutkan sidebar`, `Terhambat` overloaded. | Update to `Data belum diperbarui`, `Ringkas sidebar`, distinct `Status delivery` / `Blocked`; use `Intl` dates/numbers. | 10 | High |
| UI-01 / UI-02 | Text-only project names; Directory List omits `riskReason`. | Add `24px` category icons (wrap long names); show `riskReason` under health in Directory List and Mobile List. | 03, 05 | Medium |
| Shell (Tablet / 320px) | Tablet rail `68px`; rail toggle `40px`; `320px` placeholder clips. | Set rail to `64px`; enforce `44px` targets; tighten narrow search placeholder. | 07 | Low |

---

## 4. Design Implementation Plan

- **Layout & typography**: System font; Page `24/32`, Section `18/24`, Desktop `14/20`, Mobile `16/24`, Metadata `12–13/16–20`, Metric `28/36` (`tabular-nums`). Spacing `4–48px`; radii `6/8/12px`; `2px` focus ring. Separate prototype bar (`Role`, `Language`, `Fixture`, `Synthetic data · No live services`). Start UI-01/UI-02 with date/scope/period/freshness + `24px` title; place one Decision strip before Owner metrics.
- **Color & styling**: `#FFFFFF` canvas, `#F8FAFC` surface, `#F1F5F9` muted, `#E2E8F0` border, `#7C8CA3` control border, `#172033`/`#475569`/`#596A82` text, `#4F46E5` primary (`#4338CA` hover). Icon + label on health badges. **Indigo `#4F46E5` only for milestone bars**; teal `#0F766E` for retainer KPIs; dashed track for `Unknown`. Add `24px` category icons (`#2563EB`, `#7C3AED`, `#0F766E`, `#0E7490`, `#BE185D`), Directory List `riskReason`, read-only milestone evidence.
- **Desktop, tablet, mobile**:
  - `1440px+`: `240px` collapsible sidebar (`64px` collapsed), 4-col metrics, 7-col table, docked `440px` detail.
  - `1024–1439px`: `212px` sidebar, low-priority columns hidden, `420px` overlay modal detail with focus trap.
  - `768–1023px`: `64px` rail (`44px` toggle to `248px` overlay), 2×2 metrics, collapsed sublines, overlay detail (`min(440px, 86vw)`).
  - `390px / 320px`: `52px` header, 5-tab bar (`Home / Work / Projects / Inbox / More`, `Home`/`Projects` active, safe-area inset), `16/24` body/inputs, `44px` targets, stacked list, full-screen detail, controls sheet. Identical role scope across widths.
- **Localization (EN / ID hybrid)**: Single `I18N` map; keep English terms (`Dashboard, Project, Task, Workflow, Progress, Milestone, Review, Inbox, Settings`) and internal IDs/states. Enforce exact Indonesian mappings (`Buat project`, `Menunggu review`, `Tidak ada project yang sesuai filter`, `Data belum diperbarui`, `Ringkas sidebar`, distinct `Status delivery` vs. `Blocked`), localized `aria-label`s/errors, and `Intl` dates/numbers.

---

## 5. Validation Checklist

- **Functional**: Role switch clears restricted detail/draft and neutral denied panel leaks zero metadata; milestones stay read-only (`Northstar 50%`); canonical task states + separate `Blocked` + `P0–P3` + no direct completion + next eligible task excludes `Done`/`Canceled` + priority rows open detail; new milestone project starts `Unknown` with decoupled fields; dynamic owner counts + unambiguous scored average + ISO-sorted milestones; preserved filters & scroll; all 8 states work; unit tests pass; live preview matches `dotteam-a1b.html`.
- **Visual**: Indigo `#4F46E5` milestone bars independent of health; distinct retainer KPIs & `Unknown`; contract type scale (`24/32`, `18/24`, `14/20`, mobile `16/24`, metric `28/36`); Decision strip precedes metrics; separated prototype bar; category icons and Directory List `riskReason` visible.
- **Responsive**: All **40 combinations** (`2 screens × 2 roles × 2 languages × 5 widths: 320, 390, 768, 1024, 1440px`) show zero overflow and identical scope; `64px` tablet rail; 5 mobile tabs (`Home`/`Projects` active); clean `320px` fit.
- **Accessibility**: Full keyboard nav, `Tab`/`Shift+Tab` focus trap in modals/sheets/overlay drawers, `Esc` close, focus return; localized `aria-label`s/errors/dates; `>=44px` tablet/mobile targets; `2px` focus rings; verified contrast; `prefers-reduced-motion` honored.

---

## 6. Unresolved Questions & Limitations

1. **Member project creation**: UI-02 exposes `Create project` to Member (not barred in PDF); confirm whether to keep enabled (scoped to Member teams) or restrict to Owner/deferred.
2. **A1b review/decision toggles**: Confirm whether Owner `Mark reviewed` and Member `Submit for review`/`Mark resolved` should become deferred notices or remain mock toggles while milestones/tasks stay read-only.
3. **Inaccessible repo specs**: External files (`DEC-009`, `spec 03/04`, `TASK-010/011 ledger`, `ui-audit`) are unavailable here; analysis relies strictly on the 10-page PDF and workspace files.
4. **No code modified**: No application source files were altered, built, or audited in this turn.
