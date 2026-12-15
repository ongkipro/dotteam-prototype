# DotTeam — Batch A Fixture Reconciliation Report (Option 1)

**Date:** 2026-12-15  
**Workspace:** `/home/fantastico/Projects/dotteam-design-prototype`  
**Reference Date (`AS_OF_ISO`):** `2026-12-15` (`15 Dec 2026` / `15 Des 2026`)  
**Decision Executed:** Option 1 — Single Authoritative Runtime Task Collection (`INITIAL_TASKS`)  
**Baseline Preserved:** `/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/` (`69/69 OK`) & `backup/rev21-a1b-checkpoint/dotteam-a1b.html` (`4a0aab0a96c1d180f4d519fa68dc3ff343cfbf66e514f1ac17b666e7049506ac`)

---

## 1. Pre-Migration Reference & Persistence Audit

A full workspace scan across `dotteam-a1b.html`, `src/`, and `verification/` established every existing reference to the legacy task fixture before any modification:

- **Persisted demo records (`localStorage` / `sessionStorage`):** **0 matches found.** The prototype holds state strictly in memory; zero persisted demo records exist or could be silently discarded.
- **Exact legacy references discovered:**
  1. `dotteam-a1b.html:3784–3878` — `const INITIAL_MEMBER_TASKS = [tsk_2, tsk_1, tsk_3, tsk_4, tsk_5]`
  2. `dotteam-a1b.html:3880–3907` — `const INITIAL_MEMBER_BLOCKERS = [mblk_1, mblk_2]` (retained for UI-01 Member Overview active blockers list; aligned with `BL-021` on `NSC-021`)
  3. `dotteam-a1b.html:4146–4181` — `function getNextEligibleTask(tasks)`
  4. `dotteam-a1b.html:4346, 4358` — `window.DotTeamCore` exports (`INITIAL_MEMBER_TASKS`, `getNextEligibleTask`)
  5. `dotteam-a1b.html:4404` — `state.memberTasks` (replaced by unified `state.tasks` with derived Member views)
  6. `dotteam-a1b.html:5156` — `renderMemberOverview()` reading `getNextEligibleTask(...)`
  7. `src/logic/dotteam-core.test.ts:12, 56, 276–301` — Test 7 asserting on `core.getNextEligibleTask(core.INITIAL_MEMBER_TASKS)` (`nextTask.id === 'tsk_2'`, `actionable: 2`, `blocked: 1`, `inReview: 1`, `completed: 1`)
  8. `verification/rev21-regression.test.ts` & `verification/run-rev21-audit.mjs` — **0 hardcoded `tsk_1..tsk_5` references.**

---

## 2. Legacy-to-Unified Mapping (`tsk_1..tsk_5` → `INITIAL_TASKS`)

| Legacy Record (`Rev 2.1`) | Unified Record (`Batch A`) | Project & Grant | Assignee / Reviewer | Priority & Canonical Status | Blocker / Dependency | Rationale & Preserved Behavior |
|---|---|---|---|---|---|---|
| `tsk_2` (`prj_karta`, P1, `in_progress`, top actionable next task) | **`task_nsc020` (`NSC-020`)** *Confirm delivery checklist* + **`task_krt008` (`KRT-008`)** *Review campaign tracking* | `prj_northstar` (`product`) & `prj_karta` (`engineering`) | `raka` / `nadia` & `dimas` | `P1`, `ready`, due `2026-12-12` (Overdue) & `2026-12-16` (Upcoming) | None | Preserves `2` eligible actionable tasks for Raka; `NSC-020` becomes top eligible next action (`P1 Ready`, earliest due date) while `KRT-008` preserves Karta Logistics engineering coverage. |
| `tsk_1` (`prj_northstar`, P0, `in_progress`, `blocked: true`, payment sandbox blocker) | **`task_nsc021` (`NSC-021`)** *Resolve sandbox access* | `prj_northstar` (`engineering`) | `raka` / `nadia` | `P0`, `in_progress`, due `2026-12-15` (Today) | `blocked: true` (`BL-021`, required); blocks `NSC-026` | 1:1 domain match with Rev 2.1 Northstar payment sandbox blocker (`mblk_1` / `blk_ns1`). Orthogonal `blocked` flag remains separate from `in_progress`; excluded from actionable next-work despite `P0`. |
| `tsk_3` (`prj_sora`, P2, `ready`) + `tsk_4` (`prj_northstar`, P2, `in_review`) | **`task_sra014` (`SRA-014`)** *Submit monthly report* | `prj_sora` (`engineering`, existing grant) | `raka` / `clara` | `P2`, `in_review`, due `2026-12-19` (Upcoming) | None (`RV-SRA-01` pending review) | Preserves Sora Mobility explicit scope grant without broadening teams AND preserves `1` task in `in_review` awaiting independent reviewer decision. |
| `tsk_5` (`prj_northstar`, P1, `done`, `2026-12-14`) | **`task_krt006` (`KRT-006`)** *Validate Meta Pixel events* | `prj_karta` (`engineering`) | `raka` / `dimas` | `P2`, `done`, due `2026-12-14` | None | Preserves `1` completed (`done`) record strictly excluded from active eligible next-action recommendations. |
| *(New — PDF prerequisite chain)* | **`task_nsc026` (`NSC-026`)** *Validate checkout integration* | `prj_northstar` (`engineering`) | `raka` / `nadia` | `P1`, `backlog`, due `2026-12-16` (Upcoming) | `dependsOn: ['task_nsc021']` (unmet required dependency) | Exercises PDF Page 17/18/21 contextual detail & dependency guard: `backlog` + unmet prerequisite prevents invalid next-action selection. |
| *(New — PDF backlog queue)* | **`task_nsc025` (`NSC-025`)** *Prepare API integration tests* | `prj_northstar` (`engineering`) | `raka` / `nadia` | `P1`, `backlog`, due `2026-12-18` (Upcoming) | None | Exercises non-eligible `backlog` separation in `My Work` & `All Tasks`. |
| *(New — PDF unassigned/unscheduled)* | **`task_nsc030` (`NSC-030`)** *Document support checklist* | `prj_northstar` (`product`) | `null` (**Unassigned**) / `nadia` | `P2`, `backlog`, `dueIso: null` (**Unscheduled**) | None | Verifies invariant: appears in `All Tasks` (giving Member exact **8** authorized tasks) and NEVER appears in `My Work` personal assignments. |
| *(New — Owner-only isolation case)* | **`task_bpt012` (`BPT-012`)** *Verify Q4 treasury reconciliation sign-off* | `prj_bumipay` (`finance`, `restrictedToOwner: true`) | `nadia` (Owner) / `null` | `P1`, `ready`, due `2026-12-15` (Today) | None | Proves fail-closed Owner-vs-Member isolation: visible to Owner (`9` tasks in All Tasks, `1` assigned in Owner My Work); completely invisible in Member counts, search, filters, detail, and role switches. |

