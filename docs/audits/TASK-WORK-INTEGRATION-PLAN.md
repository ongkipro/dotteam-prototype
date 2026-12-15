# DotTeam — Task & Work Studio V1 Modular Integration Plan

**Date:** 2026-12-15  
**Workspace:** `/home/fantastico/Projects/dotteam-design-prototype`  
**Canonical Repository (read-only):** `/home/fantastico/Projects/dotteam`  
**Baseline Checkpoint:** `/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/` (`dotteam-a1b.html` SHA-256 `4a0aab0a96c1d180f4d519fa68dc3ff343cfbf66e514f1ac17b666e7049506ac`)  
**Reference Companion Docs:** `BASELINE-CHECKPOINT.md`, `TASK-WORK-REFERENCE-ANALYSIS.md`, `TASK-WORK-COVERAGE.json`

---

## 1. Executive Summary & Architectural Strategy

The existing A1b Revision 2.1 prototype (`dotteam-a1b.html`, 6,647 lines) already implements DotTeam's approved `DEC-009` design system, role-scoped `Owner (Nadia Kusuma)` / `Member (Raka Pratama)` navigation shell, responsive desktop/tablet/mobile chrome (including pre-wired `navMyWork` and mobile `tabWork` slots), WCAG AA focus-trap/contrast tokens, bilingual EN/ID hybrid localization (`I18N`), and a decoupled pure testable core (`window.DotTeamCore`).

Rather than starting a separate app or bloating a single hand-edited 10,000+ line HTML file, integration will follow a **minimal, zero-dependency modular assembly architecture** inside the existing workspace:

1. **Preserve A1b Rev 2.1 Deliverable:** Keep the verified Rev 2.1 A1b checkpoint intact at `/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/` (and a frozen local copy if needed during Batch A) so canonical `~/Projects/dotteam` `TASK-011` (`UI-01` + `UI-02` only) remains cleanly separable.
2. **Modular Source Boundaries + Deterministic Single-File Assembly (Zero New npm Dependencies):**
   - Keep `dotteam-a1b.html` as the single runnable standalone artifact so `src/App.tsx`, `vite.config.ts`, `ui-audit check`, `src/logic/dotteam-core.test.ts`, and Playwright continue to run identically without installing unpinned npm packages.
   - Extract/add Task & Work Studio code into clean, batch-owned files under `src/prototype/` (pure logic, CSS partials, view renderers, localization slices) assembled into `dotteam-a1b.html` by a tiny, zero-dependency Node 24 build script (`scripts/assemble-prototype.mjs`) using explicit marker anchors inside a clean shell template.
   - Result: clean small diffs per batch, clean per-batch rollback, unit-testable pure logic modules, and zero architectural rewrite.
3. **Single Canonical State & Task Store (Zero Duplicate Databases):**
   - Replace the isolated `state.memberTasks` array with ONE canonical `state.tasks` collection initialized from `INITIAL_TASKS` inside `DotTeamCore`.
   - Both UI-01 (`Member Overview` / `Owner Overview`) and UI-05/06 (`Work Studio`) read and mutate the exact same `state.tasks`, `state.projects`, `state.decisions`, and `state.checkins`.
   - Unify `#detail-panel-root` under `state.activeDetail: { kind: 'project' | 'task', id: string, mode: 'peek' | 'full' } | null` while keeping `state.selectedProjectId` synchronized as a backward-compatible mirror for `sanitizeStateForRole` and existing Rev 2.1 tests.

---

## 2. Shared Data, Navigation, Localization & Invariant Contracts

### A. Single Canonical Task Schema (`INITIAL_TASKS`)

Every task record across all views (`My Work`, `All Tasks`, `Board`, `Table`, `Calendar`, `Saved Views`, `Review Queue`, `Detail`, `Overview`) shares one stable opaque `id` (`task_nsc020`, `task_nsc021`, etc.) and display `code` (`NSC-020`, `NSC-021`, `KRT-008`, `NSC-026`, `NSC-025`, `SRA-014`, `KRT-006`, `NSC-030`, plus Owner-restricted `BPT-012` on `prj_bumipay` for cross-role isolation verification):

```js
{
  id: 'task_nsc021',
  code: 'NSC-021',
  revision: 4,                         // Optimistic concurrency counter (r4 -> r5)
  projectId: 'prj_northstar',          // Foreign key into state.projects
  milestoneId: 'ms_3',                 // Optional link (Development); never auto-verifies milestone
  teamId: 'engineering',               // Owning team key in TEAMS
  title: { en: 'Resolve sandbox access', id: 'Selesaikan akses sandbox' },
  outcome: { en: '...', id: '...' },
  status: 'in_progress',               // Canonical ONLY: backlog | ready | in_progress | in_review | done | canceled
  priority: 'P0',                      // P0 | P1 | P2 | P3
  dueIso: '2026-12-15',                // ISO date or null (Unscheduled)
  assigneeId: 'raka',                  // Single accountable human ('raka' | 'nadia' | 'dimas' | 'clara' | 'sinta' | null)
  collaboratorIds: [],                 // Distinct from accountable assignee
  reviewerId: 'nadia',                 // Independent reviewer (must !== assigneeId for review-required tasks)
  reviewRequired: true,
  blocked: true,                       // Independent orthogonal flag (never replaces status)
  blockers: [                          // Structured blocker records (Batch C)
    { id: 'BL-021', title: {...}, required: true, resolved: false, evidenceRef: null, resolutionNote: null }
  ],
  dependsOn: [],                       // Array of predecessor task IDs (finish-to-start, Batch C)
  criteria: [                          // Acceptance checklist items (never auto-complete task)
    { id: 'crit_1', text: {...}, checked: false, linkedChildTaskId: null }
  ],
  parentTaskId: null,                  // Subtask hierarchy link (Batch D)
  evidence: [],                        // Versioned attachments with state: available | uploading | failed (Batch C)
  reviewRequests: [],                  // Pinned review requests RV-* (Batch C)
  activity: [],                        // Append-only chronological audit events (Batch C)
  archived: false,                     // Read-only visibility axis distinct from canceled (Batch D)
  customFields: {},                    // Department typed values (Batch E)
  templateSource: null                 // Optional origin template/recurrence key (Batch E)
}
```

