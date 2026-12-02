## Project
Smart Campus room availability checker; five fictional rooms with in-memory mock data and a fixed reference time of 08:00.

## Constraints
Preserve AC1-AC6 (time validation, maximum 120 minutes, blocked rooms, overlap rules, data integrity, clear feedback) and F1-F5 (attendee capacity, equipment, blocked status, empty state, room switching).
No backend, login, live API or real-time clock. "Add booking" only changes in-memory state.

## Setup
- Node.js with npm; install JS dependencies with `npm install`.
- Python 3 (standard library only) for the regression suite; no pip packages are needed.
- Do not commit generated artifacts: `dist/`, `__pycache__/`, `*.tsbuildinfo`, `vite.config.js`, `vite.config.d.ts` are ignored.

## Architecture
- `src/domain/` holds pure rules with no React imports: `availability.ts` (canBook), `rooms.ts` (filters, attendee parsing), `time.ts` (BASELINE_NOW, parse and format), `explanation.ts` (note validation and the mock explanation service).
- `src/data/mockRooms.ts` holds the room catalog and each room's own bookings.
- `src/components/` renders panels; `src/App.tsx` owns state and wires them together.
- The number of attendees is the single source of truth for capacity filtering.
- `booking.py` and `test_booking.py` are a separate Python regression suite; the React app does not use them.
- `tests/fixtures/canBookCases.json` is the shared case fixture run by BOTH suites; update it whenever booking rules change so TS and Python stay in sync.

## Safe commands
- `npm test` — Jest suite (JS/TS rules and UI).
- `npm run build` — type check plus production build.
- `python3 -m unittest test_booking -v` — Python regression suite.

## Review gate
Any merge, deploy, or change to the baseline (rules in `src/domain/availability.ts` or `booking.py`, the shared fixture, or package dependencies) requires explicit human approval with the diff shown first.

## Forbidden actions
- No secrets: never commit or hardcode API keys, tokens, credentials, or `.env` contents.
- No production deployments.
- No destructive commands: no deleting source files, no `rm -rf` outside regenerated artifacts (`dist/`, `__pycache__/`), no dropping data.
- No unreviewed dependency changes: adding, removing, or upgrading packages requires approval and a recorded reason.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.

## Verification
Run `npm test` (Jest and React Testing Library) and `python3 -m unittest test_booking -v`; add focused regression tests.
Report changed files, rationale and test evidence.
