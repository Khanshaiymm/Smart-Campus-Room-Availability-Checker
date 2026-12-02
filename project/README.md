# Smart Campus Room Availability Checker

A single-page React app that tells you whether a campus study room can be booked for a chosen time window, given how many people are attending.

## Features

- **Number of Attendees** drives the room list: only rooms with capacity greater than or equal to the count are shown.
- **Equipment filter**: pick one or more items; a room must have all of them.
- **Status filter**: show all rooms or open rooms only. Blocked rooms are marked in the list.
- **Availability check** for the selected room and time window, with clear success and failure messages and a daily timeline.
- **Existing bookings** per room, with "Add booking" and "Remove" that change only the in-memory data for this session.
- **Empty state** with a "Clear filters" button when nothing matches.

## Fixed reference time

All availability checks use a fixed reference time of 08:00 (`BASELINE_NOW` in `src/domain/time.ts`). Requests must start after 08:00. The time never advances while the app runs, so results are repeatable.

## Capacity and equipment filters

- A room is listed when `room.capacity >= Number of Attendees`. The attendee count must be a whole number of 1 or more; invalid input shows an error and the list keeps the last valid count.
- Equipment filtering keeps a room only if it contains every selected item.
- If a filter change removes the selected room, the selection and its result are cleared.

## Technology stack

- React 18 with TypeScript, built with Vite
- Jest with ts-jest, jsdom, and React Testing Library for tests
- Python 3 standard-library `unittest` for the separate Python regression suite (`booking.py`)

## Project structure

```
src/
  App.tsx                    App state and layout
  main.tsx                   Entry point
  styles.css                 All styles
  components/                Panels: AvailabilityForm, FilterPanel, RoomList, Timeline, BookingsPanel
  domain/
    availability.ts          canBook: time, duration, blocked, and overlap rules
    rooms.ts                 Room types, filters, attendee parsing
    time.ts                  BASELINE_NOW, parseTime, formatTime
  data/mockRooms.ts          Fictional rooms and their bookings
tests/                       Jest unit and integration tests
booking.py                   Python copy of the availability rules (regression suite only)
test_booking.py              Python regression tests (39 tests)
```

## Installation

```
npm install
```

## Development

```
npm run dev
```

## Tests

```
npm test
python3 -m unittest test_booking -v
```

## Production build

```
npm run build
```

## Practice reports

- [Practice 13: team workflow, issues, PRs and review](PRACTICE_13_REPORT.md), with evidence in `practice13-evidence/`

## Limitations

- Data is fictional and held in memory; reloading the page restores the original bookings.
- There is no backend, no login, and no live API.
- The reference time is fixed at 08:00 and cannot be changed in the interface.
- The React rules in `src/domain/availability.ts` and the Python rules in `booking.py` are two separate implementations. Only the React copy is used by the app.
