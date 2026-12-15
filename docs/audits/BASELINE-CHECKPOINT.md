# DotTeam — Baseline Checkpoint (A1b Revision 2.1)

**Date:** 2026-12-15  
**Workspace:** `/home/fantastico/Projects/dotteam-design-prototype`  
**Canonical Repository (read-only):** `/home/fantastico/Projects/dotteam`  
**Phase:** Modular Expansion Preparation — Phase 1 (Recoverable Baseline)  
**Baseline Status:** `VERIFIED` (matches Continuation Audit & A1b Revision 2.1 evidence)

---

## 1. Audit Continuity Confirmation

Current workspace files match the verified A1b Revision 2.1 state audited in `DOTTEAM-A1B-AGY-HANDOFF.md` and the subsequent read-only Continuation Audit:

- Active standalone prototype `dotteam-a1b.html` (6,647 lines, 265,836 bytes, mtime `2026-12-15 16:48`) matches SHA-256 `4a0aab0a96c1d180f4d519fa68dc3ff343cfbf66e514f1ac17b666e7049506ac`.
- Running `sha256sum -c /home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/SHA256SUMS.txt --quiet` against `/home/fantastico/Projects/dotteam-design-prototype` returned exit `0` (**69/69 tracked files match**).
- Original unmodified Google AI Studio Rev 2 exports remain intact under `backup/rev2-original/`.
- No source code, dependencies, dotfiles, or canonical repository files were modified during preparation.

---

## 2. Application Structure, Entry Point & Stack

### Workspace Layout (Pre-Expansion)

```text
/home/fantastico/Projects/dotteam-design-prototype/
├── dotteam-a1b.html                  # Primary standalone prototype (6,647 lines, inline CSS + ES2022 IIFE)
├── index.html                        # Vite shell entry (loads src/main.tsx)
├── package.json                      # React/Vite/Tailwind template manifest (no lockfile, no node_modules)
├── tsconfig.json                     # TypeScript config
├── vite.config.ts                    # Vite config (copies dotteam-a1b.html into dist/)
├── metadata.json                     # AI Studio metadata
├── .env.example                      # Template only (no .env or secrets present)
├── src/
│   ├── main.tsx                      # React root mount
│   ├── App.tsx                       # 27-line thin iframe wrapper embedding dotteam-a1b.html?raw
│   ├── index.css                     # Minimal reset
│   └── logic/
│       └── dotteam-core.test.ts      # 12 original unit tests (Node native test runner + vm sandbox)
├── backup/rev2-original/             # Frozen unmodified Google AI Studio Rev 2 files
│   ├── dotteam-a1b.html
│   └── dotteam-core.test.ts
├── verification/                     # Executed Rev 2 & Rev 2.1 test scripts, logs, JSON reports, PNG screenshots
│   ├── rev21-regression.test.ts      # 4 Rev 2.1 regression unit tests
│   ├── run-rev21-audit.mjs           # Playwright Chromium verification suite
│   ├── rev21-browser-audit.json      # 40 baseline + 8 fixtures + 8 regressions + 200% resize results
│   ├── rev21-ui-audit.{txt,json}     # ui-audit check evidence
│   └── screenshots-rev21/            # 10 verified desktop/tablet/mobile PNG screenshots
├── references/task-work-v1/          # Newly imported Task & Work Studio V1 reference assets (Phase 2)
│   ├── DotTeam-Task-Work-Studio-V1.pdf
│   ├── pages.txt
│   └── pages/page-01.png .. page-44.png
├── DOTTEAM-A1B-ANALYSIS.md           # Previous Google AI Studio analysis
├── DOTTEAM-A1B-REVISION-2-REPORT.md  # Previous Google AI Studio Rev 2 report
└── DOTTEAM-A1B-AGY-HANDOFF.md        # Antigravity Phase 1 verification + Rev 2.1 handoff report
```

### Entry Points & Runtime Architecture

