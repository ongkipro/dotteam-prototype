# DotTeam Prototype — Status

**Last Updated:** 2026-12-16  
**Branch:** `feature/task-work-batch-a` (Pending Independent Review — NOT merged to `main`)  
**Stable Baseline Branch:** `main` (A1b Revision 2.1)  
**Canonical Repository:** `https://github.com/ongkipro/dotteam` (protected, untouched)

---

## Current Feature Branch State (`feature/task-work-batch-a`)

- **Delivered Scope (Batch A Only):**
  - `UI-01` Workspace Overview & `UI-02` Project Directory (preserved from A1b Rev 2.1, connected to unified task store)
  - **A1 — My Work (`UI-05`):** Overdue / Today / Upcoming / Unscheduled groups (`AS_OF_ISO = 2026-12-15`), canonical 6 execution statuses separate from orthogonal `Blocked` flag, shared `getNextEligibleTask()` focal panel (`NSC-020` eligible; blocked/backlog/unassigned/unmet-dep excluded), scoped empty states.
  - **A2 — All Tasks:** Authorized scoped task list (`8` PDF tasks for Member; `9` tasks for Owner including restricted `BPT-012`), live search, Project/Status/Priority/Assignee/Blocked-only filters, 4 sort modes, desktop table + mobile card list.
  - **A3 — Contextual Task Detail (`UI-06`):** Docked side-peek (`1440px`), focus-trapped sheet (`768–1024px`), mobile full-screen detail (`320–390px`), plus expandable 2-column Full Detail mode; read-only blocker (`BL-021`), dependency (`NSC-021 -> NSC-026`), criteria, evidence, and review context; search/filter/scroll/focus restoration and fail-closed `BPT-012` role-switch sanitization.
- **Primary Assembled Artifact:** `dotteam-a1b.html` (SHA-256 `5964b75256c530895de6572c98ce328ebe37d05db5596ffe7c65aa11a7365902`, verified deterministic via `scripts/assemble-prototype.mjs --check`).
- **Localization:** English (`en`) + natural Indonesian-English hybrid (`id-ID`), `366/366` keys.
- **Deferred Scope:** Task creation, inline edits, assignment mutations, Kanban, Table column editor (`Batch B`), dependency editing, blocker resolution, evidence upload, review execution (`Batch C`), Calendar, Saved Views, subtasks, relocation, cancel/archive (`Batch D`), and expansion candidates (`Batch E`).

---

## Executed Verification Matrix (`feature/task-work-batch-a`)

| Check | Command | Result | Evidence | Status |
|---|---|---|---|---|
| Deterministic assembly check | `node scripts/assemble-prototype.mjs --check` | `ASSEMBLY CHECK OK` (`5964b752...`) | `docs/evidence/tests/batch-a/batch-a-assembly.txt` | `VERIFIED` |
| Core + Legacy-fixture unit tests | `node --test --test-reporter=spec src/logic/dotteam-core.test.ts` | `13/13 PASS` (migrated Test 7 + preserved legacy `tsk_1..tsk_5`) | `docs/evidence/tests/batch-a/batch-a-unit-core.txt` | `VERIFIED` |
| Rev 2.1 regression unit tests | `node --test --test-reporter=spec verification/rev21-regression.test.ts` | `4/4 PASS` | `docs/evidence/tests/batch-a/batch-a-unit-rev21.txt` | `VERIFIED` |
| Batch A unified fixture & isolation tests | `node --test --test-reporter=spec verification/batch-a-work.test.ts` | `8/8 PASS` (`BPT-012` isolation, grouping, deps, Northstar `50%`) | `docs/evidence/tests/batch-a/batch-a-unit-work.txt` | `VERIFIED` |
| `ui-audit check` (`320,390,768,1024,1440`) | `heavy-run --lock dotteam-env -- ui-audit check dotteam-a1b.html --surface admin --viewports 320,390,768,1024,1440` | `0 fail · 1 warn · 36 pass` | `docs/evidence/tests/batch-a/batch-a-ui-audit.txt` | `VERIFIED` |
| Playwright Chromium audit (80 viewports + regressions) | `heavy-run --lock dotteam-env -- node verification/run-batch-a-audit.mjs` | `A1B 40/40`, `Work 40/40`, `Fixtures 8/8`, `A1B Reg PASS`, `BA 6/6 PASS`, `0` console/page errors | `docs/evidence/tests/batch-a/batch-a-browser-audit.json` | `VERIFIED` |
| Desktop / Tablet / Mobile screenshots | `run-batch-a-audit.mjs` | `14` verified PNGs (`320`..`1440`, EN & ID) | `docs/evidence/screenshots/batch-a/` | `VERIFIED` |
| React/Vite wrapper build (`npm run build`) | Not executed (no lockfile / `node_modules`) | Not run per dependency policy | `docs/audits/DOTTEAM-BATCH-A-DELIVERY-REPORT.md` | `UNVERIFIED` |
| TypeScript check (`npm run lint`) | Not executed (missing `vite/client` types) | Not run per dependency policy | `docs/evidence/tests/a1b-rev21/tsc-noemit.txt` | `UNVERIFIED` |
| Physical device & screen-reader AT testing | Manual hardware | Not run | — | `UNVERIFIED` |
