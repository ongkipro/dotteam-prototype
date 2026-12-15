# DotTeam — Experimental Frontend Prototype

Independent private prototype repository for modular UI/UX development, interaction validation, design system integration, and independent quality review.

- **Protected Canonical Repository:** `https://github.com/ongkipro/dotteam`
- **Design Direction:** Preserves approved `DEC-009` (`#4F46E5` primary indigo, white-first canvas, desktop sidebar, tablet adaptive rail, mobile 5-tab shell, bilingual EN + natural Indonesian-English hybrid localization).
- **Important Boundary:** All data, personas, and role permissions in this repository are **synthetic frontend simulations** — not production authentication, backend authorization, or live services.

---

## Repository Structure

```text
dotteam-prototype/
├── dotteam-a1b.html                # Runnable standalone interactive prototype (single artifact)
├── index.html                      # Thin React/Vite iframe wrapper entry
├── src/
│   ├── App.tsx                     # 27-line iframe wrapper loading dotteam-a1b.html?raw
│   ├── main.tsx                    # React mount
│   ├── index.css                   # Base reset
│   └── logic/
│       └── dotteam-core.test.ts    # Core domain unit tests (Node native test runner)
├── verification/                   # Executable regression test suites
├── docs/
│   ├── audits/                     # Verification, reconciliation & handoff reports
│   ├── evidence/
│   │   ├── screenshots/            # Real Chromium desktop/tablet/mobile renders
│   │   └── tests/                  # Executed command outputs & audit logs
│   └── references/                 # Visual reference briefs & canonical spec links
├── AGENTS.md                       # Continuous prototype development & review workflow
├── STATUS.md                       # Current branch/batch status & verification matrix
└── CHANGELOG.md                    # Chronological prototype history
```

---

## Local Preview (Zero Dependencies Required)

```bash
python3 -m http.server 8080 -d .
# Open http://localhost:8080/dotteam-a1b.html
```

Or open `dotteam-a1b.html` directly in Chromium / Chrome / Firefox.

---

## Running Verification

```bash
# Core domain unit tests (Node 24 native test runner)
node --test --test-reporter=spec src/logic/dotteam-core.test.ts
node --test --test-reporter=spec verification/rev21-regression.test.ts
```

*Note:* The optional React/Vite wrapper (`npm run build`, `npm run lint`) currently has no dependency lockfile or installed `node_modules/` and is reported honestly as `UNVERIFIED` in `STATUS.md`.

---

## Branch Strategy

- **`main`** — Last accepted stable prototype baseline (A1b Revision 2.1: `UI-01` Workspace Overview & `UI-02` Project Directory).
- **`feature/*`** — One isolated feature branch per approved module or incremental batch (for example, `feature/task-work-batch-a`). Feature branches are never merged automatically into `main` without explicit owner approval after independent review.
