import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadCore() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'dotteam-a1b.html'), 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(match && match[1], 'Assembled dotteam-a1b.html must include script block');
  const sandbox: Record<string, unknown> = {
    __DOTTEAM_TEST_MODE__: true,
    Date, Math, JSON, Object, Array, Number, String, Boolean, RegExp, Intl
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(match[1], sandbox);
  return sandbox.DotTeamCore as Record<string, any>;
}

const core = loadCore();

test('Batch A: single authoritative INITIAL_TASKS store holds 8 PDF records + BPT-012 with derived INITIAL_MEMBER_TASKS', () => {
  assert.equal(core.AS_OF_ISO, '2026-12-15');
  assert.equal(core.INITIAL_TASKS.length, 9);
  const codes = Array.from(core.INITIAL_TASKS.map((t: any) => t.code));
  assert.deepEqual(codes, [
    'NSC-020', 'NSC-021', 'KRT-008', 'NSC-026', 'NSC-025',
    'SRA-014', 'KRT-006', 'NSC-030', 'BPT-012'
  ]);
  // INITIAL_MEMBER_TASKS is derived from INITIAL_TASKS (Raka's 7 assigned tasks), never a duplicate store
  assert.equal(core.INITIAL_MEMBER_TASKS.length, 7);
  assert.equal(core.INITIAL_MEMBER_TASKS.some((t: any) => t.code === 'NSC-030'), false);
  assert.equal(core.INITIAL_MEMBER_TASKS.some((t: any) => t.code === 'BPT-012'), false);
});

test('Batch A: Member authorized scope sees exact 8 PDF tasks; Owner sees 9 including BPT-012; no team broadening', () => {
  const memberProjects = core.getVisibleProjects(core.INITIAL_PROJECTS, 'member');
  const ownerProjects = core.getVisibleProjects(core.INITIAL_PROJECTS, 'owner');
  assert.equal(memberProjects.length, 4);
  assert.equal(ownerProjects.length, 6);

  const memberTasks = core.getVisibleTasks(core.INITIAL_TASKS, 'member', core.INITIAL_PROJECTS);
  const ownerTasks = core.getVisibleTasks(core.INITIAL_TASKS, 'owner', core.INITIAL_PROJECTS);
  assert.equal(memberTasks.length, 8);
  assert.equal(ownerTasks.length, 9);

  const bpt = core.INITIAL_TASKS.find((t: any) => t.code === 'BPT-012');
  assert.ok(bpt);
  assert.equal(core.isTaskAuthorized(bpt, 'owner', core.INITIAL_PROJECTS), true);
  assert.equal(core.isTaskAuthorized(bpt, 'member', core.INITIAL_PROJECTS), false);
  assert.equal(memberTasks.some((t: any) => t.code === 'BPT-012'), false);
});

test('Batch A: BPT-012 cannot leak through Member search, filters, or personal assignments', () => {
  const byCode = core.filterAndSortTasks(core.INITIAL_TASKS, { search: 'BPT-012' }, core.INITIAL_PROJECTS, 'member', 'en');
  const byClient = core.filterAndSortTasks(core.INITIAL_TASKS, { search: 'BumiPay' }, core.INITIAL_PROJECTS, 'member', 'en');
  const byWord = core.filterAndSortTasks(core.INITIAL_TASKS, { search: 'treasury' }, core.INITIAL_PROJECTS, 'member', 'en');
  const byProject = core.filterAndSortTasks(core.INITIAL_TASKS, { project: 'prj_bumipay' }, core.INITIAL_PROJECTS, 'member', 'en');
  assert.equal(byCode.length, 0);
  assert.equal(byClient.length, 0);
  assert.equal(byWord.length, 0);
  assert.equal(byProject.length, 0);

  // Owner DOES see BPT-012 via search and My Work
  const ownerByCode = core.filterAndSortTasks(core.INITIAL_TASKS, { search: 'BPT-012' }, core.INITIAL_PROJECTS, 'owner', 'en');
  assert.equal(ownerByCode.length, 1);
  assert.equal(ownerByCode[0].code, 'BPT-012');
  const ownerAssigned = core.getAssignedTasks(core.INITIAL_TASKS, 'owner', core.INITIAL_PROJECTS);
  assert.equal(ownerAssigned.length, 1);
  assert.equal(ownerAssigned[0].code, 'BPT-012');
});

