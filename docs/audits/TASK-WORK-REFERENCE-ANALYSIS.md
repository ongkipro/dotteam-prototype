# DotTeam — Task & Work Studio V1 Reference Analysis

**Date:** 2026-12-15  
**Reference Directory:** `/home/fantastico/Projects/dotteam-design-prototype/references/task-work-v1/`  
**Source PDF:** `DotTeam-Task-Work-Studio-V1.pdf` (44 pages, SHA-256 `b549b0bf14a5b2d4e56bd7c1efb013f590168c2c3aa9f3b1f2172af71ee3a3dc`)  
**Extracted Text:** `pages.txt` (2,906 lines, SHA-256 `c7a4fa9353906c0c5383c6dc14f0c05ad2b25715bb0dff3c76fab733331c3bd0`)  
**Rendered PNGs:** `pages/page-01.png` through `pages/page-44.png` (44/44 files, `1920 x 1200` RGB)

---

## 1. Inspection Completeness & Reliability Assessment

- **Text extraction (`pages.txt`):** **44/44 pages read in full** (lines 1–2906).
- **Visual inspection (`pages/page-01.png` .. `page-44.png`):** **44/44 PNGs visually inspected** at full `1920 x 1200` resolution.
- **Inspection reliability:** Every rendered page is sharp, high-contrast, and fully legible; **zero pages failed rendering or could not be inspected**.
- **Explicit non-visual / storyboard limitations identified during inspection:**
  1. **Storyboard-only comparison/contract frames (10 pages):** Pages `01`, `02`, `03`, `19`, `27`, `29`, `31`, `34`, `38`, `41`, `43`, `44` render architectural diagrams, side-by-side Before/After cards, matrices, or contracts outside the live application shell. They specify domain rules and micro-states rather than literal full-page shell chrome.
  2. **No interactive transition timing / focus choreography shown in static PDF:** Keyboard focus order, ESC stacking, focus-trap restoration, and narrow `320px` wrapping cannot be observed directly from static `1920 x 1200` frames and must inherit DotTeam Rev 2.1's verified accessibility/focus engine and `ui-audit` (`320,390,768,1024,1440`) validation.
  3. **English-only reference frames:** All 44 PDF pages are authored in English only; Indonesian-English hybrid copy (`id-ID`) is not illustrated in the PDF and must be derived consistently with DotTeam's Rev 2.1 `I18N` dictionary and DEC-009 hybrid terminology rules.
  4. **Exact CSS pixel dimensions / contrast values:** The PDF confirms visual hierarchy, color palette (`#4F46E5` indigo primary, white-first canvas, soft semantic tints), and card structure, while exact WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` control borders), `>= 0.75rem` minimum font size, and `>= 44px` touch targets must follow Rev 2.1's verified design tokens (`--border-control: #7C8CA3`, `--text-muted: #596A82`, `rem` typography).

---

## 2. Complete 44-Page Reference Map

