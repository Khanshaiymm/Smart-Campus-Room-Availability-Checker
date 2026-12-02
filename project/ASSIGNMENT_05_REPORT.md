# Assignment #05 Report — Smart Campus Room Availability Checker

All numbers below are observed command results from the working sessions on
2026-11-21. Nothing is estimated or extrapolated.

## Task #01 — Baseline and context

Repository map (as observed on disk):

- Entry point: `src/main.tsx` -> `src/App.tsx` (state, selection, layout).
- Components: `AvailabilityForm`, `FilterPanel`, `RoomList`, `Timeline`,
  `BookingsPanel`, `ExplainPanel`.
- Domain (pure): `availability.ts`, `rooms.ts`, `time.ts`, `explanation.ts`.
- Data: `src/data/mockRooms.ts` (five fictional rooms).
- Tests: `tests/App.test.tsx`, `availability.test.ts`, `roomFilters.test.ts`,
  `explanation.test.ts`, `rulesParity.test.ts`, plus `tests/fixtures/canBookCases.json`.
- Python regression copy: `booking.py`, `test_booking.py`.
- Scripts (package.json): `dev`, `build` (tsc -b && vite build), `preview`, `test` (jest).
- Dependencies: react, react-dom (runtime); jest, ts-jest, testing-library,
  vite, typescript among dev dependencies, all with caret ranges and a lockfile.

Acceptance criteria used for Assignment #05 work:

- AC-A: booking rules behave identically in TypeScript and Python for the same
  concrete cases (no drift).
- AC-B: the production build passes with type checking.
- AC-C: no generated artifacts are tracked in the repository.
- AC-D: the agent instructions state safe commands, forbidden actions, and a
  review gate.