### B. Fixture Reconciliation Policy (Pre-Batch-A Decision Note)

- **Reference Date Anchor:** Standardize workspace reference date to `AS_OF_ISO = '2026-12-15'` (`As of 15 Dec 2026`, matching PDF Page 03 so `NSC-020` `12 Dec` = Overdue, `NSC-021` `15 Dec` = Today, `KRT-008` `16 Dec` = Upcoming, and Northstar next milestone `16 Dec` = Tomorrow).
- **Reconciling `src/logic/dotteam-core.test.ts` Test 7:**
  - `getNextEligibleTask(tasks)` will be refined so `backlog` tasks and tasks with unmet required dependencies are separated into `backlog`/`waiting` rather than immediate `actionable` (enforcing PDF Pages 17 & 20).
  - **Recommended path (Option 1):** Update `INITIAL_MEMBER_TASKS` to be a derived export `INITIAL_TASKS.filter(t => t.assigneeId === 'raka')` (zero duplicate store) and update Test 7 in `src/logic/dotteam-core.test.ts` to assert against the unified 8-task fixture (`nextTask.code === 'NSC-020'`, `actionable.length === 2`, `blocked.length === 1`, `inReview.length === 1`, `completed.length === 1`), while preserving unmodified original Rev 2 tests in `backup/rev2-original/dotteam-core.test.ts`.
  - **Alternative (Option 2):** If the owner requires `src/logic/dotteam-core.test.ts` to remain byte-identical, keep the original file verified against `backup/rev21-a1b-frozen/dotteam-a1b.html` and point the expanded Work Studio suite at `verification/work-core.test.ts`. Confirm preference at Batch A kickoff.

### C. Navigation & Route Integration

- **Desktop Sidebar (`renderSidebar`):** Move `navMyWork` out of `allDeferredItems` into `.nav-group` (`Workspace`): `Dashboard` (`overview`) → `My Work` (`work`, showing scoped open-task count badge) → `Projects` (`projects`, showing scoped project count badge). Keep `Inbox`, `Client Journey`, `Finance`, `Cash Flow`, `Assets`, `Team`, `Settings` in `Deferred`.
- **Tablet Adaptive Rail (`768px–1023px`):** Inherits existing `64px` icon rail + slide-out drawer with `My Work` active; Task Detail opens as contextual sheet.
- **Mobile 5-Tab Shell (`320px–767px`):** Promote existing Tab 2 (`tabWork` — `Home | Work | Projects | Inbox | More`) from `is-deferred` to active `data-action="nav" data-screen="work"`. No fake OS status bars (`9:41`/`100%` explicitly prohibited).
- **Work Sub-Navigation (`state.workView`):** Horizontal tab strip inside the `Work` workspace header exposing only implemented views per batch (`Batch A`: `My Work`, `All Tasks`; `Batch B`: + `Board`, `Table`; `Batch C`: + `Review Queue`; `Batch D`: + `Calendar`, `Saved Views`; `Batch E`: + `Templates & Settings` / `Workload` drawer). Unbuilt views are never rendered as broken tabs.

### D. Core Invariants (Non-Negotiable Across All Batches)