| Pages | Lifecycle Stage | Screens / Patterns Covered | Core Invariants & Visual Notes |
|---|---|---|---|
| `01–03` | Foundation & Fixture | Cover (`01`), IA / Shared domain model (`02`), Lifecycle guide & 8-task fixture (`03`) | Single task ID across all views; 6 canonical statuses (`Backlog`, `Ready`, `In progress`, `In review`, `Done`, `Canceled`); orthogonal `Blocked` flag; Northstar remains `50/100` verified points until separate milestone approval; `As of 15 Dec 2026`. |
| `04–10` | Work Views | My Work UI-05 (`04`), All Tasks list (`05`), 6-column Kanban Board (`06`), Drag-as-transition-request (`07`), Attio-style configurable Table & inline edit (`08`), Week Calendar + Overdue/Unscheduled sidebar (`09`), Saved Views builder (`10`) | Same 8 scoped records rendered across 6 view tabs (`My Work`, `All Tasks`, `Board`, `Table`, `Calendar`, `Saved Views`, plus `Review Queue` tab); drag/drop is a transition request that validates gates and rejects invalid moves cleanly (`NSC-021` blocked, `NSC-026` unmet dep); unscheduled tasks (`NSC-030`) stay outside calendar day cells; saved views store filters/sort/columns only (never bypass permissions). |
| `11–15` | Edit, Create, Triage, Assign | Inline priority/date edit with revision preview `r4 -> r5` (`11`), Quick Capture modal (`12`), Detailed task form (`13`), Unassigned Task Triage (`14`), Assignment vs Collaborators (`15`) | Optimistic revision check (`r4 -> r5`); quick capture creates `Backlog` task without silent `Done`; detailed form requires scope, priority, and acceptance criteria; unassigned task (`NSC-030`) remains `Backlog`; exactly one accountable human assignee distinct from collaborators/watchers. |
| `16–23` | Execute, Detail, Dependencies, Subtasks, Evidence | Active required blocker `BL-021` (`16`), Plane-inspired contextual side-peek UI-06 (`17`), Finish-to-start dependencies & cycle rejection (`18`), Blocker resolution separate from review (`19`), Accepted prerequisite unlocks `NSC-026` Start work (`20`), Full Task Detail `NSC-026` (`21`), Subtasks & checklist-to-child conversion (`22`), Versioned evidence attachments (`23`) | Side peek preserves list filters & scroll; finish-to-start dependency graph rejects cycles and cross-scope links; resolving `BL-021` requires redacted evidence (`EV-ACC-r1`) and does NOT auto-complete `NSC-021`; checklist completion does NOT auto-mark task `Done`; converting checklist item creates real child task (`NSC-032`) with linked criterion (no double count); failed upload (`screen-recording.mp4`) stays visible and excluded from valid evidence count. |
| `24–29` | Submit, Review, Audit, Reopen | Submit pinned revision `RV-DEV-02` (`24`), Scoped Reviewer Queue for Nadia (`25`), Approve / Request changes (`26`), Alternative outcomes preserving history (`27`), Append-only Task Activity timeline (`28`), Separate milestone verification `50% -> 80%` vs Reopen accepted task (`29`) | Submission pins exact task revision (`r6`), evidence (`EV-DEV-r2`), criteria (`r1`), and baseline (`b1/50%`); no self-approval; Reviewer Queue is scoped exclusively to Nadia's grants; both `Request changes` (`In progress`) and `Accept task` (`Done`) keep Northstar at **50%** verified progress; milestone verification to **80%** is a separate authorized action; reopen requires mandatory reason and preserves original acceptance receipt. |
| `30–36` | Dynamic Structure & Expansion | Within-project move & milestone relink (`30`), Cross-project move `NSC-030` (`31`), Task templates & safe cloning (`32`), Typed custom fields by department (`33`), Custom status labels mapped to canonical classes (`34`), Cross-department Marketing task `MKT-014` (`35`), Recurring task templates (`36`) | Move keeps opaque task ID stable, previews grant/dependency impact, never awards milestone credit by relinking; template clone starts in `Backlog` and NEVER copies completion, private attachments, actual dates, or historic approvals; custom fields are versioned/typed and never replace canonical status/priority/currency/grants; custom status labels always map to canonical classes (`Blocked` stays independent); recurring templates deduplicate by occurrence key (`REC-KRT-01 / YYYY-MM-DD`) and edits affect future occurrences only. |
| `37–40` | Management & Optional Candidates | Bulk priority update with partial/conflict results (`37`), Cancel vs Archive retention (`38`), Scoped AI Agent delegation draft (`39`), Assignment counts vs explicit `Unknown` time/capacity/utilization (`40`) | Bulk update previews scope and reports per-record `Applied` / `No change needed` / `Revision conflict`; `Canceled` (canonical execution status) is separate from `Archived` (read-only visibility) and neither deletes evidence; AI delegation retains human accountable owner and outputs draft/evidence only (no self-approve/deploy/spend); workload shows honest task counts per status while keeping unconfigured estimates, actual time, availability, and utilization as explicit `Unknown` / `Not configured`. |
| `41–44` | Quality, Responsive, Failure States, Contract | Action authority permission matrix (`41`), Tablet compact rail/list + Mobile 5-tab & full-page detail (`42`), 6 failure/alternate states (`43`), Implementation contract `TW-01..TW-07` (`44`) | Action matrix enforces Assignee vs Project Manager vs Reviewer vs Unrelated user; revoked grants purge cached titles/attachments; responsive layout uses compact list + sheet on Tablet and touch-first groups (`Overdue`/`Today`/`Upcoming`) + `44px` controls + full-page detail + status menu fallback on Mobile; 6 explicit failure states (`Empty`, `Access removed`, `Save conflict`, `Offline draft`, `Upload failed`, `Rejected transition`); acceptance checks `TW-01..TW-07` trace to canonical `AC-03, 05, 14, 16, 17`. |

