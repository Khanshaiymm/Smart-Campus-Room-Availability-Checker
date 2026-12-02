# Smart Campus Room Availability Checker: Practice Work #12, Task #06 Report (Code-Based Solution)

## 1. Implementation summary

The code-based solution is the existing Vite + React + TypeScript project. The availability contract (AC1–AC6) is implemented in three separated layers:

| Layer | Location | Responsibility |
|---|---|---|
| Input validation + availability calculation | `src/domain/availability.ts` (`checkAvailability`), `src/domain/time.ts` (parsing/formatting) | Pure functions; returns `{ available, reasons[] with codes, message }`; never mutates bookings |
| UI presentation | `src/App.tsx`, `src/components/*` | Renders the decision, reason codes with messages, timeline; holds no rules |
| Fictional data | `src/data/mockRooms.ts` | Five fictional rooms with fixed bookings, read-only during checks |

Test evidence (observed in this session):

| Check | Command | Observed result |
|---|---|---|
| Full suite | `npm test` | 6 suites, 64 tests, all passed |
| T1–T8 acceptance runner | `tests/acceptanceRun.ts` via ts-jest | 8 of 8 MATCH (T1 free slot, T2 overlap, T3 blocked, T4 duration 0, T5 duration 121, T6 past start, T7 adjacent interval, T8 bookings unchanged) |
| Production build | `npm run build` | Succeeded |

## 2. How changes are reviewed, exported, and version-controlled

- **Review during development:** This project was built in Bolt. Changes are made through Bolt's editing agent; each change can be reviewed in Bolt's diff view before accepting, and rolled back with Version History (the clock icon in the header). The project directory is **not** a git repository in this workspace, so there are no local commits; Bolt's Version History serves as the version record here.
- **Export:** The project can be exported from Bolt as a zipped folder of all files (via the export/download option) or connected to GitHub from Bolt's integration menu, which pushes the source to a repository under your account. After export, the standard workflow applies: `git init`, commit per change, open pull requests for review.
- **Verification-based review:** Independent of tooling, review in this project means running `npm test`, the T1–T8 runner, and `npm run build`, and comparing the "Observed" column of the acceptance table against real output. Any change that breaks these checks is rejected regardless of how it was authored.
- **Sensitive data:** Client code contains no secrets — the fictional data is hardcoded, there is no login, payment, or production database, and no environment variables are referenced by the browser bundle.

## 3. Strengths and limitations

### Customization

- **Strength:** Full control. Any rule, reason code, message, layout, or fictional dataset can be changed by editing source; the rule/test split means a rule change is proven correct by rerunning the same T1–T8 suite.
- **Limitation:** Every change requires editing code and rerunning tests — there is no visual editor, so non-developers depend on the agent or direct code edits.

### Maintainability

- **Strength:** Clean separation (validation/calculation vs. presentation vs. data), pure rule functions, 64 automated tests plus the T1–T8 acceptance runner that guards against regressions and drift.
- **Limitation:** A parallel Python copy of the rules (`booking.py`) exists for regression parity; nothing automatically keeps the two copies in sync beyond the shared fixture file. Future contributors must know this convention.

### Portability

- **Strength:** The exported source runs anywhere Node.js runs (`npm install && npm run dev`/`build`). No platform-specific services are required; the logic is plain TypeScript with no backend dependency, so it can be hosted on any static host (Bolt hosting, Netlify, GitHub Pages via a static build, etc.).
- **Limitation:** Bolt-specific conveniences (Version History, the hosted preview) do not transfer with the export; once exported, version control must be set up in git.

### Hosting cost

- **Strength:** The build output is a fully static bundle, so it can be hosted free on any static hosting tier, including Bolt's included hosting for previewing. No server, database, or paid subscription is needed for this assignment's scope.
- **Limitation:** Costs only appear if the project later grows a real backend (e.g., Supabase for persistence or auth), which is deliberately out of scope here.

## 4. Measured figures (to fill in)

| Metric | Value |
|---|---|
| Time to build the code-based solution (my measured minutes) | ___ min |
| Time to complete the low-code (Task #04) equivalent (my measured minutes) | ___ min |
| T1–T8 acceptance score, code-based solution | ___ / 8 |
| T1–T8 acceptance score, low-code solution (if run) | ___ / 8 |
| Lines of code-based source (optional, for the comparison) | ___ |
| Low-code app screens/controls count (optional, for the comparison) | ___ |

Fill each value from your own observation; the runner output and suite results above are the evidence base for the scores.

## 5. Comparison notes for the low-code solution (structure only)

The low-code (Power Apps Canvas) implementation should be compared on the same axes, using the same T1–T8 table:

| Axis | Code-based (this project) | Low-code (Power Apps, free/trial) |
|---|---|---|
| Rules implementation | Pure TypeScript functions, unit-tested | Platform expressions (e.g., `With`, `Filter`, `ForAll`) inside control properties |
| Separation of concerns | Domain / UI / data split enforced by modules | Must be simulated with Screens, Components, or named formulas |
| Immutability guarantee (AC5/T8) | Verified by deep-snapshot test | Cannot be guaranteed the same way; bookings stored in collections must be checked manually (platform limitation to note) |
| Reason codes + message | Structured `Reason[]` union type | Must be encoded as text values in labels (simulate, or note as a gap) |
| Portability | Exports as standard source | Locked to the Power Platform |
| Hosting cost | Free static hosting | Included in the free/trial tier; needs a Microsoft 365 developer account |

| Metric | Value |
|---|---|
| Low-code build time (my measured minutes) | ___ min |
| Low-code T1–T8 score | ___ / 8 |
| Contract items the low-code builder could not implement directly (list them) | ___ |
