# DotTeam Prototype — Agent Operating Contract

This repository (`ongkipro/dotteam-prototype`) is the **isolated experimental frontend prototype** for DotTeam. It is intentionally separate from the protected canonical repository (`https://github.com/ongkipro/dotteam`).

---

## Continuous Development Workflow

1. **Develop in the prototype repository only:** Continue UI/UX prototyping, modular feature spikes, and interaction validation inside `dotteam-prototype`.
2. **Feature branch per approved batch:** Create a dedicated branch (`feature/<module>-<batch>`, e.g., `feature/task-work-batch-a`) from `main` for every approved module or batch.
3. **Never auto-merge into `main`:** `main` holds the last accepted stable prototype baseline. Merging a feature branch into `main` requires explicit owner approval after independent review.
4. **Never modify the canonical repository without permission:** Do not edit `ongkipro/dotteam`, its `TASKS.md`, `.delivery/` ledger, or canonical specs from prototype tasks. Reference canonical specs in `docs/references/README.md` instead of duplicating them.
5. **Preserve shared design system & domain invariants:**
   - Preserve `DEC-009` (`#4F46E5` primary indigo, white-first canvas, WCAG AA contrast `>= 4.5:1` text / `>= 3:1` control borders, `rem` typography `>= 0.75rem`, `>= 44px` mobile touch targets, no fake OS status bars, single primary CTA per viewport).
   - Preserve canonical task status classes (`backlog`, `ready`, `in_progress`, `in_review`, `done`, `canceled`); keep `blocked` strictly orthogonal to execution status.
   - Task counts and task completion must never automatically verify milestone progress (Northstar remains `50%` unless authorized milestone verification changes).
   - Maintain fail-closed role scoping (`Owner` vs `Member`) with zero metadata leakage across search, counts, filters, details, and role switches.
   - Maintain 100% EN / Indonesian-English hybrid (`id-ID`) dictionary key parity.
   - Never describe frontend role simulations as production authentication or security.
6. **Preserve existing functionality & regression evidence:** Keep existing A1b tests and legacy regression scenarios green. Never remove assertions, weaken checks, or fabricate test evidence.
7. **Update `STATUS.md` and `CHANGELOG.md` after each completed batch:** Record actual executed commands, pass/fail counts, honest `UNVERIFIED` items, and evidence paths.
8. **Record real browser screenshots & test results:** Store sanitized desktop, tablet, and mobile renders under `docs/evidence/screenshots/<batch>/` and raw verification outputs under `docs/evidence/tests/<batch>/`.
9. **Push completed authorized checkpoints for external review:** Push feature branches when authorized so independent reviewers (including ChatGPT Work) can inspect source code, Git diffs, screenshots, and verification evidence.

---

## Security & Hygiene Rules

- **Never commit:** `.env` or secret files, API keys, OAuth tokens, private keys (`*.pem`, `*.key`), `node_modules/`, build output (`dist/`), temporary caches, `.aistudio/`, real customer/financial data, or raw agent conversation transcripts.
- **Git discipline:** No force-push, no `git commit --amend` on pushed history, no `Co-Authored-By` or AI-attribution trailers, and never change repository visibility from `PRIVATE`.