- **Primary executable artifact:** `dotteam-a1b.html` — self-contained single-file HTML/CSS/JS prototype (`2,754` lines inline `<style>` with `37` CSS custom properties, `rem`-scaled typography `>= 0.75rem`, `7` responsive `@media` queries; `3,880` lines inline ES2022 IIFE exposing pure `window.DotTeamCore` with `23` exports and `__DOTTEAM_TEST_MODE__` hook).
- **Secondary wrapper:** `index.html` → `src/main.tsx` → `src/App.tsx` (imports `../dotteam-a1b.html?raw` into a sandboxed `<iframe srcDoc={...}>`). Both entry points share one single implementation (`dotteam-a1b.html`).

### Declared Stack & Dependency Versions (`package.json`)

| Category | Packages & Declared Ranges | Installed Status |
|---|---|---|
| Runtime (active wrapper) | `react@^19.0.1`, `react-dom@^19.0.1` | Not installed (`node_modules/` absent) |
| Build & tooling | `vite@^8.3.0`, `@vitejs/plugin-react@^6.1.1`, `@tailwindcss/vite@^4.3.3`, `tailwindcss@^4.3.3`, `autoprefixer@^10.4.21`, `esbuild@^0.25.0`, `tsx@^4.21.0`, `typescript@^7.0.2` | Not installed (`node_modules/` absent) |
| Unused template deps | `@google/genai@^2.4.0`, `lucide-react@^0.546.0`, `express@^4.21.2`, `dotenv@^17.2.3`, `motion@^12.23.24` | Not installed; not referenced by `dotteam-a1b.html` or `src/App.tsx` |
| Lockfile | None (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock` absent) | Missing — blocked reproducible npm install |
| Local host tooling (verified) | `node v24.22.3`, `pnpm 12.21.0`, `python3`, `ui-audit`, `heavy-run`, Playwright (`/home/fantastico/.nvm/versions/node/v24.16.0/lib/node_modules/playwright`), `/usr/bin/google-chrome` | Available and verified |

### Git Status

- **Prototype workspace (`/home/fantastico/Projects/dotteam-design-prototype`):** Not a Git repository (`No .git directory`). Recovery relies on the external versioned checkpoint below.
- **Canonical repository (`/home/fantastico/Projects/dotteam` — read-only):**
  - `main`: commit `4aa794a` (clean working tree)
  - Worktree `/home/fantastico/Projects/.worktrees/dotteam/design-preflight`: commit `8465af5` (clean working tree)
  - Canonical `TASK-010` and `TASK-011` remain `PLANNED` — untouched.

---

## 3. External Recoverable Checkpoint & Checksums

### Checkpoint Location (Outside Active Workspace)

`/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/`

| Artifact | Size | Contents / Scope | SHA-256 |
|---|---|---|---|
| `dotteam-design-prototype-a1b-rev21.tar.gz` | 5,873,200 bytes (5.6 MB) | Compressed archive of 69 pre-expansion workspace files (`snapshot/`) | `07a52fc88b08ad2ac2d53672650fbc72a2427de1dbba85b979c9634f9b81bd30` |
| `SHA256SUMS.txt` | 7,539 bytes (69 entries) | Complete file-level SHA-256 manifest | `0364726f26cdade6d978f1cba8b18e94f9a391f4e845a4856af146ce2eb64498` |
| `snapshot/` | 69 files | Uncompressed rsync mirror (excludes `.env`, `.env.local`, `node_modules`, `.aistudio`) | Verified `69/69 OK` via `sha256sum -c ../SHA256SUMS.txt` |

**Secret / Credential Hygiene Verification:** Confirmed zero `.env` or credential files exist in the workspace (only `.env.example` placeholder) and none are included in the checkpoint archive or snapshot.

### Key Source File Checksums (Baseline Rev 2.1)

| File | SHA-256 |
|---|---|
| `dotteam-a1b.html` | `4a0aab0a96c1d180f4d519fa68dc3ff343cfbf66e514f1ac17b666e7049506ac` |
| `backup/rev2-original/dotteam-a1b.html` | `23b732bc4ffc43fe0dac9e439f79379e57f1c73cd584574a453b00d564648919` |
| `src/App.tsx` | `a1f6470b42590086b04a90086ffce2b45681a0f39bc0cf0c13d400d08c23da4e` |
| `src/main.tsx` | `30d02ee59cb6576973dea4368093b2dcae692a40668f288fdbc66a114873fcd3` |
| `src/index.css` | `8531352a54a8f75d286c8f0efd37fa5675ddb6b716011415f58510e79decf828` |
| `src/logic/dotteam-core.test.ts` | `6eecc33b4dd5a04ddd19b0f84d12e100a5cbfde2532bfd3b9e1f158d1ca87305` |
| `verification/rev21-regression.test.ts` | `b11d0d38330b7c47cc1368d553beae2d063e3a54b33b84f4991f7aacbfd44d6f` |
| `index.html` | `3239d590c8b01957dd4d608e04e6de65369be7379b62a2ee99cff461fb5c30d6` |
| `package.json` | `1dde28eccd794865b44b8aa7918594f5eff1371e33238c9a3f94c713a1e4fe6e` |
| `vite.config.ts` | `8efca48243af1ac0d256b2fa088eab8e8e0319e7ace99747abc2abc97ae2b448` |
| `tsconfig.json` | `cbc914147cc208c35cb5f6d405f0f0bc3c1c76ae76bf45bbc4f588b924492d2a` |
| `DOTTEAM-A1B-AGY-HANDOFF.md` | `96c31881af4f6275fe04d7273c33929e39f585fce9ddc58a3853da6fed6b8f41` |
| `DOTTEAM-A1B-REVISION-2-REPORT.md` | `1c6f732b482a1e56a5996c68e57308ac50bb6d9e83e5b9926c20fde4caaf3ccb` |

---

## 4. Verified Reference Pack Assets (`references/task-work-v1/`)

- **Source Archive:** `/home/fantastico/Downloads/DotTeam-Task-Work-AGY-Pilot-Pack.zip` (8.3 MB, SHA-256 `81f6f3a459cf4a34bf0a6f26ccdf77d54321d58b8d8710e6966b25e5e26ec0e7`)
- **Manifest Verification:** Extracted to temporary directory and verified `sha256sum -c checksums.sha256` → **49/49 entries `OK` (exit `0`)**; temporary directory subsequently removed.
- **Superseded Files Excluded:** `AGY-PILOT-PROMPT.md`, `START-HERE.md`, and `contracts/` were NOT imported into the workspace and were NOT executed.

| Imported Asset | Size / Count | SHA-256 / Verification |
|---|---|---|
| `references/task-work-v1/DotTeam-Task-Work-Studio-V1.pdf` | 390,366 bytes (44 pages) | `b549b0bf14a5b2d4e56bd7c1efb013f590168c2c3aa9f3b1f2172af71ee3a3dc` |
| `references/task-work-v1/pages.txt` | 61,279 bytes (2,906 lines) | `c7a4fa9353906c0c5383c6dc14f0c05ad2b25715bb0dff3c76fab733331c3bd0` |
| `references/task-work-v1/pages/page-01.png` .. `page-44.png` | 44 PNG files (each `1920 x 1200`, 8-bit RGB) | All 44 verified against pack `checksums.sha256` and visually inspected |

---

## 5. Existing Baseline Test Evidence

| Check | Command | Result | Exit | Evidence Path | Status |
|---|---|---|---|---|---|
| Original core unit tests | `node --test --test-reporter=spec src/logic/dotteam-core.test.ts` | 12/12 PASS | `0` | `verification/rev21-unit-original.txt` | `VERIFIED` |
| Rev 2.1 regression unit tests | `node --test --test-reporter=spec verification/rev21-regression.test.ts` | 4/4 PASS | `0` | `verification/rev21-unit-new.txt` | `VERIFIED` |
| DotTeam `ui-audit` check | `heavy-run --lock dotteam-env -- ui-audit check /home/fantastico/Projects/dotteam-design-prototype/dotteam-a1b.html --surface admin --viewports 320,390,768,1024,1440` | `0 fail · 1 warn · 36 pass` | `0` | `verification/rev21-ui-audit.{txt,json}` | `VERIFIED` |
| Playwright browser audit | `heavy-run --lock dotteam-env -- node verification/run-rev21-audit.mjs` | 40/40 baseline, 8/8 fixtures, 8/8 regressions, 200% text resize PASS, 0 console/page errors | `0` | `verification/rev21-browser-audit.json`, `verification/screenshots-rev21/` | `VERIFIED` |
| Vite wrapper build (`npm run build`) | `npm run build` | `vite: not found` (no lockfile / no `node_modules`) | `127` | `DOTTEAM-A1B-AGY-HANDOFF.md` | `UNVERIFIED` |
| TypeScript lint (`npm run lint`) | `npx tsc --noEmit` | `TS2688: Cannot find type definition file for 'vite/client'` | `2` | `verification/tsc-noemit.txt` | `UNVERIFIED` |

---

## 6. Exact Recovery Procedure

### Option A — Verify Integrity Before Restoring

```bash
CHECKPOINT="/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15"
sha256sum "$CHECKPOINT/dotteam-design-prototype-a1b-rev21.tar.gz"
# Expected: 07a52fc88b08ad2ac2d53672650fbc72a2427de1dbba85b979c9634f9b81bd30
(cd "$CHECKPOINT/snapshot" && sha256sum -c ../SHA256SUMS.txt --quiet && echo "CHECKPOINT OK")
```

### Option B — Non-Destructive Restore to a Clean Staging Directory (Recommended First)

```bash
RESTORE_DIR="/home/fantastico/Projects/dotteam-design-prototype-restored"
mkdir -p "$RESTORE_DIR"
tar -xzf "/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/dotteam-design-prototype-a1b-rev21.tar.gz" -C "$RESTORE_DIR"
(cd "$RESTORE_DIR" && sha256sum -c "/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/SHA256SUMS.txt" --quiet)
```

### Option C — Restore Single Standalone Prototype File In-Place (After Explicit Approval)

```bash
cp "/home/fantastico/Projects/.checkpoints/dotteam-design-prototype-a1b-rev21-2026-12-15/snapshot/dotteam-a1b.html" \
   "/home/fantastico/Projects/dotteam-design-prototype/dotteam-a1b.html"
sha256sum "/home/fantastico/Projects/dotteam-design-prototype/dotteam-a1b.html"
# Expected: 4a0aab0a96c1d180f4d519fa68dc3ff343cfbf66e514f1ac17b666e7049506ac
node --test --test-reporter=spec /home/fantastico/Projects/dotteam-design-prototype/src/logic/dotteam-core.test.ts
```

---

## 7. Unresolved Baseline Findings (Carried Forward)

1. **`npm run build` / `npm run lint` (`UNVERIFIED`):** No lockfile and no `node_modules/` exist for the thin React/Vite wrapper; live verification runs directly on `dotteam-a1b.html` via Node 24, `ui-audit`, and Playwright.
2. **Unused template dependencies in `package.json`:** `@google/genai`, `lucide-react`, `express`, `dotenv`, `motion` are declared but unused; do not install or clean up without owner approval.
3. **Single `ui-audit` heuristic warning:** `> 3 button-like controls in first viewport` (`warn`, non-blocking, expected for admin toolbar density).
4. **Canonical repo governance boundary:** `~/Projects/dotteam` `TASK-010` and `TASK-011` (`UI-01` + `UI-02` only) are still `PLANNED`. Because expanding `dotteam-a1b.html` adds `UI-05`/`UI-06` (Batch A2), this external Rev 2.1 checkpoint MUST remain preserved as the clean A1b candidate for future canonical `TASK-011`.
5. **Architectural technical debt in `dotteam-a1b.html`:** Monolithic single file (`6,647` lines), `12` binary `state.screen` branches, `16` direct `state.role === 'owner'` checks, `#detail-panel-root` tied to `state.selectedProjectId`, full `root.innerHTML` re-render, and `99` inline `style=""` attributes — addressed incrementally in `TASK-WORK-INTEGRATION-PLAN.md`.
