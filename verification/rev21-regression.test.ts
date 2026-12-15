import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

function loadCore() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'dotteam-a1b.html'), 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(match && match[1]);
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

test('Rev 2.1: sanitizeStateForRole clears search, teamFilter, healthFilter, and createDraft on role switch', () => {
  const sanitized = core.sanitizeStateForRole(
    {
      role: 'owner',
      projects: core.INITIAL_PROJECTS,
      selectedProjectId: 'prj_bumipay',
      search: 'BumiPay',
      teamFilter: 'finance',
      healthFilter: 'on_track',
      createDraft: { name: 'Secret Draft', client: 'Secret', team: 'finance', lifecycle: 'draft', health: 'unknown', progressModel: 'unknown' }
    },
    'member'
  );
  assert.equal(sanitized.role, 'member');
  assert.equal(sanitized.selectedProjectId, null);
  assert.equal(sanitized.search, '');
  assert.equal(sanitized.teamFilter, 'all');
  assert.equal(sanitized.healthFilter, 'all');
  assert.equal(sanitized.createDraft, null);
});

test('Rev 2.1: INITIAL_PROJECTS uses canonical Spec 02 lifecycle values (no retainer/closing/discovery)', () => {
  const canonical = new Set(['draft', 'active', 'on_hold', 'completed', 'canceled']);
  for (const p of core.INITIAL_PROJECTS) {
    assert.ok(canonical.has(p.lifecycle), `Project ${p.id} has non-canonical lifecycle: ${p.lifecycle}`);
  }
});

test('Rev 2.1: createProjectRecord defaults to canonical draft lifecycle and supports completed/canceled', () => {
  const res = core.createProjectRecord(
    { name: 'Spec Aligned', client: 'Client A', team: 'product', lifecycle: 'completed', health: 'on_track', progressModel: 'unknown' },
    'owner'
  );
  assert.ok(res.project);
  assert.equal(res.project.lifecycle, 'completed');

  const fallback = core.createProjectRecord(
    { name: 'Default Lifecycle', client: 'Client B', team: 'product', lifecycle: 'invalid_val', health: 'unknown', progressModel: 'unknown' },
    'owner'
  );
  assert.ok(fallback.project);
  assert.equal(fallback.project.lifecycle, 'draft');
});

test('Rev 2.1: I18N includes new singular/plural, stale stamp, and canonical lifecycle keys with EN/ID parity', () => {
  const requiredKeys = [
    'staleFreshnessStamp',
    'decisionStripTitleSingle',
    'metricScopeOwnerSingle',
    'decisionWordSingle',
    'decisionWordPlural',
    'reviewWordSingle',
    'reviewWordPlural',
    'lifecycle_draft',
    'lifecycle_completed',
    'lifecycle_canceled'
  ];
  for (const k of requiredKeys) {
    assert.ok(typeof core.I18N.en[k] === 'string' && core.I18N.en[k].length > 0, `Missing EN key: ${k}`);
    assert.ok(typeof core.I18N.id[k] === 'string' && core.I18N.id[k].length > 0, `Missing ID key: ${k}`);
  }
  assert.deepEqual(Object.keys(core.I18N.id).sort(), Object.keys(core.I18N.en).sort());
});
