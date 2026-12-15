# DotTeam Prototype — Status

**Last Updated:** 2026-12-16  
**Branch:** `main` (Stable Accepted Baseline — A1b Revision 2.1)  
**Canonical Repository:** `https://github.com/ongkipro/dotteam` (protected, untouched)

---

## Current Baseline State (`main`)

- **Included Modules:**
  - `UI-01` Workspace Overview (Owner & Member views)
  - `UI-02` Project Directory (List & Card views, contextual Project Detail panel, capability-gated Owner project creation, read-only milestone verification)
- **Primary Artifact:** `dotteam-a1b.html` (SHA-256 `4a0aab0a96c1d180f4d519fa68dc3ff343cfbf66e514f1ac17b666e7049506ac`)
- **Localization:** English (`en`) + natural Indonesian-English hybrid (`id-ID`), `238/238` keys.
- **Role Scope Simulation:** Owner (`Nadia Kusuma`, 6 projects) & Member (`Raka Pratama`, 4 projects; `BumiPay Treasury Ops` restricted to Owner).

---

## Verification Matrix (`main` — A1b Revision 2.1)

| Check | Result | Evidence | Status |
|---|---|---|---|
| Original core unit tests (`src/logic/dotteam-core.test.ts`) | `12/12 PASS` | `docs/evidence/tests/a1b-rev21/rev21-unit-original.txt` | `VERIFIED` |
| Rev 2.1 regression unit tests (`verification/rev21-regression.test.ts`) | `4/4 PASS` | `docs/evidence/tests/a1b-rev21/rev21-unit-new.txt` | `VERIFIED` |
| `ui-audit check` (`320,390,768,1024,1440`, `--surface admin`) | `0 fail · 1 warn · 36 pass` | `docs/evidence/tests/a1b-rev21/rev21-ui-audit.txt` | `VERIFIED` |
| Playwright Chromium audit (`40` baseline, `8` fixtures, `8` regressions, 200% resize) | All PASS, `0` console/page errors | `docs/evidence/tests/a1b-rev21/rev21-browser-audit.json` | `VERIFIED` |
| Desktop / Tablet / Mobile screenshots | `10` verified PNGs | `docs/evidence/screenshots/a1b-rev21/` | `VERIFIED` |
| React/Vite wrapper build (`npm run build`) | Not executed (no lockfile / `node_modules`) | `docs/audits/DOTTEAM-A1B-AGY-HANDOFF.md` | `UNVERIFIED` |
| TypeScript check (`npm run lint`) | Fails missing `vite/client` types (`node_modules` absent) | `docs/evidence/tests/a1b-rev21/tsc-noemit.txt` | `UNVERIFIED` |

---

## Active Feature Branches

- `feature/task-work-batch-a` — Task & Work Studio Batch A (`UI-05` My Work, `All Tasks`, `UI-06` Contextual Task Detail) awaiting independent review before any merge decision.
