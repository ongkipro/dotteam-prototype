import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

interface DotTeamCoreApi {
  I18N: Record<'en' | 'id', Record<string, string>>;
  TEAMS: Record<string, { id: string; name: string; color: string }>;
  DEMO_CAPABILITIES: Record<string, { canCreateProject: boolean; permittedTeams: string[] }>;
  INITIAL_PROJECTS: Array<Record<string, unknown>>;
  INITIAL_TASKS: Array<Record<string, unknown>>;
  INITIAL_MEMBER_TASKS: Array<Record<string, unknown>>;
  getRoleCapabilities: (
    role: string,
    overrides?: { canCreateProject?: boolean; permittedTeams?: string[] }
  ) => { canCreateProject: boolean; permittedTeams: string[] };
  canCreateProject: (
    role: string,
    overrides?: { canCreateProject?: boolean; permittedTeams?: string[] }
  ) => boolean;
  getPermittedTeams: (
    role: string,
    overrides?: { canCreateProject?: boolean; permittedTeams?: string[] }
  ) => string[];
  isProjectAuthorized: (project: Record<string, unknown>, role: string) => boolean;
  sanitizeStateForRole: (
    state: Record<string, unknown>,
    nextRole: string,
    overrides?: { canCreateProject?: boolean; permittedTeams?: string[] }
  ) => Record<string, unknown>;
  computeProjectProgress: (project: Record<string, unknown>) => {
    basis: string;
    percent: number | null;
    approvedPoints: number;
    totalPoints: number;
    metKpis: number;
    totalKpis: number;
  };
  getVisibleProjects: (projects: Array<Record<string, unknown>>, role: string) => Array<Record<string, unknown>>;
  filterProjects: (
    projects: Array<Record<string, unknown>>,
    filters: { search?: string; team?: string; health?: string },
    lang?: string
  ) => Array<Record<string, unknown>>;
  computePortfolioSummary: (projects: Array<Record<string, unknown>>) => {
    totalProjects: number;
    scoredCount: number;
    avgVerifiedPercent: number | null;
    unknownCount: number;
    retainerCount: number;
    atRiskCount: number;
    offTrackCount: number;
    attentionCount: number;
    pendingReviews: number;
  };
  getNextEligibleTask: (tasks: Array<Record<string, unknown>>, allTasks?: Array<Record<string, unknown>>) => {
    nextTask: Record<string, unknown> | null;
    bucket: string | null;
    actionable: Array<Record<string, unknown>>;
    blocked: Array<Record<string, unknown>>;
    inReview: Array<Record<string, unknown>>;
    notReady?: Array<Record<string, unknown>>;
    completed: Array<Record<string, unknown>>;
  };
  sortMilestonesByDate: (projects: Array<Record<string, unknown>>) => Array<Record<string, unknown>>;
  formatLocaleDate: (isoDate: string, lang: string, includeYear?: boolean) => string;
  formatLocaleNumber: (value: number, lang: string) => string;
  createProjectRecord: (
    input: {
      name: string;
      client: string;
      team: string;
      lifecycle: string;
      health?: string;
      progressModel: string;
    },
    role: string,
    overrides?: { canCreateProject?: boolean; permittedTeams?: string[] }
  ) => { error?: string; project?: Record<string, unknown> };
}

