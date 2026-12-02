# Smart Campus Room Availability Checker: Assignment #04 Report

## 1. Verified results

| Check | Command | Result |
|---|---|---|
| React/TypeScript unit and integration tests | `npm test` | 26 of 26 passed (3 suites) |
| Production build with type check | `npm run build` | Succeeded |
| Python regression suite | `python3 -m unittest test_booking -v` | 39 of 39 passed |

Breakdown of the 26 Jest tests: 8 in `tests/availability.test.ts` (time parsing and AC1-AC5 rules), 8 in `tests/roomFilters.test.ts` (F1-F3 filters and F4 empty result), and 10 in `tests/App.test.tsx` (React Testing Library integration tests for AC1, AC2, AC3, AC5, F1, F4, and F5).

One Jest test was corrected during this work. Its first version expected "Clear filters" to also reset the attendee count, but the design keeps the attendee count separate, so the expectation was changed to match the design.

Before this work, the React app had no JavaScript tests: `package.json` had no test script or test dependencies. The Python suite (39 tests) already existed.

Not verified: the interface was not opened in a browser, so the desktop and mobile layout and visual details are not checked. The mobile breakpoint is unchanged from the original stylesheet.

## 2. Inspection findings

| Area | Finding in the original code | Action |
|---|---|---|
| Current time | `App.tsx` used a live clock from `useCurrentMinutes` (refreshed every 60 seconds via a timer) | Removed the hook and the timer; `BASELINE_NOW = 8 * 60` is used everywhere |
| Capacity filter | `FilterPanel` had a separate "minimum capacity" dropdown stored in `RoomFilters.minCapacity` | Removed; capacity now comes only from the Number of Attendees field |
| Selected room | Selection fell back to the first room when the stored id was not found, so a room hidden by filters could remain selected | Selection is cleared in the same handler that changes filters |
| Availability rules | `src/domain/availability.ts` (used by React) and `booking.py` (used only by Python tests) | Both kept; see section 6 |
| Room catalog | Five fictional rooms in `src/data/mockRooms.ts` | Preserved unchanged |

## 3. Repository map

```
src/App.tsx                     App state, selection, and layout
src/components/                 AvailabilityForm, FilterPanel, RoomList, Timeline, BookingsPanel
src/domain/availability.ts      canBook: AC1-AC5 rules (pure)
src/domain/rooms.ts             Room types, equipment, filters, parseAttendees (pure)
src/domain/time.ts              BASELINE_NOW, parseTime, formatTime (pure)
src/data/mockRooms.ts           Five fictional rooms, each with its own bookings
src/styles.css                  All styles, including the mobile breakpoint
tests/                          Jest and React Testing Library tests
booking.py, test_booking.py     Python regression copy of the rules and its 39 tests
README.md, AGENTS.md            User documentation and agent constraints
```

## 4. Before and after architecture

### Before

```
App.tsx (live clock, min-capacity filter, selection, bookings, result, timeline)
   |
   +-- canBook.ts (AC1-AC5)
   +-- hooks/useCurrentMinutes.ts (setInterval, new Date())

booking.py + test_booking.py (Python copy of the rules, 39 tests)
```

### After

```
App.tsx (state: filters incl. attendees, selection, bookings, start/end)
   |
   +-- AvailabilityForm  (Number of Attendees, start, end)
   +-- FilterPanel       (status, equipment)
   +-- RoomList          (filtered rooms, empty state)
   +-- Timeline, BookingsPanel
   |
   +-- domain/rooms.ts        filterRooms, parseAttendees
   +-- domain/availability.ts canBook
   +-- domain/time.ts         BASELINE_NOW, parseTime, formatTime
   +-- data/mockRooms.ts      room catalog

booking.py + test_booking.py (separate Python regression suite, not imported by React)
```

## 5. Design decisions

1. **Attendee count is the only capacity input.** The form keeps the raw text for display. Only a valid whole number is sent to App, so the room list can never disagree with the field.
2. **Results are derived, not stored.** The availability result is computed from the selected room, its own bookings, and the times on every render. Switching rooms therefore cannot show an old result.
3. **Selection is cleared in the filter handler.** Clearing happens when the change occurs, not in a follow-up effect, which keeps the state consistent in one step.
4. **Fixed reference time is passed into the rules.** `canBook` receives `now` as a parameter, so tests and the app use the same deterministic value.
5. **Half-open overlap check.** A conflict requires `start < existingEnd && existingStart < end`, so back-to-back bookings are allowed.

## 6. Duplicate logic

- `src/domain/availability.ts` (TypeScript) is the only rule implementation the React app imports. I searched the TypeScript sources and found no import of the Python files.
- `booking.py` (Python) is a separate copy of the same rules, used only by `test_booking.py`. It is kept as the original regression suite and was not deleted.
- The two copies are not shared, so duplication is not eliminated. Both are tested against the same acceptance criteria. No count of duplicated lines is claimed.

## 7. Maintainability risks