1. **Canonical Task Statuses:** Only `backlog`, `ready`, `in_progress`, `in_review`, `done`, `canceled` exist as canonical classes.
2. **Orthogonal `Blocked` Flag:** `blocked` is ALWAYS rendered as an independent badge/chip beside the canonical status — never replaces execution status on desktop, tablet, or mobile.
3. **No Automatic Milestone Verification:** Completing or accepting any task (e.g., `NSC-026 -> Done`) MUST NEVER change `project.milestones[i].approved` or Northstar Commerce's `50% (50/100 pts)` verified progress.
4. **No Self-Approval:** `canApproveReview(actor, task, reviewRequest)` MUST return `false` whenever `actor.id === task.assigneeId` or `actor.id === reviewRequest.submittedBy`.
5. **Fail-Closed Role Scope:** `isTaskAuthorized(task, role, projects)` delegates to `isProjectAuthorized(project, role)` — Member (`Raka`) never sees Owner-only `prj_bumipay` tasks (`BPT-012`) in any view, search result, counter, or error message. Role switch sanitizes `activeDetail`, search, filters, saved views, and open forms.
6. **Single Primary CTA per Viewport:** Enforce `docs/spec/03-design-system.md` single solid indigo `.btn-primary` rule (correcting PDF Pages 04, 08, 10, 17 dual-primary instances).
7. **EN + Natural Indonesian-English Hybrid Localization:** Every new key added to `I18N.en` MUST have a matching natural hybrid key in `I18N.id` (preserving `Dashboard`, `Project`, `Task`, `Review`, `Progress`, `Milestone`, `Workflow`, `Inbox`, `Settings`, `My Work`, `Board`, `Table`, `Calendar`, `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, `Canceled`, `Blocked`; maintaining `health_off_track !== blockedTag`).

### E. Dependency & Regression Risk Matrix

| Risk | Severity | Mitigation |
|---|---|---|
| Breaking A1b `UI-01` / `UI-02` layout, contrast, or role isolation | High | Run full Rev 2.1 Playwright + `ui-audit check` + original/regression unit tests at the end of EVERY batch before advancing. |
| Monolithic HTML merge/edit drift | High | Introduce zero-dep `scripts/assemble-prototype.mjs` + modular `src/prototype/work/*.js` & `*.css` files in Batch A before adding view complexity. |
| Dual primary CTA / contrast `< 4.5:1` / `< 12px` regressions | High | Reuse `:root` tokens exclusively (`--border-control: #7C8CA3`, `--text-muted: #596A82`, `>= 0.75rem`) and enforce `ui-audit check` (`0 fail`) at `320,390,768,1024,1440`. |
| Focus loss when opening/closing Task Peek or switching views | Medium | Reuse existing `captureTriggerSelector` / `restoreFocusToSelector` / `handleFocusTrapTab` / `handleEscape` engine for all Task drawers and modals. |
| Unverified Vite wrapper (`npm build`/`lint`) confusion | Low | Keep `dotteam-a1b.html` self-contained without adding runtime imports to `src/App.tsx`; report wrapper build/lint honestly as `UNVERIFIED` until lockfile approval. |

---

## 3. Incremental Delivery Plan (Batches A–E)

### Batch A — My Work, All Tasks & Contextual Task Detail (`UI-05` + `UI-06` Core)

- **1. PDF Page References:**
  - Primary: `Page 04` (`My Work / UI-05`), `Page 05` (`All Tasks / List`), `Page 17` (`Contextual Detail / UI-06 Side Peek`), `Page 21` (`Full Task Detail`), `Page 42` (`Responsive Tablet & Mobile`), `Page 43` (`Alternate States: Empty, Access removed, Stale/Offline, Rejected transition`).
  - Reference / Contract: `Page 01`, `Page 02`, `Page 03`, `Page 44` (`TW-02`, `TW-07`).
- **2. Existing and Proposed Files:**
  - *Existing modified:* `dotteam-a1b.html` (assembled output; sidebar/tabbar promotion, unified `state.tasks` + `state.activeDetail`, Member Overview deep-link to Work, Project Detail linked-task summary), `src/logic/dotteam-core.test.ts` (if Option 1 fixture reconciliation approved).
  - *Proposed new:*
    - `scripts/assemble-prototype.mjs` (zero-dep Node 24 modular assembler)
    - `src/prototype/work/work-data.js` (canonical `INITIAL_TASKS`, `AS_OF_ISO = '2026-12-15'`, EN/ID Work I18N slice)
    - `src/prototype/work/work-core.js` (pure domain helpers: `isTaskAuthorized`, `getVisibleTasks`, `filterTasks`, `groupMyWorkTasks`, `getTaskReadiness`, `sanitizeWorkStateForRole`)
    - `src/prototype/work/work-views.js` (`renderWorkWorkspace`, `renderMyWorkView`, `renderAllTasksView`)
    - `src/prototype/work/work-detail.js` (`renderTaskPeekPanel`, `renderTaskFullDetail`)
    - `src/prototype/work/work.css` (Work sub-tabs, grouped rows, priority/status/orthogonal-blocked chips, side-peek & mobile full-page detail styles)
    - `verification/batch-a-work.test.ts` & `verification/run-batch-a-audit.mjs`
- **3. Reusable Components:**
  - App shell (`renderSidebar`, `renderHeader`, `renderProtoBar`, `renderMobileTabbar`, `renderMobileControlsSheet`), `:root` tokens, `.status-badge`, `.team-pill`, `.btn-*`, `.segmented`, `renderStateBanners`, `renderLoadingSkeleton`, `renderAccessDeniedState`, `renderEmptyWorkspaceState`, `ICONS`, focus-trap & scroll-restoration helpers, `formatLocaleDate` / `formatLocaleNumber`.
- **4. Functional Acceptance Criteria:**
  - `My Work` (`navMyWork` / `tabWork`) opens active `work` screen defaulting to `My Work` (`Overdue`, `Today`, `Upcoming` + `Awaiting Review` / `Completed` collapsible or filtered sections) derived from the single `state.tasks` store (`AS_OF_ISO = '2026-12-15'`).
  - `All Tasks` shows scoped authorized tasks (`8` for Member Raka matching PDF Page 03; `9`+ for Owner Nadia including restricted `BPT-012`), with search, project filter, status filter, priority filter (`P0–P3`), and orthogonal `Blocked only` filter.
  - All 6 canonical statuses (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, `Canceled`) render distinctly; `NSC-021` ALWAYS displays `In Progress` + separate `Blocked` chip (never replaces status with `Blocked`).
  - Selecting a task opens Plane-inspired contextual side-peek (`UI-06`) preserving list scroll position, filters, and search; toggling "Full detail" renders full Task Detail (Page 21: outcome, acceptance criteria checklist where toggling criteria NEVER auto-marks task `Done`, related work links, properties) and returns cleanly to list with focus restored.
  - Completing or toggling checklists NEVER alters Northstar Commerce's `50% (50/100 pts)` verified progress.
  - Switching `Owner -> Member` while viewing restricted `BPT-012` immediately closes the detail panel, clears work search/filters/drafts, and leaves zero restricted text (`BumiPay`, `BPT-012`) in DOM.
  - Responsive: Desktop (`1024/1440`) split-pane list + side-peek; Tablet (`768`) compact list + sheet; Mobile (`320/390`) touch-first grouped cards + `44px` targets + full-page detail without fake OS status bar; single primary CTA per active viewport.
  - Alternate states (`empty`, `no_results`, `loading`, `stale`, `partial_failure`, `access_denied`) render cleanly in both EN and ID.
- **5. Visual Comparison Targets:**
  - `references/task-work-v1/pages/page-04.png`, `page-05.png`, `page-17.png`, `page-21.png`, `page-42.png`, `page-43.png` at `320, 390, 768, 1024, 1440` in EN and ID.
- **6. Regression Tests:**
  - `node --test --test-reporter=spec src/logic/dotteam-core.test.ts`
  - `node --test --test-reporter=spec verification/rev21-regression.test.ts`
  - `node --test --test-reporter=spec verification/batch-a-work.test.ts`
  - `heavy-run --lock dotteam-env -- ui-audit check /home/fantastico/Projects/dotteam-design-prototype/dotteam-a1b.html --surface admin --viewports 320,390,768,1024,1440` (must exit `0`, `0 fail`)
  - `heavy-run --lock dotteam-env -- node verification/run-rev21-audit.mjs` + `verification/run-batch-a-audit.mjs` (0 console/page errors, 0 overflow, 200% text resize PASS, full screenshot set).
- **7. Rollback Procedure:**
  - Before Batch A edits, create pre-Batch-A snapshot (Rev 2.1 checkpoint already exists at `/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/`). To rollback: restore `dotteam-a1b.html` from checkpoint snapshot, remove `src/prototype/work/*`, `scripts/assemble-prototype.mjs`, and `verification/batch-a-*`, then verify `sha256sum` (`4a0aab0a...`) and 12+4 unit tests PASS.
- **8. Dependencies & Deferred Capabilities:**
  - *Depends on:* Verified Rev 2.1 baseline + owner confirmation of Fixture Reconciliation Option 1 vs Option 2.
  - *Deferred to later batches:* Task creation/edit/assignment/Kanban/Table (`Batch B`), dependency editor/blocker resolution/evidence upload/review queue (`Batch C`), Calendar/Saved Views/subtasks/move/cancel-archive (`Batch D`), templates/custom fields/statuses/recurrence/bulk/AI/workload (`Batch E`).

---

### Batch B — Task Creation, Assignment, Priorities, Kanban Board & Table

- **1. PDF Page References:**
  - `Page 06` (`Kanban Board`), `Page 07` (`Drag-as-Transition-Request Contract`), `Page 08` (`Configurable Task Table`), `Page 11` (`Inline Priority & Date Edit with Revision Impact Preview`), `Page 12` (`Quick Capture`), `Page 13` (`Detailed Task Form`), `Page 14` (`Unassigned Task Triage`), `Page 15` (`Assignment vs Collaborators`), `Page 43` (`Save conflict` & `Rejected transition` cards), `Page 44` (`TW-01`, `TW-02`, `TW-03`).
- **2. Existing and Proposed Files:**
  - *Existing modified:* `src/prototype/work/work-core.js` (add `createTaskRecord`, `validateTransitionRequest`, `applyInlineTaskEdit`, `assignTaskOwner`, `updateCollaborators`), `src/prototype/work/work-views.js` (wire `Board` & `Table` tabs + triage banner), `src/prototype/work/work-data.js` (EN/ID keys for create/triage/board/table/conflict), `src/prototype/work/work.css`, assembled `dotteam-a1b.html`.
  - *Proposed new:*
    - `src/prototype/work/work-board.js` (`renderKanbanBoard`, drag/drop + keyboard/touch transition menu)
    - `src/prototype/work/work-table.js` (`renderTaskTable`, column visibility picker, inline edit cells)
    - `src/prototype/work/work-modals.js` (`renderQuickCaptureModal`, `renderDetailedTaskModal`, `renderInlineImpactPopover`, `renderAssignmentModal`)
    - `verification/batch-b-work.test.ts` & `verification/run-batch-b-audit.mjs`
- **3. Reusable Components:**
  - Modal dialog & focus-trap engine (from `renderCreateProjectModal` / `handleFocusTrapTab`), `getPermittedTeams`, `getVisibleProjects`, `PRIORITY_RANK`, `showToast`, `.popover-menu` (column & status selectors), Batch A `TaskStatusBadge` & `BlockedChip` & `TaskPeekPanel`.
- **4. Functional Acceptance Criteria:**
  - **Quick Capture (`Page 12`) & Detailed Form (`Page 13`):** Scoped creation only within authorized projects/teams; new tasks ALWAYS enter `Backlog` (never silent `Done`), increment unique task key, and validate required fields while preserving drafts on validation error.
  - **Triage & Assignment (`Pages 14–15`):** Unassigned tasks (`NSC-030`) appear in an explicit triage strip and remain `Backlog` until assigned an accountable human owner; exactly one accountable assignee is enforced separately from collaborators/watchers.
  - **Inline Property Edits & Revision Safety (`Page 11`):** Editing priority (`P0–P3`) or due date displays an impact preview (`rN -> rN+1`) and performs optimistic revision checks; simulated stale revision triggers `Save conflict` (Page 43) preserving user draft without silent overwrite.
  - **Kanban Board (`Pages 06–07`):** Renders all 6 canonical status columns (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`, `Canceled`) with scoped counts and local horizontal scroll on narrow viewports. Drag-and-drop AND an accessible keyboard/touch status transition menu both call the same `validateTransitionRequest(task, targetStatus, actor, allTasks)` gate:
    - Rejects moving blocked `NSC-021` or review-required tasks directly to `Done` (`Rejected transition` banner/toast, status unchanged).
    - Rejects moving `NSC-026` out of `Backlog` while prerequisite `NSC-021` is not `Done` (`Waiting dependency`).
    - Rejects transitioning unassigned tasks out of `Backlog`.
  - **Configurable Task Table (`Page 08`):** Toggleable columns (ID, Task, Project, Status, Blocked, Priority, Assignee, Due, Milestone) with inline priority/due/assignee edits and single primary CTA per viewport.
  - **Invariants:** Task creation/editing/board transitions NEVER auto-verify project milestones (`Northstar` remains `50%`).
- **5. Visual Comparison Targets:**
  - `page-06.png`, `page-07.png`, `page-08.png`, `page-11.png`, `page-12.png`, `page-13.png`, `page-14.png`, `page-15.png` (and responsive `page-42.png` + `page-43.png` conflict/rejection cards) at `320, 390, 768, 1024, 1440` in EN and ID.
- **6. Regression Tests:**
  - All Batch A + Rev 2.1 unit, `ui-audit`, and Playwright suites PLUS `verification/batch-b-work.test.ts` (transition matrix rejections, cycle/unassigned/blocked guards, optimistic revision conflict, column toggles, keyboard-only status transitions).
- **7. Rollback Procedure:**
  - Create external checkpoint `dotteam-design-prototype-batch-a-<date>/` after Batch A verification. Rollback Batch B by restoring that snapshot and deleting `work-board.js`, `work-table.js`, `work-modals.js`, `batch-b-*`, then re-verifying Batch A tests.
- **8. Dependencies & Deferred Capabilities:**
  - *Depends on:* Verified Batch A (`UI-05` + `UI-06` + unified `state.tasks` + assembler).
  - *Deferred:* Dependency graph editing, blocker resolution evidence, review submission & independent reviewer queue (`Batch C`).

---

### Batch C — Dependencies, Blockers, Evidence & Independent Review

- **1. PDF Page References:**
  - `Page 16` (`Inspect Active Blocker BL-021`), `Page 18` (`Finish-to-Start Dependencies & Cycle Rejection`), `Page 19` (`Resolve Blocker Separate from Review`), `Page 20` (`Start Next Eligible Task After Prerequisite Accepted`), `Page 23` (`Versioned Evidence Upload & Failed State`), `Page 24` (`Submit Pinned Revision RV-DEV-02`), `Page 25` (`Scoped Reviewer Queue`), `Page 26` (`Approve / Request Changes Decision`), `Page 27` (`Alternative Outcomes Preserving History`), `Page 28` (`Append-Only Task Activity Trail`), `Page 29` (`Reopen Accepted Task vs Separate Milestone Verification`), `Page 41` (`Action Authority Permission Matrix`), `Page 43` (`Upload failed` card), `Page 44` (`TW-03`, `TW-04`, `TW-05`).
- **2. Existing and Proposed Files:**
  - *Existing modified:* `src/prototype/work/work-core.js` (add DFS cycle checker `addTaskDependency`, `resolveTaskBlocker`, `startEligibleTask`, `attachTaskEvidence`, `submitReviewRequest`, `decideReviewRequest`, `reopenAcceptedTask`, `appendTaskActivity`, `canPerformTaskAction` matrix), `src/prototype/work/work-detail.js` (integrate tabs/sections for Dependencies, Blockers, Evidence, Activity, Reopen), `src/prototype/work/work-views.js` (add `Review Queue` tab), `src/prototype/work/work-data.js`, `src/prototype/work/work.css`, assembled `dotteam-a1b.html`.
  - *Proposed new:*
    - `src/prototype/work/work-review.js` (`renderReviewQueueView`, `renderReviewDecisionPanel`, `renderSubmitReviewModal`, `renderReopenModal`, `renderMilestoneBoundaryCard`)
    - `src/prototype/work/work-governance.js` (`renderDependencyPanel`, `renderBlockerPanel`, `renderEvidencePanel`, `renderActivityTimeline`, `renderPermissionSummary`)
    - `verification/batch-c-review.test.ts` & `verification/run-batch-c-audit.mjs`
- **3. Reusable Components:**
  - Existing `Owner (Nadia Kusuma)` / `Member (Raka Pratama)` role switch in `.proto-bar` (enables authentic two-actor submit → independent review workflow with zero extra login flow), Batch A `TaskFullDetail` & `TaskPeekPanel`, Batch B transition validator & modals, `computeProjectProgress` (proving Northstar stays `50%`).
- **4. Functional Acceptance Criteria:**
  - **Dependencies (`Page 18`):** Finish-to-start links store task IDs (no copies), reject self-links, cross-scope/unauthorized links, and graph cycles (`Cycle rejected` alert leaving existing relation intact).
  - **Blockers (`Pages 16, 19`):** Required blocker `BL-021` prevents `NSC-021` review submission/completion. Recording resolution requires reason + redacted evidence ref (`EV-ACC-r1`, warning against secret values), logs audit event, clears `blocked` flag, and leaves `NSC-021` `In Progress` (NOT `Done`).
  - **Prerequisite Unlock (`Page 20`):** Once Nadia independently accepts `NSC-021` (`Done`), `NSC-026` becomes eligible to transition `Backlog -> Ready -> In Progress` via explicit `Start work` readiness check.
  - **Evidence (`Page 23`):** Attachments have explicit states (`available`, `uploading`, `failed`); failed uploads (`screen-recording.mp4`) stay visible with retry action and are strictly excluded from valid evidence count.
  - **Pinned Review & No Self-Approval (`Pages 24–27`):** Raka submits `NSC-026` creating immutable `RV-DEV-02` pinning `{ taskRevision, evidenceRevision, criteriaRevision, baselineId }`. Raka (`Member`) is blocked from approving his own submission (`Denied for own work`). Switching to `Owner (Nadia)` shows `RV-DEV-02` inside her scoped `Review Queue` (`1 review assigned`).
    - **Branch A (`Request changes`):** Returns task to `In Progress`, retains `EV-DEV-r2` and decision receipt, requires new revision to resubmit.
    - **Branch B (`Accept task`):** Transitions task to `Done`, retains pinned `EV-DEV-r2` receipt, and **Northstar Commerce verified progress MUST remain `50%` (`50/100 pts`)**.
  - **Append-Only Activity & Reopen (`Pages 28–29`):** Every mutation appends `{ at, actor, action, details, revision }` in chronological order; reopening an accepted task requires a mandatory reason, transitions to `In Progress`, retains prior acceptance receipt, and never auto-mutates milestone progress. Milestone verification (`50% -> 80%`) displays an explicit boundary card noting separate evidence/authority (remains read-only in prototype unless separately authorized).
  - **Permission Matrix (`Page 41`):** `canPerformTaskAction(actor, task, action)` enforces Assignee / Project Manager / Reviewer / Unrelated user boundaries; revoking access removes cached task metadata from lists/detail/queue while preserving history for authorized users.
- **5. Visual Comparison Targets:**
  - `page-16.png`, `page-18.png`, `page-19.png`, `page-20.png`, `page-23.png`, `page-24.png`, `page-25.png`, `page-26.png`, `page-27.png`, `page-28.png`, `page-29.png`, `page-41.png` at `320, 390, 768, 1024, 1440` in EN and ID.
- **6. Regression Tests:**
  - All Rev 2.1 + Batch A + Batch B suites PLUS `verification/batch-c-review.test.ts` (end-to-end story: cycle rejection → resolve `BL-021` → accept `NSC-021` → start `NSC-026` → failed upload ignored → submit `RV-DEV-02` → self-approval blocked → Nadia request-changes & accept branches → assert Northstar strictly `50%` → reopen preserves receipt).
- **7. Rollback Procedure:**
  - Snapshot `dotteam-design-prototype-batch-b-<date>/` before Batch C; restore snapshot and delete `work-review.js`, `work-governance.js`, `batch-c-*` to rollback cleanly.
- **8. Dependencies & Deferred Capabilities:**
  - *Depends on:* Verified Batch B (creation, revision tracking, transition engine).
  - *Deferred:* Calendar, Saved Views, Subtasks, Cross-Project Move, Cancel/Archive (`Batch D`), plus actual live milestone approval mutation (stays read-only boundary).

---

### Batch D — Calendar, Saved Views, Subtasks, Task Relocation & Retention

- **1. PDF Page References:**
  - `Page 09` (`Week Calendar + Overdue/Unscheduled Rail`), `Page 10` (`Saved Views Builder`), `Page 22` (`Subtasks & Checklist-to-Child Conversion`), `Page 30` (`Within-Project Move & Milestone Relink`), `Page 31` (`Cross-Project Move Example NSC-030`), `Page 38` (`Cancel vs Archive Retention`), `Page 44` (`TW-02`, `TW-06`).
- **2. Existing and Proposed Files:**
  - *Existing modified:* `src/prototype/work/work-core.js` (add `buildWeekCalendar`, `savePersonalView`, `convertChecklistItemToSubtask`, `previewAndMoveTask`, `cancelTask`, `archiveOrRestoreTask`), `src/prototype/work/work-views.js` (wire `Calendar` & `Saved Views` tabs), `src/prototype/work/work-detail.js` (add Subtasks section + Move/Cancel/Archive actions), `src/prototype/work/work-data.js`, `src/prototype/work/work.css`, assembled `dotteam-a1b.html`.
  - *Proposed new:*
    - `src/prototype/work/work-calendar.js` (`renderWeekCalendarView`, `renderSavedViewsView`)
    - `src/prototype/work/work-structure.js` (`renderSubtasksPanel`, `renderMoveTaskModal`, `renderRetentionModal`)
    - `verification/batch-d-structure.test.ts` & `verification/run-batch-d-audit.mjs`
- **3. Reusable Components:**
  - `formatLocaleDate`, `AS_OF_ISO`, Batch A `TaskPeekPanel`, Batch B `filterTasks` & modal/focus-trap engine, Batch C `appendTaskActivity` & DFS cycle checker (reused for parent/child hierarchy cycle rejection).
- **4. Functional Acceptance Criteria:**
  - **Week Calendar (`Page 09`):** Plots due dates from the exact same `state.tasks` store (`15–21 Dec 2026` default week), keeps `Overdue` (`NSC-020`) and `Unscheduled` (`NSC-030`) in a dedicated side rail (never fabricated onto day cells), and supports keyboard/mobile compact day list.
  - **Saved Views (`Page 10`):** Saves filter, sort, group, and column configurations under a user-scoped preset (re-evaluated through `getVisibleTasks` on every render so saved views NEVER bypass permissions or leak restricted records on role switch); single primary CTA per viewport.
  - **Subtasks (`Page 22`):** Subtasks are real task records in `state.tasks` (`parentTaskId` link) within the same permitted scope; hierarchy cycles are rejected; converting a checklist criterion (`Failure scenarios tested` → `NSC-032`) links the criterion to the new child without double-counting, and completing all children NEVER auto-approves or completes the parent task.
  - **Task Move (`Pages 30–31`):** Preview destination project, owning team, milestone, and grant/dependency impact before commit; opaque `id` stays immutable; moving `NSC-030` across authorized projects removes it from source and includes it in target with zero duplication; relinking to a milestone NEVER grants progress credit; unauthorized destinations are rejected atomically.
  - **Cancel vs Archive (`Page 38`):** `Cancel` sets canonical status `canceled` with mandatory reason; `Archive` sets `archived: true` (read-only hidden from default active lists, restorable with grant check preserving original status). Neither deletes linked evidence, reviews, or activity history.
- **5. Visual Comparison Targets:**
  - `page-09.png`, `page-10.png`, `page-22.png`, `page-30.png`, `page-31.png`, `page-38.png` at `320, 390, 768, 1024, 1440` in EN and ID.
- **6. Regression Tests:**
  - All Rev 2.1 + Batches A–C suites PLUS `verification/batch-d-structure.test.ts` (unscheduled exclusion from calendar grid, saved view scope-sanitization on role switch, subtask cycle rejection & non-auto-parent-completion, atomic cross-project move & opaque ID retention, cancel vs archive evidence preservation).
- **7. Rollback Procedure:**
  - Snapshot `dotteam-design-prototype-batch-c-<date>/` before Batch D; restore snapshot and delete `work-calendar.js`, `work-structure.js`, `batch-d-*` to rollback.
- **8. Dependencies & Deferred Capabilities:**
  - *Depends on:* Verified Batch C (audit trail, dependency graph checks, permission matrix).
  - *Deferred:* Templates, custom fields, custom statuses, recurrence, bulk actions, AI agent draft, and workload/time candidates (`Batch E`).

---

### Batch E — Templates, Custom Fields, Custom Statuses, Recurrence & Expansion Candidates

- **1. PDF Page References:**
  - `Page 32` (`Task Templates & Safe Cloning`), `Page 33` (`Typed Custom Fields by Department`), `Page 34` (`Custom Status Labels Mapped to Canonical Classes`), `Page 35` (`Cross-Department Marketing Task MKT-014`), `Page 36` (`Recurring Task Templates`), `Page 37` (`Bulk Actions with Per-Record Partial/Conflict Results`), `Page 39` (`Scoped AI Agent Delegation Draft`), `Page 40` (`Workload Assignment Counts vs Unknown Estimates/Time`), `Page 44` (`TW-06` + expansion scope note).
- **2. Existing and Proposed Files:**
  - *Existing modified:* `src/prototype/work/work-core.js` (add `cloneFromTemplate`, `validateCustomFieldValue`, `resolveStatusLabel`, `previewRecurringOccurrences`, `executeBulkPriorityUpdate`, `createAgentDelegationDraft`, `computeWorkloadSummary`), `src/prototype/work/work-views.js` (add expansion sub-panels/modals behind clear `Expansion · Candidate` markers), `src/prototype/work/work-data.js`, `src/prototype/work/work.css`, assembled `dotteam-a1b.html`.
  - *Proposed new:*
    - `src/prototype/work/work-expansion.js` (`renderTemplatesView`, `renderCustomFieldsPanel`, `renderCustomStatusMappingPanel`, `renderRecurringTasksPanel`, `renderBulkUpdateModal`, `renderAgentDelegationPanel`, `renderWorkloadOverviewPanel`)
    - `verification/batch-e-expansion.test.ts` & `verification/run-batch-e-audit.mjs`
- **3. Reusable Components:**
  - Batch A–D `state.tasks`, `TEAMS`, `createTaskRecord`, `appendTaskActivity`, `canPerformTaskAction`, `formatLocaleNumber` (`Money / IDR` formatting), `.status-badge`, `.btn-*`, modal/focus-trap system.
- **4. Functional Acceptance Criteria:**
  - **Templates & Safe Cloning (`Page 32`):** Cloning (`TPL-QA v2`, etc.) creates a new `Backlog` task with new ID and rechecked target scope; completion state, private attachments, actual dates, and historic approvals are NEVER copied (UI displays exclusion as locked/disabled, never checkable).
  - **Typed Custom Fields (`Page 33`):** Supports versioned typed definitions (`Select`, `Text`, `Money / IDR`, `Date-only`) scoped to department; missing values show `Unknown`; custom fields NEVER replace canonical status, priority, currency, or permission grants.
  - **Custom Status Labels (`Page 34`) & Cross-Department Marketing (`Page 35`):** Department labels (`Coding -> In Progress`, `Creative approval -> In Review`, etc.) strictly map 1:1 to canonical status classes; `Blocked` stays independent; optional Marketing fixture (`MKT-014` in opt-in demo toggle so A1b 6-project totals stay unpolluted) proves shared review flow with zero external ad-publish or spend side effect.
  - **Recurring Tasks (`Page 36`):** Template schedule (`REC-KRT-01 / Weekly Monday Asia/Jakarta`) previews future occurrences deduplicated by unique occurrence key (`REC-KRT-01 / YYYY-MM-DD`); schedule edits affect future occurrences only and never mutate past generated tasks.
  - **Bulk Actions (`Page 37`):** Preview exact scope & field diff before execution; apply per-record revision/grant checks and report `Applied`, `No change needed`, and `Revision conflict` individually with selective retry.
  - **AI Agent Delegation Draft (`Page 39`):** Synthetic preview only (no external API/CLI execution); human accountable owner remains assigned; outputs draft/evidence awaiting review; explicitly blocks self-approve, deploy, spend, or privilege widening.
  - **Workload Counts & Honest Time (`Page 40`):** Displays assigned task counts grouped by canonical status + orthogonal blocker count (`7 assigned / 6 open / 1 Done / 1 required blocker inside In Progress`); unconfigured `Estimated hours`, `Actual time`, `Availability`, and `Utilization` explicitly render `Unknown` / `Not configured` (zero fabricated capacity or employee performance scores).
- **5. Visual Comparison Targets:**
  - `page-32.png`, `page-33.png`, `page-34.png`, `page-35.png`, `page-36.png`, `page-37.png`, `page-39.png`, `page-40.png` at `320, 390, 768, 1024, 1440` in EN and ID.
- **6. Regression Tests:**
  - Full cumulative Rev 2.1 + Batches A–D suites PLUS `verification/batch-e-expansion.test.ts` (clone stripping audit/evidence, custom-status canonical mapping + independent blocker, recurrence occurrence-key dedup & future-only edit, bulk partial conflict reporting, AI no-self-approve guard, workload `Unknown` time invariants, and zero pollution of A1b 6-project portfolio metrics).
- **7. Rollback Procedure:**
  - Snapshot `dotteam-design-prototype-batch-d-<date>/` before Batch E; restore snapshot and delete `work-expansion.js`, `batch-e-*` to rollback cleanly.
- **8. Dependencies & Deferred Capabilities:**
  - *Depends on:* Verified Batch D + explicit owner scope approval for each expansion candidate (per PDF Page 44: *"Later views, custom fields, status mapping, recurrence, time and AI require approved scope."*).
  - *Deferred permanently from prototype:* Production database persistence, real authentication/RBAC backend, live Cloudflare deployment, live AI agent/external CLI execution, real file uploads, external ad-platform APIs, and canonical `~/Projects/dotteam` code integration until `TASK-010` / `TASK-011` and subsequent roadmap gates are formally opened.

---

## 4. Canonical Repository Boundary & Unresolved Findings

- **Canonical Repo (`~/Projects/dotteam`):** Remains strictly read-only (`main` @ `4aa794a`, `design/preflight` @ `8465af5`). Prototype expansion in `~/Projects/dotteam-design-prototype` does NOT modify canonical specs, `TASKS.md`, `.delivery/` ledger, or `design/refs/a1/`.
- **Unresolved Items to Confirm Before Batch A Coding:**
  1. Confirm **Fixture Reconciliation Option 1** (single canonical `INITIAL_TASKS` with `dotteam-core.test.ts` Test 7 aligned to `NSC-020`) vs **Option 2** (keep `dotteam-core.test.ts` frozen against Rev 2.1 snapshot and run expanded task core tests in `verification/batch-a-work.test.ts`).
  2. Acknowledge `npm run build` / `npm run lint` remain `UNVERIFIED` due to missing lockfile/`node_modules/` in the thin React/Vite wrapper (non-blocking for standalone `dotteam-a1b.html` modular expansion).

---

## 5. Readiness Decision & Exact Next Action

**Readiness Decision:** `READY FOR BATCH A IMPLEMENTATION`

**Exact Next Action:** Upon owner approval (and confirmation of Fixture Reconciliation Option 1 vs Option 2), begin **Batch A** by setting up `scripts/assemble-prototype.mjs` + `src/prototype/work/{work-data.js,work-core.js,work-views.js,work-detail.js,work.css}`, promoting `My Work` (`UI-05`) and contextual `Task Detail` (`UI-06`) into `dotteam-a1b.html`, and verifying with Node 24 unit tests, `ui-audit check`, and Playwright Chromium across all 5 viewports (`320,390,768,1024,1440`) in EN and ID.