function loadDotTeamCore(): DotTeamCoreApi {
  const htmlPath = path.resolve(process.cwd(), 'dotteam-a1b.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(match && match[1], 'dotteam-a1b.html must contain inline script block');

  const sandbox: Record<string, unknown> = {
    __DOTTEAM_TEST_MODE__: true,
    Date,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    Intl
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;

  vm.runInNewContext(match[1], sandbox);
  const core = sandbox.DotTeamCore as DotTeamCoreApi | undefined;
  assert.ok(core, 'DotTeamCore must be exposed from dotteam-a1b.html');
  return core;
}

const core = loadDotTeamCore();

test('Northstar Commerce calculates exact 50% verified progress from approved milestone points', () => {
  const northstar = core.INITIAL_PROJECTS.find((p) => p.id === 'prj_northstar');
  assert.ok(northstar, 'Northstar Commerce project must exist');

  const progress = core.computeProjectProgress(northstar);
  assert.equal(progress.basis, 'milestone_points');
  assert.equal(progress.approvedPoints, 50);
  assert.equal(progress.totalPoints, 100);
  assert.equal(progress.percent, 50);
});

test('Unknown progress project never invents a percentage when basis or baseline approval is missing', () => {
  const vela = core.INITIAL_PROJECTS.find((p) => p.id === 'prj_vela');
  assert.ok(vela, 'Vela Health unknown-progress project must exist');

  const progress = core.computeProjectProgress(vela);
  assert.equal(progress.basis, 'unknown');
  assert.equal(progress.percent, null);
  assert.equal(progress.totalPoints, 0);

  // Unapproved milestone baseline MUST remain Unknown rather than 0%
  const unapprovedBaseline = {
    progressModel: 'milestone_points',
    baselineApproved: false,
    milestones: [
      { id: 'm1', points: 40, approved: false },
      { id: 'm2', points: 60, approved: false }
    ]
  };
  assert.equal(core.computeProjectProgress(unapprovedBaseline).basis, 'unknown');
  assert.equal(core.computeProjectProgress(unapprovedBaseline).percent, null);

  // Invalid non-positive milestone point weight MUST fail safely to Unknown
  const invalidPoints = {
    progressModel: 'milestone_points',
    baselineApproved: true,
    milestones: [
      { id: 'm1', points: 0, approved: true },
      { id: 'm2', points: 50, approved: false }
    ]
  };
  assert.equal(core.computeProjectProgress(invalidPoints).basis, 'unknown');
  assert.equal(core.computeProjectProgress(invalidPoints).percent, null);
});

test('Recurring retainer evaluates period-based KPIs rather than one-time percentage', () => {
  const sora = core.INITIAL_PROJECTS.find((p) => p.id === 'prj_sora');
  assert.ok(sora, 'Sora Mobility retainer project must exist');

  const progress = core.computeProjectProgress(sora);
  assert.equal(progress.basis, 'retainer_kpi');
  assert.equal(progress.percent, null);
  assert.equal(progress.metKpis, 3);
  assert.equal(progress.totalKpis, 4);
});

test('Role scope separates Owner full portfolio from Member participating team scope', () => {
  const ownerList = core.getVisibleProjects(core.INITIAL_PROJECTS, 'owner');
  const memberList = core.getVisibleProjects(core.INITIAL_PROJECTS, 'member');

  assert.equal(ownerList.length, 6);
  assert.equal(memberList.length, 4);
  assert.equal(
    memberList.some((p) => p.id === 'prj_bumipay'),
    false,
    'Owner-restricted project must not appear in Member scope'
  );
  const bumipay = core.INITIAL_PROJECTS.find((p) => p.id === 'prj_bumipay')!;
  assert.equal(core.isProjectAuthorized(bumipay, 'owner'), true);
  assert.equal(core.isProjectAuthorized(bumipay, 'member'), false);
});

test('sanitizeStateForRole clears restricted open project and modal state when switching Owner -> Member', () => {
  const sanitized = core.sanitizeStateForRole(
    {
      role: 'owner',
      projects: core.INITIAL_PROJECTS,
      selectedProjectId: 'prj_bumipay',
      detailUpdateDraft: 'Sensitive note',
      detailUpdateError: 'err',
      lastTriggerSelector: '#ov-prj-prj_bumipay',
      createModalOpen: true,
      createFormError: 'err',
      toast: { message: 'Owner toast' }
    },
    'member'
  );

  assert.equal(sanitized.role, 'member');
  assert.equal(sanitized.selectedProjectId, null);
  assert.equal(sanitized.detailUpdateDraft, '');
  assert.equal(sanitized.lastTriggerSelector, null);
  assert.equal(sanitized.createModalOpen, false);
  assert.equal(sanitized.toast, null);

  // Authorized project stays open on role switch
  const authorizedSwitch = core.sanitizeStateForRole(
    {
      role: 'owner',
      projects: core.INITIAL_PROJECTS,
      selectedProjectId: 'prj_northstar',
      createModalOpen: false
    },
    'member'
  );
  assert.equal(authorizedSwitch.selectedProjectId, 'prj_northstar');
});

test('Capability check gates project creation and validates permitted team without hardcoding production roles', () => {
  assert.equal(core.canCreateProject('owner'), true);
  assert.equal(core.canCreateProject('member'), false);
  assert.equal(core.canCreateProject('member', { canCreateProject: true }), true);

  // Default Member cannot create projects
  const memberBlocked = core.createProjectRecord(
    { name: 'Member Test', client: 'Client', team: 'product', lifecycle: 'active', health: 'on_track', progressModel: 'milestone_points' },
    'member'
  );
  assert.equal(memberBlocked.error, 'forbidden');

  // Permitted team validation rejects unauthorized team even when creation capability is granted
  const badTeam = core.createProjectRecord(
    { name: 'Finance Draft', client: 'Client', team: 'finance', lifecycle: 'active', health: 'on_track', progressModel: 'unknown' },
    'member',
    { canCreateProject: true, permittedTeams: ['product', 'engineering'] }
  );
  assert.equal(badTeam.error, 'team_not_permitted');

  // Owner creating a draft milestone project starts with Unknown progress (never 0%) and preserves independent health/lifecycle
  const draftMilestone = core.createProjectRecord(
    {
      name: 'Horizon Retail Platform',
      client: 'Horizon Group',
      team: 'product',
      lifecycle: 'active',
      health: 'at_risk',
      progressModel: 'milestone_points'
    },
    'owner'
  );
  assert.ok(draftMilestone.project);
  assert.equal(draftMilestone.project.lifecycle, 'active');
  assert.equal(draftMilestone.project.health, 'at_risk');
  assert.equal(draftMilestone.project.baselineApproved, false);
  assert.equal(core.computeProjectProgress(draftMilestone.project).basis, 'unknown');
  assert.equal(core.computeProjectProgress(draftMilestone.project).percent, null);

  // Retainer basis preserves caller's chosen lifecycle & health independently
  const draftRetainer = core.createProjectRecord(
    {
      name: 'Orbit Support',
      client: 'Orbit Inc',
      team: 'growth',
      lifecycle: 'discovery',
      health: 'unknown',
      progressModel: 'retainer_kpi'
    },
    'owner'
  );
  assert.ok(draftRetainer.project);
  assert.equal(draftRetainer.project.lifecycle, 'discovery');
  assert.equal(draftRetainer.project.health, 'unknown');
  assert.equal(core.computeProjectProgress(draftRetainer.project).basis, 'retainer_kpi');
});

test('getNextEligibleTask excludes done/canceled/backlog/unmet-dep tasks and prioritizes actionable over blocked and in_review', () => {
  // Unified Option 1 fixture: INITIAL_MEMBER_TASKS is derived from INITIAL_TASKS (Raka's 7 assigned tasks).
  // Expected nextTask migrated from legacy 'tsk_2' -> 'task_nsc020' (NSC-020, P1 Ready, overdue 2026-12-12);
  // all behavioral invariants (actionable > blocked > in_review, closed excluded) remain unchanged.
  const result = core.getNextEligibleTask(core.INITIAL_MEMBER_TASKS, core.INITIAL_TASKS);
  assert.equal(result.bucket, 'actionable');
  assert.ok(result.nextTask);
  assert.equal(result.nextTask.id, 'task_nsc020'); // P1 Ready overdue beats P0 Blocked & excludes Done/Backlog
  assert.equal(result.nextTask.code, 'NSC-020');
  assert.equal(result.actionable.length, 2);
  assert.equal(result.blocked.length, 1);
  assert.equal(result.inReview.length, 1);
  assert.equal(result.completed.length, 1);
  assert.equal(result.notReady?.length, 2);

  // When only done/canceled tasks exist, nextTask is null
  const noneOpen = core.getNextEligibleTask([
    { id: 'a', priority: 'P0', status: 'done', blocked: false, dueIso: '2026-12-15' },
    { id: 'b', priority: 'P1', status: 'canceled', blocked: false, dueIso: '2026-12-15' }
  ]);
  assert.equal(noneOpen.nextTask, null);
  assert.equal(noneOpen.bucket, null);

  // When actionable tasks are empty, falls back to blocked before in_review
  const onlyBlockedAndReview = core.getNextEligibleTask([
    { id: 'rev', priority: 'P0', status: 'in_review', blocked: false, dueIso: '2026-12-15' },
    { id: 'blk', priority: 'P1', status: 'in_progress', blocked: true, dueIso: '2026-12-16' }
  ]);
  assert.equal(onlyBlockedAndReview.bucket, 'blocked');
  assert.equal(onlyBlockedAndReview.nextTask?.id, 'blk');
});

test('Legacy-fixture regression: shared getNextEligibleTask preserves exact original tsk_1..tsk_5 behavior', () => {
  const LEGACY_A1B_MEMBER_TASKS = [
    { id: 'tsk_2', projectId: 'prj_karta', priority: 'P1', dueIso: '2026-12-16', status: 'in_progress', blocked: false },
    { id: 'tsk_1', projectId: 'prj_northstar', priority: 'P0', dueIso: '2026-12-16', status: 'in_progress', blocked: true },
    { id: 'tsk_3', projectId: 'prj_sora', priority: 'P2', dueIso: '2026-12-18', status: 'ready', blocked: false },
    { id: 'tsk_4', projectId: 'prj_northstar', priority: 'P2', dueIso: '2026-12-15', status: 'in_review', blocked: false },
    { id: 'tsk_5', projectId: 'prj_northstar', priority: 'P1', dueIso: '2026-12-14', status: 'done', blocked: false }
  ];
  const result = core.getNextEligibleTask(LEGACY_A1B_MEMBER_TASKS);
  assert.equal(result.bucket, 'actionable');
  assert.ok(result.nextTask);
  assert.equal(result.nextTask.id, 'tsk_2');
  assert.equal(result.actionable.length, 2);
  assert.equal(result.blocked.length, 1);
  assert.equal(result.inReview.length, 1);
  assert.equal(result.completed.length, 1);
});

test('sortMilestonesByDate orders upcoming milestones strictly chronologically by dueIso', () => {
  const sorted = core.sortMilestonesByDate(core.INITIAL_PROJECTS);
  const dates = Array.from(sorted.map((p) => (p.nextMilestone as { dueIso: string }).dueIso));
  assert.deepEqual(dates, [
    '2026-12-16',
    '2026-12-17',
    '2026-12-18',
    '2026-12-19',
    '2026-12-21',
    '2026-12-22'
  ]);
});

test('Project search, team filter, and health filter combine accurately', () => {
  const bySearch = core.filterProjects(core.INITIAL_PROJECTS, { search: 'northstar' }, 'en');
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'prj_northstar');

  const byTeamAndHealth = core.filterProjects(
    core.INITIAL_PROJECTS,
    { team: 'design', health: 'unknown' },
    'en'
  );
  assert.equal(byTeamAndHealth.length, 1);
  assert.equal(byTeamAndHealth[0].id, 'prj_vela');

  const noMatch = core.filterProjects(core.INITIAL_PROJECTS, { search: 'does-not-exist' }, 'id');
  assert.equal(noMatch.length, 0);
});

test('Portfolio summary dynamically reflects total projects and excludes unknown and retainer projects from average', () => {
  const summary = core.computePortfolioSummary(core.INITIAL_PROJECTS);
  assert.equal(summary.totalProjects, 6);
  assert.equal(summary.scoredCount, 4);
  assert.equal(summary.unknownCount, 1);
  assert.equal(summary.retainerCount, 1);
  // Scored projects: Northstar 50%, Karta 68%, Lumen 25%, BumiPay 80% => avg (50+68+25+80)/4 = 55.75 => 56%
  assert.equal(summary.avgVerifiedPercent, 56);

  // Adding a draft project updates totalProjects dynamically to 7 while keeping avgVerifiedPercent at 56%
  const created = core.createProjectRecord(
    { name: 'Delta Ops', client: 'Delta', team: 'operations', lifecycle: 'discovery', health: 'unknown', progressModel: 'milestone_points' },
    'owner'
  );
  assert.ok(created.project);
  const updatedSummary = core.computePortfolioSummary([created.project, ...core.INITIAL_PROJECTS]);
  assert.equal(updatedSummary.totalProjects, 7);
  assert.equal(updatedSummary.unknownCount, 2);
  assert.equal(updatedSummary.avgVerifiedPercent, 56);
});

test('EN and ID translation dictionaries have identical keys and required Indonesian hybrid phrases', () => {
  const enKeys = Object.keys(core.I18N.en).sort();
  const idKeys = Object.keys(core.I18N.id).sort();
  assert.deepEqual(idKeys, enKeys, 'EN and ID dictionaries must have identical key sets');

  assert.equal(core.I18N.id.createProject, 'Buat project');
  assert.equal(core.I18N.id.activeProjects, 'Project aktif');
  assert.equal(core.I18N.id.pendingReview, 'Menunggu review');
  assert.equal(core.I18N.id.noMatchingProjects, 'Tidak ada project yang sesuai filter');
  assert.equal(core.I18N.id.viewDetails, 'Lihat detail');
  assert.equal(core.I18N.id.tasksAwaitingReview, 'Task menunggu review');
  assert.equal(core.I18N.id.staleBannerTitle, 'Data belum diperbarui');
  assert.equal(core.I18N.id.collapseSidebar, 'Ringkas sidebar');
  // Off track and Blocked remain semantically distinct in Indonesian
  assert.notEqual(core.I18N.id.health_off_track, core.I18N.id.blockedTag);
});

test('Locale formatters produce valid EN and ID dates and numbers', () => {
  const enDate = core.formatLocaleDate('2026-12-16', 'en', true);
  const idDate = core.formatLocaleDate('2026-12-16', 'id', true);
  assert.ok(enDate.includes('2026'));
  assert.ok(idDate.includes('2026'));
  assert.equal(core.formatLocaleNumber(1420, 'en'), '1,420');
  assert.equal(core.formatLocaleNumber(1420, 'id'), '1.420');
});