---

## 3. Reference Visual & Design Guardrails (Deviations to Correct During Implementation)

Visual inspection of all 44 PNGs revealed **6 concrete guardrails** where the PDF storyboard diverges from canonical DotTeam specifications (`DEC-009`, `docs/spec/03-design-system.md`, `docs/spec/11-apple-design-review.md`, `ui-audit`) or internal PDF invariants:

1. **Dual solid primary indigo buttons on 5 pages (HIGH — Visual Discipline):**
   - `page-04.png` (`+ New task` + `Open blocked task`), `page-08.png` (`+ New task` + `Save view settings`), `page-10.png` (`+ New task` + `Save personal view`), `page-12.png` (`+ New task` behind modal + `Create task` inside modal — acceptable when modal dims backdrop, but avoid concurrent viewport primaries), and `page-17.png` (`+ New task` + `Later: full detail` in peek drawer).
   - **Rule for implementation:** Enforce DotTeam's single-primary-CTA rule per active viewport (`docs/spec/03-design-system.md`). When a contextual drawer/editor is open or a hero card has an action, keep only one solid indigo `.btn-primary` in the primary action focus and render competing triggers as `.btn-secondary`.
2. **Inconsistent `Blocked` status slot on 2 pages (HIGH — Domain Semantic Precision):**
   - `page-04.png` (`My Work` list) and `page-42.png` (Tablet & Mobile list cards) display `Blocked` in place of `In progress` on `NSC-021`, whereas `page-05.png`, `page-06.png`, `page-16.png`, and `page-42.png` (Mobile full-page detail) accurately render `In progress` + orthogonal `Blocked` badge.
   - **Rule for implementation:** ALWAYS show the canonical execution status (`In progress`) alongside an orthogonal `Blocked` tag (`data-blocked="true"`) on every list, card, table, and mobile row — never replace execution status with `Blocked`.
3. **Fake iOS status bar (`9:41`, `100%`) in `page-42.png` Mobile frames (HIGH — Canonical Apple Review Rule):**
   - `docs/spec/11-apple-design-review.md` and `design/refs/README.md` explicitly forbid fake OS status bars in web prototypes.
   - **Rule for implementation:** Do NOT render fake clock/battery bars; reuse Rev 2.1's existing `.top-header` + `.mobile-tabbar` shell.
4. **Sidebar chrome divergence (MEDIUM — Shell Continuity):**
   - PDF pages render a 10-item full-product sidebar (`Overview`, `My Work`, `Inbox`, `Projects`, `Updates`, `Teams`, `Calendar`, `Knowledge`, `Reports`, `Settings`) with a `Demo workspace` switcher box, whereas Rev 2.1 uses role-scoped `Workspace` (`Dashboard`, `Projects`) + `Deferred · Post-A1B` (which already contains `My Work`, `Inbox`, `Client Journey`, `Finance`, `Cash Flow`, `Assets`, `Team`, `Settings`) + `.proto-bar` (Owner/Member, EN/ID, Fixture).
   - **Rule for implementation:** Keep Rev 2.1's approved sidebar, persona footer, and `.proto-bar`. Promote `My Work` (`navMyWork` / `tabWork`) from `Deferred` into active `Workspace` navigation. Keep post-A2 modules honestly marked as `Deferred`.
5. **Unchecked `Evidence and review history` clone checkbox on `page-32.png` (MEDIUM — Security/Audit Invariant):**
   - `page-32.png` renders `Evidence and review history` as a normal unchecked checkbox, while the page invariant explicitly states *"Never copy completion, private attachments, actual dates or historic approvals."*
   - **Rule for implementation (Batch E):** Render that exclusion as a locked/disabled notice (never toggleable to checked).
