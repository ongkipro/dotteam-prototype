# Changelog

All notable prototype checkpoints in `ongkipro/dotteam-prototype` are documented here.

## [Task & Work Studio — Batch A] - 2026-12-15 (`feature/task-work-batch-a`)

### Added
- Deterministic zero-dependency modular assembly pipeline (`scripts/assemble-prototype.mjs`, `src/prototype/base-a1b-shell.html`, `src/prototype/work/{work.css,work-i18n-en.js,work-i18n-id.js,work-data.js,work-core.js,work-views.js,work-detail.js}`).
- Unified authoritative `INITIAL_TASKS` store (Option 1: 8 PDF Task & Work Studio V1 records + Owner-only `BPT-012` isolation record; `AS_OF_ISO = 2026-12-15`) with derived `INITIAL_MEMBER_TASKS`.
- **A1 — My Work (`UI-05`):** Overdue, Today, Upcoming, Unscheduled groups, orthogonal `Blocked` flag (`BL-021`), shared `getNextEligibleTask()` focal panel (`NSC-020`), and scoped empty states.
- **A2 — All Tasks:** Authorized scoped list (`8` Member / `9` Owner), search, Project/Status/Priority/Assignee/Blocked-only filters, 4 sort modes, and responsive desktop table / mobile cards.
- **A3 — Contextual Task Detail (`UI-06`):** Docked side-peek (`1440px`), overlay sheet (`768–1024px`), mobile full-screen detail (`320–390px`), expandable 2-column Full Detail, read-only dependency/blocker/criteria/evidence/review context, filter/scroll/focus restoration, and live `BPT-012` role-switch sanitization.
- Preserved legacy-fixture regression scenario (`tsk_1..tsk_5`) in `src/logic/dotteam-core.test.ts` alongside 8 new unified Batch A unit tests (`verification/batch-a-work.test.ts`) and 80-viewport Playwright suite (`verification/run-batch-a-audit.mjs`).
- Added Batch A audit reports (`docs/audits/`), 44-page coverage manifest (`TASK-WORK-COVERAGE.json`), test logs (`docs/evidence/tests/batch-a/`), and 14 verified screenshots (`docs/evidence/screenshots/batch-a/`).

### Fixed (During Live Visual QA)
- Anchored All Tasks search icon inside `.work-search-field` (`position: relative`).
- Parameterized project name in milestone advisory note so non-Northstar tasks (e.g., `BPT-012`) display their own project name and verified percentage.
- Flush-left aligned project links inside Task Detail `Properties` and synced sidebar `My Work` badge to `0` on `Empty` fixture.

## [A1b Revision 2.1] - 2026-12-15 (Baseline on `main`)

### Added
- Initialized independent private prototype repository from the verified 69-file A1b Revision 2.1 checkpoint (`dotteam-a1b.html` SHA-256 `4a0aab0a...`).
- Includes `UI-01` Workspace Overview (Owner & Member), `UI-02` Project Directory (List, Card, Contextual Project Detail), capability-gated project creation, read-only milestone verification (`Northstar Commerce` at `50%` / `50/100` approved points), EN/ID hybrid localization (`238` keys each), and `8` simulated alternate states.
- Organized repository governance (`README.md`, `AGENTS.md`, `STATUS.md`, `CHANGELOG.md`) and sanitized Rev 2.1 audit reports, test outputs, and screenshots under `docs/`.
