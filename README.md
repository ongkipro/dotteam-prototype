# DotTeam — Experimental Frontend Prototype

Independent private prototype repository for modular UI/UX development, interaction validation, design system integration, and independent quality review.

- **Protected Canonical Repository:** `https://github.com/ongkipro/dotteam`
- **Design Direction:** Preserves approved `DEC-009` (`#4F46E5` primary indigo, white-first canvas, desktop sidebar, tablet adaptive rail, mobile 5-tab shell, bilingual EN + natural Indonesian-English hybrid localization).
- **Important Boundary:** All data, personas, and role permissions in this repository are **synthetic frontend simulations** — not production authentication, backend authorization, or live services.

---

## Repository Structure

```text
dotteam-prototype/
├── dotteam-a1b.html                # Deterministic assembled standalone prototype
├── scripts/
│   └── assemble-prototype.mjs      # Zero-dependency Node 24 modular assembler
├── src/
│   ├── App.tsx                     # 27-line iframe wrapper loading dotteam-a1b.html?raw
│   ├── main.tsx                    # React mount
│   ├── index.css                   # Base reset
│   ├── logic/
│   │   └── dotteam-core.test.ts    # Core + legacy-fixture unit tests (13 tests)
│   └── prototype/
│       ├── base-a1b-shell.html     # Rev 2.1 shell template with marker seams
│       └── work/                   # Task & Work Studio Batch A modules (data, core, views, detail, i18n, css)
├── verification/                   # Executable regression & Playwright browser audit suites
├── docs/
│   ├── audits/                     # Verification, reconciliation, integration plan & coverage JSON
│   ├── evidence/
│   │   ├── screenshots/            # Real Chromium desktop/tablet/mobile renders (a1b-rev21 & batch-a)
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

## Modular Assembly & Verification

```bash
# Verify deterministic assembly matches source modules byte-for-byte
node scripts/assemble-prototype.mjs --check

# Unit & regression suites (Node 24 native test runner)
node --test --test-reporter=spec src/logic/dotteam-core.test.ts
node --test --test-reporter=spec verification/rev21-regression.test.ts
node --test --test-reporter=spec verification/batch-a-work.test.ts

# Responsive & functional Playwright Chromium suite
node verification/run-batch-a-audit.mjs
```

*Note:* The optional React/Vite wrapper (`npm run build`, `npm run lint`) currently has no dependency lockfile or installed `node_modules/` and is reported honestly as `UNVERIFIED` in `STATUS.md`.

---

## Branch Strategy

- **`main`** — Last accepted stable prototype baseline (A1b Revision 2.1: `UI-01` Workspace Overview & `UI-02` Project Directory).
- **`feature/task-work-batch-a`** — Current Task & Work Studio Batch A integration (`UI-05` My Work, `All Tasks`, `UI-06` Contextual Task Detail) prepared for independent review. Feature branches are never merged automatically into `main`.