6. **Illustrative Batch E Marketing project `Campaign Pilot` (`MKT-014`) on `page-35.png` (LOW — Fixture Scope):**
   - `Campaign Pilot` does not exist in A1b `INITIAL_PROJECTS` (`Northstar`, `Karta`, `Sora`, `Vela`, `Lumen`, `BumiPay`). Keep it strictly scoped to Batch E optional cross-department demo mode so A1b/A2 portfolio totals (`6` Owner / `4` Member projects, `56%` scored avg) remain intact.

---

## 4. Comparison Against Existing A1b Rev 2.1 Prototype

### A. Reusable Existing Components & Tokens (Reuse Directly)

| Prototype Asset (`dotteam-a1b.html`) | Reuse in Task & Work Studio |
|---|---|
| `:root` CSS design tokens (`--primary: #4F46E5`, `--canvas`, `--surface`, `--border-decorative`, `--border-control: #7C8CA3`, `--text-primary/secondary/muted`, semantic accents & tints, `rem` typography, `--radius-*`, `--shadow-*`) | Foundation for all Work views, badges, priority pills, Kanban columns, drawers, and modals without redefining colors or contrast ratios. |
| App shell (`renderSidebar`, `renderHeader`, `renderProtoBar`, `renderMobileTabbar`, `renderMobileControlsSheet`) | Shared across `overview`, `projects`, and new `work` screen. `navMyWork` (L4587) and mobile `tabWork` (L4739) already exist in the exact canonical positions (`Home | Work | Projects | Inbox | More`). |
| State & feedback primitives (`renderStateBanners`, `renderLoadingSkeleton`, `renderAccessDeniedState`, `renderEmptyWorkspaceState`, `renderPartialFailureBox`, `showToast`, `.status-badge`, `.team-pill`, `.btn-*`, `.segmented`) | Reuse for Work alternate states (Page 43) and toolbar controls. |
| Accessibility & focus engine (`captureTriggerSelector`, `restoreFocusToSelector`, `getFocusableElements`, `getActiveFocusTrapContainer`, `handleFocusTrapTab`, `handleEscape`) | Reuse for Task Peek drawer, Task Detail overlay, Quick Capture modal, Review decision dialogs, and Move/Clone confirmation modals. |
| Pure core utilities (`I18N`, `t`, `loc`, `esc`, `formatLocaleDate`, `formatLocaleNumber`, `TEAMS`, `MEMBER_SCOPED_TEAMS`, `isProjectAuthorized`, `getVisibleProjects`, `computeProjectProgress`) | Shared across Overview, Projects, and Work so project progress (`Northstar 50%`), authorization, and EN/ID formatting stay single-source-of-truth. |
| Inline SVG `ICONS` map | Reuse existing icons (`work`, `projects`, `list`, `cards`, `search`, `plus`, `x`, `lock`, `on_track`, `at_risk`, `off_track`, `unknown`, `checkSmall`) and add minimal lightweight SVG paths only for new work icons (e.g., `board`, `table`, `calendar`, `link`, `shield`, `clock`, `upload`). |

### B. Existing Components Requiring Safe Extension

