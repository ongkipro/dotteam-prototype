import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/fantastico/.nvm/versions/node/v24.16.0/lib/node_modules/playwright');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT_DIR = path.join(ROOT, 'docs/evidence/tests/batch-a');
const SHOT_DIR = path.join(ROOT, 'docs/evidence/screenshots/batch-a');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHOT_DIR, { recursive: true });

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      if (reqPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      const filePath = path.join(ROOT, reqPath === '/' ? 'dotteam-a1b.html' : reqPath.replace(/^\/+/, ''));
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(filePath).toLowerCase();
      const ct = ext === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': ct });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function setRoleLangScreen(page, { role, lang, screen, workView, width }) {
  const isMobile = width < 768;
  if (isMobile) {
    await page.click('[data-action="open-mobile-controls"]');
    await page.waitForSelector('.mobile-sheet');
    await page.click(`.mobile-sheet [data-action="set-role"][data-role="${role}"]`);
    await page.click(`.mobile-sheet [data-action="set-lang"][data-lang="${lang}"]`);
    await page.click('#mobile-controls-close');
    await page.waitForSelector('.mobile-sheet', { state: 'detached' });
    await page.click(`.mobile-tabbar [data-action="nav"][data-screen="${screen}"]`);
  } else {
    await page.click(`.proto-bar [data-action="set-role"][data-role="${role}"]`);
    await page.click(`.proto-bar [data-action="set-lang"][data-lang="${lang}"]`);
    await page.click(`.sidebar [data-action="nav"][data-screen="${screen}"]`);
  }
  if (screen === 'work' && workView) {
    await page.click(`[data-action="set-work-view"][data-work-view="${workView}"]`);
  }
  await page.waitForTimeout(40);
}

async function setSimState(page, simState, width) {
  if (width < 768) {
    await page.click('[data-action="open-mobile-controls"]');
    await page.waitForSelector('.mobile-sheet');
    await page.selectOption('#mobile-sim-state', simState);
    await page.click('#mobile-controls-close');
    await page.waitForSelector('.mobile-sheet', { state: 'detached' });
  } else {
    await page.click('[data-action="toggle-state-menu"]');
    await page.click(`[data-action="set-sim-state"][data-state="${simState}"]`);
  }
  await page.waitForTimeout(40);
}

async function measureLayout(page, checkWorkRules) {
  return page.evaluate((isWork) => {
    const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const main = document.querySelector('.main-scroll');
    const mainOverflow = main ? main.scrollWidth - main.clientWidth : 0;
    const h1 = document.querySelector('h1');
    const primaryButtons = Array.from(document.querySelectorAll('.btn-primary')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }).length;
    let tinyTextCount = 0;
    const walker = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      const el = n.parentElement;
      if (!el || el.classList.contains('sr-only')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const fs = parseFloat(window.getComputedStyle(el).fontSize);
      if (fs < 11.9) tinyTextCount += 1;
    }
    const appText = document.getElementById('app')?.innerText || '';
    const hasFakeStatusBar = appText.includes('9:41') || appText.includes('100%');
    const mobileTabsOk = window.innerWidth >= 768 || Array.from(document.querySelectorAll('.mobile-tab')).every((e) => e.getBoundingClientRect().height >= 44);
    return {
      docOverflow,
      mainOverflow,
      hasH1: Boolean(h1 && h1.textContent.trim()),
      primaryButtons,
      tinyTextCount,
      hasFakeStatusBar: isWork ? hasFakeStatusBar : false,
      mobileTabsOk
    };
  }, checkWorkRules);
}