1. The rules exist in two languages, and nothing forces them to stay in sync.
2. Mock data is written in code, so changing bookings means editing source.
3. Invalid time input is ignored silently; the form shows no error for it.
4. No automated test checks the layout in a real browser. The AC6 mobile check in the Python suite only reads the stylesheet and App source for markers.
5. Booking state lives in one component and is not persisted.

## 8. Prioritized improvement plan

1. Share one set of rule cases between the Jest and Python suites, or move all rules to one language, so the two copies cannot drift.
2. Add a browser test (for example, Playwright) for the desktop and mobile layouts.
3. Show a message when a time field is cleared or invalid.
4. Move booking state into a reducer or hook to keep App smaller.
5. Persist bookings in Supabase if persistence is requested. This is out of scope for the current assignment.

## 9. AI suggestion rejected or modified

- **Modified:** The first version of the app used a live clock refreshed every 60 seconds to satisfy F5. The assignment requires a fixed reference time, so that design was replaced by a fixed `BASELINE_NOW` of 08:00, and the selection rule was rebuilt around room switching.
- **Rejected:** A separate minimum-capacity filter was not kept, because it could contradict the attendee count.

## 10. Quality comparison

| Criterion | Before | After (verified) |
|---|---|---|
| Current time | Live clock, refreshed every 60 seconds | Fixed 08:00 reference |
| Capacity control | Separate minimum-capacity dropdown | Number of Attendees field drives the filter |
| Selected room after filters hide it | Could remain selected | Cleared with its result |
| Largest UI component | `App.tsx`, 327 lines | `App.tsx`, 179 lines |
| JavaScript tests | None | 26 Jest tests, all passing |
| Python tests | 39, passing | 39, passing and unchanged |
| Build | Passing | Passing |

## 11. Requirement verification

| Requirement | Evidence | Status |
|---|---|---|
| AC1: time validation | Tests for malformed time, start equal to end, and a start before 08:00 | Verified by tests |
| AC2: maximum 120 minutes | Tests for 120 accepted and 121 rejected, in the rules and in the UI | Verified by tests |
| AC3: blocked room | Rule test and UI test for Room 305 | Verified by tests |
| AC4: overlap | Overlap rejected; endpoint touching accepted | Verified by tests |
| AC5: no mutation | Frozen-fixture test and a test that booking rows are unchanged after a check | Verified by tests |
| AC6: clear feedback and responsive UI | Success and failure messages are tested; the layout is not visually verified | Partly verified |
| F1: capacity from attendees | Exact-capacity and insufficient-capacity tests; list updates on change; invalid count shows error | Verified by tests |
| F2: all equipment required | Tests for all present and one missing | Verified by tests |
| F3: blocked status | Blocked rooms filtered by status; blocked result in UI | Verified by tests |
| F4: empty state | Empty-state UI test and empty-result test | Verified by tests |
| F5: room switching | Switching integration test shows the second room's own result | Verified by tests |

## 12. Remaining limitations

- Data is fictional and in memory.
- No backend, login, or live API.
- The reference time is fixed at 08:00 and cannot be changed in the interface.
- The visual layout on desktop and mobile has not been checked in a browser.
- The React and Python rule copies are not shared.

## 13. AI reflection (about 250 words)

Working on this project showed me that separating rules from screens matters most. The first version mixed the availability rules, the clock, and the layout in one large component, so changing one behavior risked breaking the others. Moving the rules into plain functions let me test them directly, without rendering anything.

The AI assistant was useful for the mechanical work: writing components, wiring the filters, and setting up Jest with Testing Library. It also produced a design I had to reject. Its live clock refreshed every minute, which contradicts the assignment's requirement for a fixed reference time. The request to fix the project also pushed me to check claims instead of accepting them. For example, the earlier claim that the duplicate logic was gone only held for the TypeScript side, since the Python copy still exists.

The boundary tests were the most useful. Writing the 120-minute and 121-minute cases, and the back-to-back booking case, forced me to state the rules exactly. Running the tests also caught a wrong expectation of mine about the Clear filters button, which I corrected to match the design.

My main lesson is to decide the acceptance criteria before asking for code, and to treat the assistant's output as a draft that must be verified against them by running the tests and reading the source.

## 14. AI-use record

| # | Tool | Task | AI contribution | Verification |
|---|---|---|---|---|
| 1 | Bolt AI agent | Consolidate duplicate booking logic (earlier round) | Merged Python rules and deleted duplicate files | Python suite, 39 passing |
| 2 | Bolt AI agent | Modular rebuild with filters and a live clock (earlier round) | Generated components, domain modules, and tests | Build and Jest passing at that time |
| 3 | Bolt AI agent | Replace live clock, add attendee count, fix selection, add tests | Changed domain, components, App, and tests; wrote README and REPORT | `npm test` 26 of 26; `npm run build` passing; Python 39 of 39 |
| 4 | Bolt AI agent | Report and README drafting | Drafted documents from the code and results above | Student to check against the source before submitting |

Bolt AI is the only AI tool used in this development process. No other tool generated code or text for this project.