| Component / Function | Current Limitation in Rev 2.1 | Safe Extension Strategy |
|---|---|---|
| `state.screen` + `renderHeader()` + `renderMainWorkspace()` | Binary ternary (`'overview'` vs `'projects'`) across 12 locations. | Extend to screen registry `'overview' | 'projects' | 'work'` (with `state.workView: 'my_work' | 'all_tasks' | 'board' | 'table' | 'calendar' | 'saved_views' | 'review_queue'`). |
| `renderSidebar()` + `renderMobileTabbar()` | `navMyWork` and `tabWork` currently trigger `deferred-module`. | Promote `My Work` / `Work` to active `data-action="nav" data-screen="work"` with scoped open-task count badge; keep `Inbox`, `Finance`, etc. deferred. |
| `#detail-panel-root` + `renderDetailPanel()` + `closeDetailAndRestoreFocus()` | Hardcoded exclusively to `state.selectedProjectId`. | Generalize to `state.activeDetail: { kind: 'project' | 'task', id: string, mode?: 'peek' | 'full' } | null` while keeping `state.selectedProjectId` synchronized for backward compatibility with `sanitizeStateForRole` and existing Rev 2.1 tests. |
| `sanitizeStateForRole(state, nextRole, overrides)` | Clears restricted `selectedProjectId`, search, teamFilter, createDraft, toast. | Extend to also sanitize `selectedTaskId` / `activeDetail` when kind is `'task'`, clear work search/filters/drafts/saved-view overrides on role switch, and clear unauthorized review queue selections. |
| `DEMO_CAPABILITIES` + `getRoleCapabilities()` | Only defines `canCreateProject` and `permittedTeams`. | Extend cleanly with task/work capabilities (`canCreateTask`, `canAssignTask`, `canApproveReview`, `canManageStructure`, `actorId`) without breaking existing `canCreateProject`/`getPermittedTeams` signatures. |
| `renderMemberOverview()` (UI-01 Member) | Reads `state.memberTasks` and shows `Open Task` as deferred action. | Connect Member Overview directly to the unified `state.tasks` store and let clicking the next-work CTA or any task row deep-link straight into `screen: 'work'` with Task Detail (`UI-06`) open. |
| `renderDetailBodyContent()` (UI-02 Project Detail) | Displays project milestones, updates, and blockers; no linked task list. | Add a compact scoped linked-task count/jump link (`Open project tasks in Work`) without altering milestone read-only verification rules. |
| `simState` fixture menu (`renderProtoBar`) | 8 A1b fixtures (`normal`, `loading`, `empty`, `no_results`, `unknown_data`, `stale`, `partial_failure`, `access_denied`). | Map all 8 existing fixtures onto Work views AND support Work-specific failure simulations (`save_conflict`, `upload_failed`, `rejected_transition` from Page 43) via contextual triggers or fixture submenu without breaking the 8 A1b fixture tests. |

### C. New Components Required (Staged Across Batches A–E)

- **Batch A:** Work sub-navigation tab bar (`My Work`, `All Tasks`, plus staged tabs), `My Work` grouped list (`Overdue` / `Today` / `Upcoming` + status/blocker/priority badges), `All Tasks` scoped filterable list, `Task Side-Peek Drawer (UI-06)` with full-page detail mode toggle, `PriorityBadge (P0–P3)`, `TaskStatusBadge` (6 canonical classes), orthogonal `BlockedChip`.
- **Batch B:** `QuickCaptureModal` (Page 12), `DetailedTaskFormModal` (Page 13), `InlineEditPopover` with revision preview `rN -> rN+1` (Page 11), `UnassignedTriageBar` (Page 14), `AssigneeCollaboratorPicker` (Page 15), `KanbanBoardView` (6 canonical columns + keyboard/menu transition fallback + drag-as-transition-request validator, Pages 06–07), `ConfigurableTaskTableView` (Attio-style column toggles + inline edits, Page 08).
- **Batch C:** `DependencyEditorPanel` with DFS cycle detection & scope validation (Page 18), `BlockerDetailAndResolutionPanel` with redacted evidence reference (Pages 16, 19), `PreStartReadinessCard` (Page 20), `EvidenceAttachmentsPanel` (`Available` / `Uploading` / `Failed` states, Page 23), `SubmitReviewModal` with pinned revision snapshot (Page 24), `ScopedReviewQueueView` + `ReviewDecisionPanel` (`Approve` / `Request changes`, no self-approval, Pages 25–27), `TaskActivityTimeline` (append-only audit trail, Page 28), `ReopenTaskModal` + separate read-only `MilestoneVerificationBoundaryCard` (Page 29), `PermissionMatrixInspector` / scope-guard checks (Page 41).
- **Batch D:** `WeekCalendarView` + `Overdue / Unscheduled` side rail (Page 09), `SavedViewsBar & Builder` (Page 10), `SubtasksAndChecklistConverter` (`checklist item -> linked child task` with cycle/scope checks, Page 22), `MoveTaskModal` with within-project & cross-project impact preview (Pages 30–31), `CancelArchiveRetentionDialog` (Page 38).
- **Batch E:** `TaskTemplatesGallery` + safe clone preview (Page 32), `CustomFieldsManager` (versioned typed fields, Page 33), `CustomStatusMappingEditor` (mapped to canonical classes, Page 34), `CrossDepartmentMarketingDemo` (`MKT-014`, Page 35), `RecurringTaskScheduleEditor` (occurrence key deduplication, Page 36), `BulkUpdatePreviewAndResultsPanel` (Page 37), `ScopedAgentDelegationDraftPanel` (Page 39), `WorkloadCountAndUnknownTimePanel` (Page 40).