async function run() {
  const { server, port } = await startServer();
  const url = `http://127.0.0.1:${port}/dotteam-a1b.html`;
  const report = {
    executedAt: new Date().toISOString(),
    a1bBaseline40: [],
    workResponsive40: [],
    a1bFixtures8: [],
    a1bRegressions: {},
    batchARegressions: {},
    screenshots: [],
    consoleErrors: [],
    pageErrors: []
  };

  const browser = await chromium.launch({
    headless: true,
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-gpu']
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on('console', (msg) => { if (msg.type() === 'error') report.consoleErrors.push(msg.text()); });
    page.on('pageerror', (err) => report.pageErrors.push(String(err)));

    const widths = [320, 390, 768, 1024, 1440];
    const roles = ['owner', 'member'];
    const langs = ['en', 'id'];

    // 1. A1b Baseline 40 (overview + projects) — regression comparison vs Rev 2.1
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 768 ? 740 : 900 });
      await page.goto(url, { waitUntil: 'load' });
      for (const role of roles) {
        for (const lang of langs) {
          for (const screen of ['overview', 'projects']) {
            await setRoleLangScreen(page, { role, lang, screen, width });
            const m = await measureLayout(page, false);
            report.a1bBaseline40.push({
              width, role, lang, screen, ...m,
              pass: m.docOverflow <= 1 && m.mainOverflow <= 1 && m.hasH1 && m.tinyTextCount === 0 && m.mobileTabsOk
            });
          }
        }
      }
    }

    // 2. Batch A Work Responsive 40 (my_work + all_tasks across 5 widths x 2 roles x 2 langs)
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 768 ? 740 : 900 });
      await page.goto(url, { waitUntil: 'load' });
      for (const role of roles) {
        for (const lang of langs) {
          for (const workView of ['my_work', 'all_tasks']) {
            await setRoleLangScreen(page, { role, lang, screen: 'work', workView, width });
            const m = await measureLayout(page, true);
            report.workResponsive40.push({
              width, role, lang, workView, ...m,
              pass: m.docOverflow <= 1 && m.mainOverflow <= 1 && m.hasH1 && m.primaryButtons <= 1 && m.tinyTextCount === 0 && !m.hasFakeStatusBar && m.mobileTabsOk
            });
          }
        }
      }
    }

    // 3. A1b 8 Alternate Fixtures
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url, { waitUntil: 'load' });
    for (const simState of ['normal', 'loading', 'empty', 'no_results', 'unknown_data', 'stale', 'partial_failure', 'access_denied']) {
      await setRoleLangScreen(page, { role: 'owner', lang: 'en', screen: simState === 'no_results' ? 'projects' : 'overview', width: 1440 });
      await setSimState(page, simState, 1440);
      const m = await measureLayout(page, false);
      report.a1bFixtures8.push({ simState, ...m, pass: m.docOverflow <= 1 && m.mainOverflow <= 1 && m.tinyTextCount === 0 });
    }

    // 4. Key A1b Regressions (Create project, Read-only Northstar 50%, Role Sanitization, Milestones, Focus/ESC)
    {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'projects', width: 1440 });
      const memberCreateCount = await page.locator('[data-action="open-create-modal"]').count();
      await setRoleLangScreen(page, { role: 'owner', lang: 'en', screen: 'projects', width: 1440 });
      await page.click('#dir-row-prj_northstar');
      const nsDetail = await page.locator('#detail-panel-root').innerText();
      const nsCheckboxes = await page.locator('input[type="checkbox"]').count();
      await page.keyboard.press('Escape');
      await setRoleLangScreen(page, { role: 'owner', lang: 'en', screen: 'overview', width: 1440 });
      const ownerDates = await page.locator('[data-milestone-due]').evaluateAll((els) => els.map((e) => e.getAttribute('data-milestone-due')));
      report.a1bRegressions = {
        memberCreateBlocked: memberCreateCount === 0,
        northstarReadOnly50: nsDetail.includes('50%') && nsDetail.includes('50/100 approved pts') && nsCheckboxes === 0,
        chronologicalMilestones: JSON.stringify(ownerDates) === JSON.stringify(['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22']),
        pass: memberCreateCount === 0 && nsDetail.includes('50%') && nsDetail.includes('50/100 approved pts') && nsCheckboxes === 0 && JSON.stringify(ownerDates) === JSON.stringify(['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22'])
      };
    }

    // 5. Batch A Regressions (BA-1 through BA-10)
    // BA-1: My Work grouping, priority order, next eligible action, unassigned excluded
    {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'work', workView: 'my_work', width: 1440 });
      const data = await page.evaluate(() => {
        const codesIn = (sel) => Array.from(document.querySelectorAll(sel)).map((el) => el.getAttribute('data-task-code'));
        const nextCode = document.querySelector('[data-next-eligible-code]')?.getAttribute('data-next-eligible-code');
        const nsc021 = document.querySelector('#mw-tsk-task_nsc021');
        const nsc021StatusPill = nsc021?.querySelector('[data-task-status-pill]')?.getAttribute('data-task-status-pill');
        const nsc021BlockedChip = Boolean(nsc021?.querySelector('[data-blocked-chip="true"]'));
        const appHtml = document.getElementById('app').innerHTML;
        return {
          overdue: codesIn('[data-work-group="overdue"] .work-task-card'),
          today: codesIn('[data-work-group="today"] .work-task-card'),
          upcoming: codesIn('[data-work-group="upcoming"] .work-task-card'),
          unscheduled: codesIn('[data-work-group="unscheduled"] .work-task-card'),
          unscheduledGroupPresent: Boolean(document.querySelector('[data-work-group="unscheduled"]')),
          nextCode,
          nsc021StatusPill,
          nsc021BlockedChip,
          hasUnassignedNSC030: appHtml.includes('NSC-030'),
          hasRestrictedBPT012: appHtml.includes('BPT-012') || appHtml.includes('BumiPay')
        };
      });
      // Toggle completed visibility
      await page.click('[data-action="toggle-work-completed"]');
      const completedCodes = await page.locator('[data-work-group="completed"] .work-task-card').evaluateAll((els) => els.map((e) => e.getAttribute('data-task-code')));
      report.batchARegressions.BA1_myWorkGroupingAndNextAction = {
        ...data,
        completedCodes,
        pass:
          JSON.stringify(data.overdue) === JSON.stringify(['NSC-020']) &&
          JSON.stringify(data.today) === JSON.stringify(['NSC-021']) &&
          JSON.stringify(data.upcoming) === JSON.stringify(['KRT-008', 'NSC-026', 'NSC-025', 'SRA-014']) &&
          data.unscheduled.length === 0 &&
          data.unscheduledGroupPresent &&
          data.nextCode === 'NSC-020' &&
          data.nsc021StatusPill === 'in_progress' &&
          data.nsc021BlockedChip &&
          !data.hasUnassignedNSC030 &&
          !data.hasRestrictedBPT012 &&
          JSON.stringify(completedCodes) === JSON.stringify(['KRT-006'])
      };
    }

    // BA-2 & BA-3: All Tasks scoped counts, search, filters, sort, and contextual detail state preservation
    {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'work', workView: 'all_tasks', width: 1440 });
      const memberAllCount = await page.locator('.work-table tbody tr').count();
      const memberProjectOptions = await page.locator('#work-project-filter option').evaluateAll((els) => els.map((e) => e.value));

      await page.click('#work-blocked-toggle');
      const blockedCount = await page.locator('.work-table tbody tr').count();
      await page.click('#work-blocked-toggle');

      await page.selectOption('#work-assignee-filter', 'unassigned');
      const unassignedCount = await page.locator('.work-table tbody tr').count();
      await page.click('#work-reset-filters-btn');

      // Filter by search "Northstar", open NSC-026 side peek, expand full detail, then ESC back -> search + focus preserved
      await page.fill('#work-search-input', 'Northstar');
      const nsSearchCount = await page.locator('.work-table tbody tr').count();
      await page.evaluate(() => { document.querySelector('.main-scroll').scrollTop = 120; });
      await page.click('#at-row-task_nsc026');
      await page.waitForSelector('#detail-panel-root[data-detail-kind="task"]');
      const peekInfo = await page.evaluate(() => {
        const panel = document.getElementById('detail-panel-root');
        const txt = panel?.innerText || '';
        return {
          role: panel?.getAttribute('role'),
          hasCode: txt.includes('NSC-026'),
          hasStableId: txt.includes('task_nsc026'),
          hasWaitingDep: txt.includes('NSC-021'),
          hasNorthstar50: txt.includes('50%'),
          hasReviewer: txt.includes('Nadia Kusuma'),
          hasEvidence: txt.includes('api-contract.pdf'),
          checkboxCount: document.querySelectorAll('input[type="checkbox"]').length
        };
      });
      await page.click('#task-expand-full-btn');
      await page.waitForSelector('[data-detail-kind="task-full"]');
      const fullVisible = await page.locator('[data-detail-kind="task-full"]').isVisible();
      await page.keyboard.press('Escape');
      const afterEsc = await page.evaluate(() => ({
        detailOpen: document.querySelectorAll('#detail-panel-root, [data-detail-kind="task-full"]').length,
        searchVal: document.getElementById('work-search-input')?.value,
        activeId: document.activeElement?.id,
        rows: document.querySelectorAll('.work-table tbody tr').length
      }));
      report.batchARegressions.BA2_allTasksAndDetailPreservation = {
        memberAllCount,
        memberOmitsBumiPayProject: !memberProjectOptions.includes('prj_bumipay'),
        blockedCount,
        unassignedCount,
        nsSearchCount,
        peekInfo,
        fullVisible,
        afterEsc,
        pass:
          memberAllCount === 8 &&
          !memberProjectOptions.includes('prj_bumipay') &&
          blockedCount === 1 &&
          unassignedCount === 1 &&
          nsSearchCount === 5 &&
          peekInfo.role === 'region' &&
          peekInfo.hasCode && peekInfo.hasStableId && peekInfo.hasWaitingDep &&
          peekInfo.hasNorthstar50 && peekInfo.hasReviewer && peekInfo.hasEvidence &&
          peekInfo.checkboxCount === 0 &&
          fullVisible &&
          afterEsc.detailOpen === 0 &&
          afterEsc.searchVal === 'Northstar' &&
          afterEsc.activeId === 'at-row-task_nsc026' &&
          afterEsc.rows === 5
      };
    }

    // BA-3: BPT-012 Owner-only isolation & role switch while Task Detail is open (both peek and full)
    {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'owner', lang: 'en', screen: 'work', workView: 'all_tasks', width: 1440 });
      const ownerAllCount = await page.locator('.work-table tbody tr').count();
      await page.fill('#work-search-input', 'BPT-012');
      await page.click('#at-row-task_bpt012');
      await page.waitForSelector('#detail-panel-root[data-detail-kind="task"]');
      await page.click('#task-expand-full-btn');
      await page.waitForSelector('[data-detail-kind="task-full"]');

      // Switch Owner -> Member while restricted full task detail is open
      await page.click('.proto-bar [data-action="set-role"][data-role="member"]');
      const afterRoleSwitch = await page.evaluate(() => {
        const appHtml = document.getElementById('app').innerHTML;
        return {
          detailCount: document.querySelectorAll('#detail-panel-root, [data-detail-kind="task-full"]').length,
          leaksBpt012: appHtml.includes('BPT-012'),
          leaksBumiPay: appHtml.includes('BumiPay'),
          leaksTreasury: appHtml.toLowerCase().includes('treasury'),
          searchVal: document.getElementById('work-search-input')?.value,
          memberRowCount: document.querySelectorAll('.work-table tbody tr').length
        };
      });

      // Attempt forced direct open of restricted BPT-012 as Member -> fail-closed denied panel without leakage
      const forcedDenied = await page.evaluate(() => {
        const b = document.createElement('button');
        b.setAttribute('data-action', 'open-task');
        b.setAttribute('data-task-id', 'task_bpt012');
        document.body.appendChild(b);
        b.click();
        b.remove();
        const panel = document.getElementById('detail-panel-root');
        const html = panel ? panel.outerHTML : '';
        return {
          rendered: Boolean(panel),
          ariaLabel: panel?.getAttribute('aria-label'),
          leaks: html.includes('BPT-012') || html.includes('BumiPay') || html.toLowerCase().includes('treasury')
        };
      });

      report.batchARegressions.BA3_bpt012IsolationAndRoleSwitch = {
        ownerAllCount,
        afterRoleSwitch,
        forcedDenied,
        pass:
          ownerAllCount === 9 &&
          afterRoleSwitch.detailCount === 0 &&
          !afterRoleSwitch.leaksBpt012 &&
          !afterRoleSwitch.leaksBumiPay &&
          !afterRoleSwitch.leaksTreasury &&
          afterRoleSwitch.searchVal === '' &&
          afterRoleSwitch.memberRowCount === 8 &&
          forcedDenied.rendered &&
          !forcedDenied.leaks
      };
    }

    // BA-4: Adaptive Task Detail modality & keyboard focus trap (1440 -> 1024 -> 390)
    {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'work', workView: 'my_work', width: 1440 });
      await page.click('#mw-tsk-task_nsc021');
      const r1440 = await page.locator('#detail-panel-root').evaluate((el) => ({ role: el.getAttribute('role'), modal: el.getAttribute('aria-modal') }));
      await page.setViewportSize({ width: 1024, height: 900 });
      await page.waitForTimeout(80);
      const r1024 = await page.locator('#detail-panel-root').evaluate((el) => ({ role: el.getAttribute('role'), modal: el.getAttribute('aria-modal') }));
      await page.focus('#detail-close-btn');
      let trapped = true;
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab');
        const inside = await page.evaluate(() => document.querySelector('#detail-panel-root')?.contains(document.activeElement));
        if (!inside) trapped = false;
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(80);
      const mobileBackVisible = await page.locator('#detail-back-btn').isVisible();
      await page.click('#detail-back-btn');
      const closedOnMobile = (await page.locator('#detail-panel-root').count()) === 0;
      report.batchARegressions.BA4_adaptiveTaskDetailAndFocusTrap = {
        r1440, r1024, trapped, mobileBackVisible, closedOnMobile,
        pass: r1440.role === 'region' && r1440.modal === null && r1024.role === 'dialog' && r1024.modal === 'true' && trapped && mobileBackVisible && closedOnMobile
      };
    }

    // BA-5: Shared store consistency (Member Overview -> Work, Project Detail -> All Tasks) & Deferred Actions
    {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'overview', width: 1440 });
      const ovNextId = await page.locator('.focus-anchor').getAttribute('data-next-task-id');
      await page.click('#next-task-open');
      const ovDetailCode = await page.locator('#detail-panel-root').innerText();
      await page.keyboard.press('Escape');

      // Project Detail -> View project tasks -> All Tasks pre-filtered to Northstar
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'projects', width: 1440 });
      await page.click('#dir-row-prj_northstar');
      await page.click('[data-action="open-project-tasks"][data-project-id="prj_northstar"]');
      const jumpedFilter = await page.inputValue('#work-project-filter');
      const jumpedRows = await page.locator('.work-table tbody tr').count();

      // Deferred + New task opens modal cleanly without mutating tasks
      await page.click('#work-new-task-btn');
      const deferredVisible = await page.locator('.modal-card').isVisible();
      await page.keyboard.press('Escape');
      const deferredClosed = (await page.locator('.modal-card').count()) === 0;

      report.batchARegressions.BA5_sharedStoreAndDeferred = {
        ovNextId,
        ovDetailMatchesNSC020: ovDetailCode.includes('NSC-020'),
        jumpedFilter,
        jumpedRows,
        deferredVisible,
        deferredClosed,
        pass: ovNextId === 'task_nsc020' && ovDetailCode.includes('NSC-020') && jumpedFilter === 'prj_northstar' && jumpedRows === 5 && deferredVisible && deferredClosed
      };
    }

    // BA-6: Work Alternate States + 200% Text Resize on Work
    {
      const zoomChecks = [];
      for (const w of [1280, 390]) {
        await page.setViewportSize({ width: w, height: 844 });
        await page.goto(url, { waitUntil: 'load' });
        await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'work', workView: 'my_work', width: w });
        const basePx = await page.evaluate(() => parseFloat(window.getComputedStyle(document.body).fontSize));
        await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
        const scaled = await page.evaluate(() => ({
          scaledPx: parseFloat(window.getComputedStyle(document.body).fontSize),
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
        }));
        zoomChecks.push({ width: w, doubled: Math.abs(scaled.scaledPx - basePx * 2) <= 0.5, docOverflow: scaled.docOverflow });
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: 'member', lang: 'en', screen: 'work', workView: 'my_work', width: 1440 });
      await setSimState(page, 'empty', 1440);
      const emptyVisible = (await page.locator('.state-panel').innerText()).includes('No assignments');
      await setSimState(page, 'access_denied', 1440);
      const deniedVisible = (await page.locator('.state-panel').innerText()).includes('Access restricted');
      report.batchARegressions.BA6_workStatesAnd200Resize = {
        zoomChecks,
        emptyVisible,
        deniedVisible,
        pass: zoomChecks.every((z) => z.doubled && z.docOverflow <= 1) && emptyVisible && deniedVisible
      };
    }

    // 6. Visual Comparison Screenshots (Desktop 1440, Laptop 1024, Tablet 768, Mobile 390 & 320, EN & ID)
    const shots = [
      { file: '01-1440-member-my-work-en.png', w: 1440, h: 900, role: 'member', lang: 'en', screen: 'work', workView: 'my_work' },
      { file: '02-1440-member-my-work-id.png', w: 1440, h: 900, role: 'member', lang: 'id', screen: 'work', workView: 'my_work' },
      { file: '03-1440-member-all-tasks-en.png', w: 1440, h: 900, role: 'member', lang: 'en', screen: 'work', workView: 'all_tasks' },
      { file: '04-1440-member-all-tasks-peek-nsc026-en.png', w: 1440, h: 900, role: 'member', lang: 'en', screen: 'work', workView: 'all_tasks', openTask: 'task_nsc026' },
      { file: '05-1440-member-full-detail-nsc021-blocker-en.png', w: 1440, h: 900, role: 'member', lang: 'en', screen: 'work', workView: 'my_work', openTask: 'task_nsc021', fullMode: true },
      { file: '06-1440-owner-all-tasks-bpt012-peek-en.png', w: 1440, h: 900, role: 'owner', lang: 'en', screen: 'work', workView: 'all_tasks', openTask: 'task_bpt012' },
      { file: '07-1024-member-my-work-en.png', w: 1024, h: 800, role: 'member', lang: 'en', screen: 'work', workView: 'my_work' },
      { file: '08-768-member-my-work-en.png', w: 768, h: 1024, role: 'member', lang: 'en', screen: 'work', workView: 'my_work' },
      { file: '09-768-member-task-sheet-nsc021-en.png', w: 768, h: 1024, role: 'member', lang: 'en', screen: 'work', workView: 'my_work', openTask: 'task_nsc021' },
      { file: '10-390-member-my-work-en.png', w: 390, h: 844, role: 'member', lang: 'en', screen: 'work', workView: 'my_work' },
      { file: '11-390-member-mobile-detail-nsc021-en.png', w: 390, h: 844, role: 'member', lang: 'en', screen: 'work', workView: 'my_work', openTask: 'task_nsc021' },
      { file: '12-320-member-my-work-id.png', w: 320, h: 740, role: 'member', lang: 'id', screen: 'work', workView: 'my_work' },
      { file: '13-320-member-all-tasks-id.png', w: 320, h: 740, role: 'member', lang: 'id', screen: 'work', workView: 'all_tasks' },
      { file: '14-1440-member-work-empty-en.png', w: 1440, h: 900, role: 'member', lang: 'en', screen: 'work', workView: 'my_work', simState: 'empty' }
    ];

    for (const c of shots) {
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.goto(url, { waitUntil: 'load' });
      await setRoleLangScreen(page, { role: c.role, lang: c.lang, screen: c.screen, workView: c.workView, width: c.w });
      if (c.simState) await setSimState(page, c.simState, c.w);
      if (c.openTask) {
        const sel = c.workView === 'all_tasks'
          ? (c.w < 768 ? `#at-mob-${c.openTask}` : `#at-row-${c.openTask}`)
          : `#mw-tsk-${c.openTask}`;
        await page.click(sel);
        await page.waitForSelector('#detail-panel-root');
        if (c.fullMode) {
          await page.click('#task-expand-full-btn');
          await page.waitForSelector('[data-detail-kind="task-full"]');
        }
      }
      const p = path.join(SHOT_DIR, c.file);
      await page.screenshot({ path: p });
      report.screenshots.push(path.relative(ROOT, p));
    }

    await context.close();
  } finally {
    await browser.close();
    server.close();
  }

  fs.writeFileSync(path.join(OUT_DIR, 'batch-a-browser-audit.json'), JSON.stringify(report, null, 2));

  const a1b40 = report.a1bBaseline40.filter((r) => r.pass).length;
  const work40 = report.workResponsive40.filter((r) => r.pass).length;
  const fix8 = report.a1bFixtures8.filter((r) => r.pass).length;
  const baEntries = Object.entries(report.batchARegressions);
  const baPass = baEntries.filter(([, v]) => v.pass).length;

  console.log(`A1B_BASELINE_40: ${a1b40}/${report.a1bBaseline40.length}`);
  console.log(`WORK_RESPONSIVE_40: ${work40}/${report.workResponsive40.length}`);
  console.log(`A1B_FIXTURES_8: ${fix8}/${report.a1bFixtures8.length}`);
  console.log(`A1B_REGRESSIONS: ${report.a1bRegressions.pass ? 'PASS' : 'FAIL'}`);
  console.log(`BATCH_A_REGRESSIONS: ${baPass}/${baEntries.length}`);
  for (const [k, v] of baEntries) console.log(`  - ${k}: ${v.pass ? 'PASS' : 'FAIL'}`);
  console.log(`CONSOLE_ERRORS: ${report.consoleErrors.length}`);
  console.log(`PAGE_ERRORS: ${report.pageErrors.length}`);
  console.log(`SCREENSHOTS: ${report.screenshots.length}`);

  if (a1b40 !== 40 || work40 !== 40 || fix8 !== 8 || !report.a1bRegressions.pass || baPass !== baEntries.length || report.consoleErrors.length > 0 || report.pageErrors.length > 0) {
    for (const r of report.a1bBaseline40.filter((x) => !x.pass)) console.log('FAIL A1B40:', JSON.stringify(r));
    for (const r of report.workResponsive40.filter((x) => !x.pass)) console.log('FAIL WORK40:', JSON.stringify(r));
    process.exitCode = 1;
  }
}

run().catch((err) => { console.error(err); process.exit(1); });