Baseline execution evidence (before Assignment #05 changes):

| Command | Purpose | Observed Result |
|---|---|---|
| `npm test` | Jest suite | 26/26 passed, 3 suites (Assignment #04 state, per REPORT.md) |
| `python3 -m unittest test_booking -v` | Python suite | 39/39 passed (Assignment #04 state, per REPORT.md) |
| `npm run build` | build + typecheck | passed (Assignment #04 state, per REPORT.md) |

Note: the 26/26 and 39/39 baselines are taken from the existing REPORT.md
(Assignment #04), not re-run at the start of this assignment.

## Task #02 — Agent instructions

`AGENTS.md` existed with project constraints, architecture, engineering rules,
and verification commands. Gaps found during the audit: no setup section, no
explicit forbidden actions (secrets, deployments, destructive commands,
dependency changes), no review gate. Updated in this assignment; see AGENTS.md.

## Task #03 — Focused pattern decision

Problem: note validation rules were duplicated between `validateNote` and
`checkNote` in `src/domain/explanation.ts`, so the length and whitespace rules
existed in two places and could drift apart.

Patterns considered and rejected: Strategy (swap explanation generators) and
Adapter (wrap divergent interfaces) — both unnecessary for a single
explanation format and a single internal caller in this codebase.

Refactoring applied: `checkNote` became the single source of truth for note
rules, and `validateNote` was derived from it — it now returns the trimmed
note when `checkNote` passes and `null` when it fails, instead of re-testing
the rules itself.

Proof criteria still hold: final runs after all changes — Jest 53/53
(5 suites, exit 0), Python 40/40 (exit 0), `npm run build` exit 0.

## Tasks #04 and #05 — Risk review and register

Candidate findings (categories: correctness, maintainability, security,
dependency, agent operations):

| ID | Category | Finding | Classification | Evidence |
|---|---|---|---|---|
| R1 | Correctness / maintainability | TS and Python rule copies can drift | confirmed (before mitigation); enforced-parity after | Two implementations existed with no shared tests; REPORT.md stated the duplication openly |
| R2 | Maintainability | Mock data is code; changing bookings means editing source | confirmed | `src/data/mockRooms.ts` |
| R3 | Agent operations | Generated artifacts (dist/, __pycache__/, tsbuildinfo, compiled vite config) present in the tree; .gitignore covered only node_modules and .env | confirmed | Observed file listings; .gitignore contents |
| R4 | Dependency | All dependencies use caret ranges; reproducibility depends on the lockfile | plausible / unverified (no npm audit run) | package.json contents |
| R5 | Security | No secrets, credentials, or network calls found in source | confirmed (clean) | File review; .env is git-ignored and absent |
| R6 | Correctness | UI layout never verified in a browser; AC6 checked only by source-marker tests | confirmed (gap) | REPORT.md section 2 and Python test_ac6 source-marker test |
| R7 | Agent operations | Directory is not a git repository, so no version-control rollback exists | confirmed | Environment state |

Risk register (top 2 confirmed, scored Likelihood x Impact):

- R1: cause = two rule copies with no shared tests; consequence = silent
  behavioral drift; affected = availability.ts, booking.py; likelihood 2,
  impact 2, score 4. Mitigation: shared 13-case fixture run by both suites
  (Task #07). Residual risk: 2 (2x1) — parity of outcomes enforced, TS reason
  strings still have no Python counterpart.
- R3: cause = missing ignore rules; consequence = generated files tracked;
  affected = repository root, dist/, __pycache__/; likelihood 2, impact 2,
  score 4. Mitigation: extended .gitignore plus artifact deletion (Task #07).
  Residual risk: 1 (1x1) — artifacts legitimately regenerate on each build.

Full register fields (owner, verification plan, residual risk) are as stated
here; owner for all items: the student.

## Task #06 — Agent-readiness audit

Level assigned: 2 (Documented).

Basis: accurate-enough README, lockfile present, two green suites, typechecked
build, no secrets, honest limitations documented. Not level 3 because of the
gaps listed below.

Gaps (all confirmed by direct observation): no linter; no standalone
typecheck script (typecheck only runs inside build); no CI; no browser or
visual verification; README structure listing omitted explanation.ts and
ExplainPanel; generated artifacts were not ignored; no formal review-gate
wording in AGENTS.md.

## Task #07 — Mitigation and verification

Mitigation A (R1): new `tests/fixtures/canBookCases.json` (13 shared cases)
plus `tests/rulesParity.test.ts` (Jest) and a new
`TestCanBookParityFixture` in `test_booking.py` (Python). Both suites load
the same JSON.

Mitigation B (R3): .gitignore extended with dist/, __pycache__/,
*.tsbuildinfo, vite.config.js, vite.config.d.ts; generated files deleted
from the working tree.

Execution evidence (exact commands, observed):

| Command | Run | Observed Result | Exit Code |
|---|---|---|---|
| `npm test` | 1st | FAIL — 1 failed, 52 passed, 53 total: accepts_end_at_1440 was an 840-minute window, correctly rejected by the 120-minute cap (fixture bug, not rule bug) | 1 |
| `npm test` | final | PASS — 5 suites, 53/53 tests (40 prior + 13 parity cases) | 0 |
| `npm run build` | 1st | FAIL — tsc errors: Cannot find module fs/path, Cannot find name __dirname (Node types unavailable; build typechecks tests/) | 2 |
| `npm run build` | final | PASS — 42 modules, built in 767ms, after rewriting the test to a direct JSON import | 0 |
| `python3 -m unittest test_booking -v` | final | PASS — 40/40 tests (39 prior + 1 parity fixture test) | 0 |

Tests not executed: no lint (none exists), no standalone typecheck, no browser
or visual check, no npm audit.

Updated risk scores: R1 4 -> 2; R3 4 -> 1. Remaining trade-offs: parity is
outcome-level only; fixture must be updated whenever rules change
(deliberate friction); artifacts regenerate on every build (now ignored).

## Task #08 — Background agent safeguards

- Isolation: requires git init first (directory is not currently a repo);
  then a dedicated branch or worktree from a committed baseline.
- Allowed files: src/**, tests/**, booking.py, test_booking.py, README.md,
  REPORT.md, .gitignore; package.json scripts only.
- Allowed commands: npm test, npm run build, python3 -m unittest test_booking -v.
- Time limits: 30 minutes per agent work session; 2 minutes per command
  (observed commands finish in seconds; longer means a hang).
- Forbidden actions: as listed in AGENTS.md (secrets, deployments,
  destructive commands, unreviewed dependency changes) plus npm run dev.
- Required artifacts: change summary, full diff vs. baseline, raw test logs
  with pass/fail totals, build result with exit code, risk-register notes.
- Review gate: human approval required before merge, deploy, or baseline
  changes; proposal -> approval -> apply -> verify sequence used in Task #07.
- Failure/rollback: stop on any red command, report raw failure, one focused
  retry after diagnosis; rollback via git checkout of the baseline commit
  (available after git init).

## Task #09 — Release decision

Decision: CONDITIONAL GO.

Justification: all three verification commands green in final runs (Jest 53/53,
Python 40/40, build exit 0); R1 and R3 mitigated with measured residual risk;
no secrets or network exposure. Full GO is blocked because: no browser or
visual verification has ever been done; no CI exists; no linter or standalone
typecheck; the directory is not a git repository, so there is no rollback
path; README drift remains.

Conditions to convert to GO: one-time browser verification of the built
dist/ output; git init with the verified state committed as baseline; add
lint, standalone typecheck, and a minimal CI workflow; fix the README
structure listing.

Scope: internal / demo / preview use only.

## Task #10 — AI reflection (273 words, verified by word count)

This submission covers Assignment #05 on the Smart Campus room availability
checker, a Vite and React application with a separate Python regression copy
of the booking rules. My context was an AI assistant that proposed changes
while I reviewed, approved, and verified each step. The most useful
suggestion was a shared JSON fixture of thirteen booking cases loaded by both
the Jest and Python suites; it turned silent drift between the two rule
copies into an immediate test failure, and it proved itself when it rejected
my own broken fixture case during the first run. The most flawed suggestion
was the first parity test, which read the fixture with Node fs, path, and
__dirname; it passed Jest but failed the build typecheck because Node types
were not available in the project configuration, and I only caught this by
running the build instead of trusting the first green result. My personal
verification was running the exact approved commands and recording raw
totals: Jest went from 26 of 26 to 40 of 40 to 53 of 53 across five suites
with exit code zero, Python from 39 of 39 to 40 of 40, and the production
build passed with exit code zero after I replaced the Node-based import with
a direct JSON import. The tests changed two decisions: the fixture failure
forced a corrected case, and the build failure forced a simpler import.
AGENTS.md helped by forbidding backend changes and requiring the dual
TypeScript and Python implementations, which justified the fixture approach
over consolidation. Next time I will typecheck test files before running
Jest and check fixture arithmetic against the 120-minute rule before
proposing cases.

## AI-use record (Assignment #05 session)

| # | Tool | Task | AI contribution | Verification |
|---|---|---|---|---|
| 1 | Bolt AI agent | Task #06 readiness audit | Read-only audit, level assignment, gap list | All findings traced to observed files/commands |
| 2 | Bolt AI agent | Tasks #04/#05 risk register | Drafted findings and scores from session evidence | Register reviewed by student before mitigation |
| 3 | Bolt AI agent | Task #07 mitigations | Wrote fixture, parity tests, .gitignore changes; deleted artifacts | npm test 53/53, build exit 0, Python 40/40, all observed |
| 4 | Bolt AI agent | Tasks #08-#10 drafts | Drafted safeguards, release decision, reflection | Word count verified (273); student to review voice/content |

Bolt AI is the only AI tool used. No test counts, exit codes, or dates were
fabricated; intermediate failures are reported as they occurred.