---

## 5. Fixture & Domain Conflict Analysis

### Conflict 1 (HIGH — Reconcilable): Existing 5-Task Fixture vs PDF 8-Task Fixture

| Dimension | Existing Rev 2.1 (`dotteam-a1b.html`) | PDF Task & Work Studio V1 (`page-03.png`) | Alignment / Conflict |
|---|---|---|---|
| Personas | Owner = `Nadia Kusuma (NK)`, Member = `Raka Pratama (RP)`, plus `Dimas Hartono`, `Clara Tan`, `Sinta Wijaya` | Assignee = `Raka Pratama (RP)`, Reviewer = `Nadia Kusuma (NK)` | **100% MATCH** |
| Shared Projects | `prj_northstar` (`NSC-26`, 50/100 verified pts), `prj_karta` (`KLP-14`), `prj_sora` (`SMR-08`, engineering team included), `prj_vela`, `prj_lumen`, `prj_bumipay` (Owner-only) | `Northstar Commerce` (50/100 verified pts), `Karta Logistics`, `Sora Mobility` (+ Page 35 Batch E `Campaign Pilot`) | **MATCH** (A1b projects already cover all A–D tasks; `prj_bumipay` gives us a built-in restricted project for cross-role leakage testing!) |
| Reference Date (`asOf`) | Implicit `2026-12-16` (`tsk_2.due = "Today, 17:00"`, `dueIso = "2026-12-16"`) | Explicit `As of 15 Dec 2026` (`NSC-020` 12 Dec = Overdue, `NSC-021` 15 Dec = Today, `KRT-008` 16 Dec = Upcoming) | **1-day drift** — standardize Work `asOf = '2026-12-15'` (matches Northstar milestone `16 Dec` = tomorrow) and update Overview date copy accordingly. |
| Task Records | 5 Raka tasks: `tsk_2` (P1 `in_progress`), `tsk_1` (P0 `in_progress` + `blocked`), `tsk_3` (P2 `ready`), `tsk_4` (P2 `in_review`), `tsk_5` (P1 `done`) | 8 tasks (7 Raka + 1 Unassigned): `NSC-020` (P1 `ready`, 12 Dec), `NSC-021` (P0 `in_progress` + `blocked` `BL-021`, 15 Dec), `KRT-008` (P1 `ready`, 16 Dec), `NSC-026` (P1 `backlog`, dep `NSC-021`, 16 Dec), `NSC-025` (P1 `backlog`, 18 Dec), `SRA-014` (P2 `in_review`, 19 Dec), `KRT-006` (P3 `done`, 10 Dec), `NSC-030` (P2 `backlog`, Unassigned, Unscheduled) | **CONFLICT** with `src/logic/dotteam-core.test.ts` Test 7, which hardcodes `core.INITIAL_MEMBER_TASKS` expecting `nextTask.id === 'tsk_2'`, `actionable.length === 2`, `blocked.length === 1`, `inReview.length === 1`, `completed.length === 1`. |
| `Backlog` eligibility in `getNextEligibleTask()` | Currently treats `backlog` as `actionable` (`!tk.blocked && tk.status !== 'in_review'`) | PDF Pages 17 & 20 explicitly state **`Backlog` is NOT eligible to start** (`Ready` / `In progress` only) | **SEMANTIC GAP** — must refine `getNextEligibleTask()` so `backlog` (and unmet dependencies) are excluded from immediate `actionable` next-work selection! |