---

## 3. Explicit Project Grant & Invariant Check

- **Zero team broadening:** Member authorized teams remain `MEMBER_SCOPED_TEAMS = ['product', 'engineering']`. All 8 Member-visible PDF tasks belong to `prj_northstar` (`product, design, engineering`), `prj_karta` (`product, engineering, operations`), and `prj_sora` (`growth, design, engineering`) — every one already authorized in Rev 2.1 (`4` Member projects / `6` Owner projects unchanged).
- **Owner-only boundary intact:** `prj_bumipay` keeps `restrictedToOwner: true` and `teams: ['finance', 'operations']`. `isTaskAuthorized(task, role, projects)` strictly delegates to `isProjectAuthorized(project, role)` so `BPT-012` is unconditionally denied for Member.
- **Northstar verified progress intact:** `prj_northstar` remains `50%` (`50/100 approved pts`; Discovery `20` + Design `30` approved, Development `30` + Launch `20` unapproved). Task counts never modify verified project progress.
- **Deterministic reference date:** `AS_OF_ISO = '2026-12-15'` drives all My Work date grouping (`< 2026-12-15` Overdue, `=== 2026-12-15` Today, `> 2026-12-15` Upcoming, `null` Unscheduled) without touching chronological project milestone dates (`2026-12-16` through `2026-12-22`, Rev 2.1 Test 8 & R4 preserved).

---

## 4. Test 7 Migration & Legacy Regression Preservation

- **`getNextEligibleTask(tasks, allTasks)` refinement:**
  - Excludes closed statuses (`done`, `canceled`), excludes `backlog` (not yet eligible to start per PDF Pages 17 & 20), excludes tasks with unmet required dependencies (`dependsOn` pointing to non-`done` task), and excludes `unassigned` tasks when called for personal assignment queues (`requireAssigned` / personal scope).
  - Keeps priority order `P0 -> P1 -> P2 -> P3`, then chronological `dueIso`, then stable `id`.
  - Still prefers `actionable` over `blocked`, and `blocked` over `in_review`, and returns `notReady` (`backlog` / unmet-dependency) separately so nothing is silently lost.
- **Changes to Test 7 in `src/logic/dotteam-core.test.ts`:**
  - `core.INITIAL_MEMBER_TASKS` is now derived directly from `core.INITIAL_TASKS` (`INITIAL_TASKS.filter(t => t.assigneeId === 'raka')`) — zero duplicate runtime store.
  - Only the fixture-specific ID expectation in Test 7 changes: `nextTask.id` changes from `'tsk_2'` to `'task_nsc020'` (`code === 'NSC-020'`), while preserving ALL original behavioral assertions (`bucket === 'actionable'`, `actionable.length === 2`, `blocked.length === 1`, `inReview.length === 1`, `completed.length === 1`, closed-only -> `null`, fallback `blocked` before `in_review`) AND adding `notReady.length === 2` (`NSC-026`, `NSC-025`).
- **Preserved Legacy Regression Test:**
  - The exact unmodified 5-record legacy fixture (`tsk_1..tsk_5`) is retained inside `src/logic/dotteam-core.test.ts` as a dedicated **Legacy-Fixture Regression Test** executed against the shared `core.getNextEligibleTask()` function, verifying that `nextTask.id === 'tsk_2'`, `actionable.length === 2`, `blocked.length === 1`, `inReview.length === 1`, and `completed.length === 1` all remain `PASS`.
  - The original untouched Rev 2 test file also remains preserved in `backup/rev2-original/dotteam-core.test.ts`.
