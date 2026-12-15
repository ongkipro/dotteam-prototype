# Changelog

All notable prototype checkpoints in `ongkipro/dotteam-prototype` are documented here.

## [A1b Revision 2.1] - 2026-12-15 (Baseline on `main`)

### Added
- Initialized independent private prototype repository from the verified 69-file A1b Revision 2.1 checkpoint (`dotteam-a1b.html` SHA-256 `4a0aab0a...`).
- Includes `UI-01` Workspace Overview (Owner & Member), `UI-02` Project Directory (List, Card, Contextual Project Detail), capability-gated project creation, read-only milestone verification (`Northstar Commerce` at `50%` / `50/100` approved points), EN/ID hybrid localization (`238` keys each), and `8` simulated alternate states.
- Organized repository governance (`README.md`, `AGENTS.md`, `STATUS.md`, `CHANGELOG.md`) and sanitized Rev 2.1 audit reports, test outputs, and screenshots under `docs/`.

### Verified
- `12/12` original core unit tests + `4/4` Rev 2.1 regression unit tests PASS.
- `ui-audit check` across `320, 390, 768, 1024, 1440` (`0 fail · 1 warn · 36 pass`).
- Playwright Chromium verification (`40/40` baseline, `8/8` fixtures, `8/8` regressions, `200%` text resize, `0` console/page errors).