**Recommended Resolution (Single Source of Truth — Zero Duplicate Stores):**
1. Adopt ONE canonical `INITIAL_TASKS` store in `DotTeamCore` built on the 8 PDF-aligned records (`NSC-020`..`NSC-030`) **plus** 1–2 Owner-scoped tasks on `prj_bumipay` (e.g., `BPT-012` assigned to Nadia) specifically to verify Owner-vs-Member task scope isolation and zero metadata leakage on role switch.
2. Derive `getMemberTasks(tasks, actorId)` dynamically from `state.tasks` so UI-01 Member Overview and UI-05 My Work always show identical counts, statuses, and next-work picks.
3. Refine `getNextEligibleTask(tasks)` to exclude `done`, `canceled`, `backlog`, and tasks with unmet required dependencies from `actionable` — on Raka's 7 tasks (`NSC-020` Ready overdue, `KRT-008` Ready, `NSC-021` In Progress + Blocked, `NSC-026` Backlog dep, `NSC-025` Backlog, `SRA-014` In Review, `KRT-006` Done), `actionable` is `['NSC-020', 'KRT-008']` (**length 2**!), `blocked` is `['NSC-021']` (**length 1**!), `inReview` is `['SRA-014']` (**length 1**!), `completed` is `['KRT-006']` (**length 1**!), and `backlog` is `['NSC-026', 'NSC-025']` (**length 2**). Notice how clean that is!
4. Keep `backup/rev2-original/dotteam-core.test.ts` preserved untouched, and in Batch A either:
   - **(Recommended)** Update Test 7 in `src/logic/dotteam-core.test.ts` to assert against the unified canonical `INITIAL_TASKS` fixture (`nextTask.code === 'NSC-020'`), OR
   - If the owner mandates zero edits to `src/logic/dotteam-core.test.ts`, explicitly review before Batch A coding — do NOT create a second hidden task database.

### Conflict 2 (MEDIUM): Localization Requirements (EN + Indonesian-English Hybrid)

- The PDF contains ~220+ new UI strings exclusively in English (view tabs, task statuses, priority labels, blocker/dependency messages, review actions, failure states, empty/reopen/move/clone dialogs).
- DotTeam's unit Test 11 enforces **100% key parity** between `I18N.en` and `I18N.id`, plus natural Indonesian-English hybrid conventions (keep familiar technical terms: `Dashboard`, `Project`, `Task`, `Review`, `Progress`, `Milestone`, `Workflow`, `Inbox`, `Settings`, `My Work`, `Board`, `Table`, `Calendar`, `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, `Canceled`, `Blocked`, `Subtask`; localize surrounding verbs, explanations, helper messages, dates, and numbers via `Intl`).
- Verify `health_off_track` (`Off track` / `Melenceng`) stays semantically distinct from `blockedTag` (`Blocked` / `Terblokir`) and canonical statuses in both locales.

### Conflict 3 (MEDIUM): Permission & Domain Invariants to Enforce Across Batches A–E

1. **Canonical 6 task statuses are immutable:** `backlog`, `ready`, `in_progress`, `in_review`, `done`, `canceled`.
2. **`blocked` is an independent boolean + structured blocker record (`BL-*`):** Never a status column or status replacement; clearing a blocker never auto-completes a task.
3. **Independent milestone verification:** Accepting/completing any task (`NSC-026 -> Done`) MUST leave Northstar Commerce at **50% (50/100 pts)**. Milestone verification (`50% -> 80%`) remains an explicit, separate authorized workflow.
4. **No self-approval:** An actor who is the task assignee/submitter cannot approve their own review request (`RV-*`); switching between `Member (Raka)` and `Owner (Nadia)` in `.proto-bar` provides realistic two-actor verification without adding complex auth.
5. **Pinned revision & optimistic concurrency:** Edits increment `task.revision` (`r1 -> r2`); review submissions pin `{ taskRevision, evidenceRevision, criteriaRevision, baselineId }`; stale edits trigger `Save conflict` without silent overwrite.
6. **Fail-closed scope isolation:** Restricted tasks (e.g., on Owner-only `prj_bumipay`) never appear in Member search, counts, filters, Kanban, Calendar, Review Queue, or error messages. Role switch immediately clears restricted detail panels, drafts, search queries, and cached references.
7. **Honest unknown metrics:** Unconfigured estimates, actual time, availability, and utilization display `Unknown` / `Not configured` — never fabricated percentages or employee performance scores.