test('Batch A: My Work groups Overdue, Today, Upcoming, Unscheduled deterministically at 2026-12-15 and excludes unassigned', () => {
  const rakaAssigned = core.getAssignedTasks(core.INITIAL_TASKS, 'member', core.INITIAL_PROJECTS);
  assert.equal(rakaAssigned.length, 7);
  assert.equal(rakaAssigned.some((t: any) => t.code === 'NSC-030'), false, 'Unassigned task must never enter personal assignments');

  const groups = core.groupMyWorkTasks(rakaAssigned, '2026-12-15');
  assert.deepEqual(Array.from(groups.overdue.map((t: any) => t.code)), ['NSC-020']);
  assert.deepEqual(Array.from(groups.today.map((t: any) => t.code)), ['NSC-021']);
  assert.deepEqual(Array.from(groups.upcoming.map((t: any) => t.code)), ['KRT-008', 'NSC-026', 'NSC-025', 'SRA-014']);
  assert.deepEqual(Array.from(groups.unscheduled.map((t: any) => t.code)), []);
  assert.deepEqual(Array.from(groups.completed.map((t: any) => t.code)), ['KRT-006']);

  // Defensive check: even if unassigned task is passed directly to groupMyWorkTasks, it is rejected
  const withUnassigned = core.groupMyWorkTasks([
    ...rakaAssigned,
    core.INITIAL_TASKS.find((t: any) => t.code === 'NSC-030')
  ], '2026-12-15');
  assert.equal(withUnassigned.unscheduled.length, 0);

  // An assigned unscheduled task DOES appear in unscheduled group
  const withAssignedUnscheduled = core.groupMyWorkTasks([
    ...rakaAssigned,
    { id: 'task_tmp', code: 'TMP-01', assigneeId: 'raka', status: 'ready', priority: 'P2', dueIso: null, blocked: false }
  ], '2026-12-15');
  assert.deepEqual(Array.from(withAssignedUnscheduled.unscheduled.map((t: any) => t.code)), ['TMP-01']);
});

test('Batch A: canonical task statuses, independent Blocked flag, and dependency gate invariants', () => {
  const canonical = new Set(['backlog', 'ready', 'in_progress', 'in_review', 'done', 'canceled']);
  for (const tk of core.INITIAL_TASKS) {
    assert.ok(canonical.has(tk.status), `Non-canonical status on ${tk.code}: ${tk.status}`);
  }

  // NSC-021 keeps canonical execution status 'in_progress' while blocked is independent
  const nsc021 = core.INITIAL_TASKS.find((t: any) => t.code === 'NSC-021');
  assert.equal(nsc021.status, 'in_progress');
  assert.equal(nsc021.blocked, true);

  // NSC-026 has unmet required prerequisite NSC-021 -> excluded from eligible next action even if status were 'ready'
  const nsc026 = core.INITIAL_TASKS.find((t: any) => t.code === 'NSC-026');
  const depInfo = core.getTaskDependencyInfo(nsc026, core.INITIAL_TASKS);
  assert.equal(depInfo.hasDeps, true);
  assert.equal(depInfo.allMet, false);
  assert.equal(depInfo.unmet[0].code, 'NSC-021');

  const readyButUnmet = core.getNextEligibleTask(
    [{ ...nsc026, status: 'ready' }],
    core.INITIAL_TASKS
  );
  assert.equal(readyButUnmet.nextTask, null);
  assert.equal(readyButUnmet.notReady.length, 1);

  // Once prerequisite reaches Done, dependency unlocks eligibility
  const unlockedTasks = core.INITIAL_TASKS.map((t: any) => (t.code === 'NSC-021' ? { ...t, status: 'done', blocked: false } : t));
  const readyAndMet = core.getNextEligibleTask(
    [{ ...nsc026, status: 'ready' }],
    unlockedTasks
  );
  assert.equal(readyAndMet.bucket, 'actionable');
  assert.equal(readyAndMet.nextTask.code, 'NSC-026');
});

test('Batch A: All Tasks search, filters, and sorting operate accurately within authorized scope', () => {
  const blockedOnly = core.filterAndSortTasks(core.INITIAL_TASKS, { blockedOnly: true }, core.INITIAL_PROJECTS, 'member', 'en');
  assert.deepEqual(Array.from(blockedOnly.map((t: any) => t.code)), ['NSC-021']);

  const unassignedOnly = core.filterAndSortTasks(core.INITIAL_TASKS, { assignee: 'unassigned' }, core.INITIAL_PROJECTS, 'member', 'en');
  assert.deepEqual(Array.from(unassignedOnly.map((t: any) => t.code)), ['NSC-030']);

  const kartaTasks = core.filterAndSortTasks(core.INITIAL_TASKS, { project: 'prj_karta' }, core.INITIAL_PROJECTS, 'member', 'en');
  assert.deepEqual(Array.from(kartaTasks.map((t: any) => t.code)), ['KRT-008', 'KRT-006']);

  const sortedByDue = core.filterAndSortTasks(core.INITIAL_TASKS, { sort: 'due' }, core.INITIAL_PROJECTS, 'member', 'en');
  assert.equal(sortedByDue[0].code, 'NSC-020'); // 2026-12-12
  assert.equal(sortedByDue[sortedByDue.length - 1].code, 'NSC-030'); // null -> end

  const indonesianSearch = core.filterAndSortTasks(core.INITIAL_TASKS, { search: 'sandbox' }, core.INITIAL_PROJECTS, 'member', 'id');
  assert.ok(indonesianSearch.some((t: any) => t.code === 'NSC-021'));
});

test('Batch A: sanitizeStateForRole clears restricted BPT-012 task detail and work filters on Owner -> Member switch', () => {
  const sanitized = core.sanitizeStateForRole(
    {
      role: 'owner',
      projects: core.INITIAL_PROJECTS,
      tasks: core.INITIAL_TASKS,
      selectedTaskId: 'task_bpt012',
      taskDetailMode: 'full',
      lastTriggerSelector: '#at-row-task_bpt012',
      workSearch: 'BumiPay',
      workProjectFilter: 'prj_bumipay',
      workStatusFilter: 'ready',
      workPriorityFilter: 'P1',
      workAssigneeFilter: 'me',
      workBlockedOnly: true
    },
    'member'
  );
  assert.equal(sanitized.role, 'member');
  assert.equal(sanitized.selectedTaskId, null);
  assert.equal(sanitized.taskDetailMode, 'peek');
  assert.equal(sanitized.lastTriggerSelector, null);
  assert.equal(sanitized.workSearch, '');
  assert.equal(sanitized.workProjectFilter, 'all');
  assert.equal(sanitized.workStatusFilter, 'all');
  assert.equal(sanitized.workPriorityFilter, 'all');
  assert.equal(sanitized.workAssigneeFilter, 'all');
  assert.equal(sanitized.workBlockedOnly, false);

  // Authorized task remains open across Owner -> Member switch
  const authorizedSwitch = core.sanitizeStateForRole(
    {
      role: 'owner',
      projects: core.INITIAL_PROJECTS,
      tasks: core.INITIAL_TASKS,
      selectedTaskId: 'task_nsc021',
      taskDetailMode: 'peek'
    },
    'member'
  );
  assert.equal(authorizedSwitch.selectedTaskId, 'task_nsc021');
});

test('Batch A: Northstar verified progress remains strictly 50% regardless of task counts or statuses', () => {
  const northstar = core.INITIAL_PROJECTS.find((p: any) => p.id === 'prj_northstar');
  const prog = core.computeProjectProgress(northstar);
  assert.equal(prog.basis, 'milestone_points');
  assert.equal(prog.approvedPoints, 50);
  assert.equal(prog.totalPoints, 100);
  assert.equal(prog.percent, 50);
});
