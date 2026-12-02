import { checkAvailability, type Booking } from "../src/domain/availability";
import { BASELINE_NOW } from "../src/domain/time";
import { MOCK_ROOMS } from "../src/data/mockRooms";

interface Row {
  id: string;
  description: string;
  expected: string;
  run: () => string;
}

const room101 = MOCK_ROOMS.find((r) => r.id === "r101")!; // bookings [[600, 660]] (10:00-11:00)

function outcome(
  start: number,
  end: number,
  blocked: boolean,
  existing: Booking[]
): string {
  const result = checkAvailability(start, end, BASELINE_NOW, blocked, existing);
  const codes = result.reasons.map((r) => r.code).join(", ");
  return `${result.available ? "Available" : "Unavailable"}${codes ? ` (${codes})` : ""}`;
}

function observedSummary(rows: Row[]): string {
  return rows.map((r) => `${r.id}: ${r.run()}`).join("; ");
}

const rows: Row[] = [
  {
    id: "T1",
    description: "Valid free interval (11:00-12:00, room open, no conflicts)",
    expected: "Available",
    run: () => outcome(660, 720, false, room101.bookings),
  },
  {
    id: "T2",
    description: "Overlap with existing booking (10:30-11:30 vs 10:00-11:00)",
    expected: "Unavailable (OVERLAP)",
    run: () => outcome(630, 690, false, room101.bookings),
  },
  {
    id: "T3",
    description: "Blocked room (11:00-12:00 on a blocked room)",
    expected: "Unavailable (ROOM_BLOCKED)",
    run: () => outcome(660, 720, true, []),
  },
  {
    id: "T4",
    description: "Duration = 0 (10:00-10:00)",
    expected: "Unavailable (INVALID_DURATION)",
    run: () => outcome(600, 600, false, []),
  },
  {
    id: "T5",
    description: "Duration = 121 minutes (10:00-12:01)",
    expected: "Unavailable (INVALID_DURATION)",
    run: () => outcome(600, 721, false, []),
  },
  {
    id: "T6",
    description: "Past start time (07:30-08:30, reference time 08:00)",
    expected: "Unavailable (PAST_START)",
    run: () => outcome(450, 510, false, []),
  },
  {
    id: "T7",
    description: "Adjacent non-overlapping interval (09:00-10:00 next to 10:00-11:00)",
    expected: "Available",
    run: () => outcome(540, 600, false, room101.bookings),
  },
  {
    id: "T8",
    description: "Booking data unchanged after checks (deep snapshot before/after)",
    expected: "Unchanged",
    run: () => {
      const before = JSON.stringify(MOCK_ROOMS);
      const cases: [number, number, boolean, Booking[]][] = [
        [660, 720, false, room101.bookings],
        [630, 690, false, room101.bookings],
        [660, 720, true, []],
        [600, 600, false, []],
        [600, 721, false, []],
        [450, 510, false, []],
        [540, 600, false, room101.bookings],
      ];
      for (const [start, end, blocked, existing] of cases) {
        checkAvailability(start, end, BASELINE_NOW, blocked, existing);
      }
      return JSON.stringify(MOCK_ROOMS) === before ? "Unchanged" : "CHANGED";
    },
  },
];

// T8 compares a live snapshot, so the summary must be built before any case runs
// would mutate state (none do, but ordering keeps the evidence honest).
const summary = observedSummary(rows);

console.log("\n=== Smart Campus Availability: T1-T8 execution record ===");
console.log(`Executed: ${new Date().toISOString()}`);
console.log(`Reference time (now): ${BASELINE_NOW} minutes = 08:00`);
console.log("Fixture: Room 101 - Seminar, bookings [[600, 660]] (10:00-11:00)\n");

for (const row of rows) {
  const observed = row.id === "T8" ? row.run() : summary.split("; ").find((s) => s.startsWith(row.id))!.split(": ")[1];
  console.log(`${row.id}`);
  console.log(`  Description: ${row.description}`);
  console.log(`  Input:       ${row.id === "T8" ? "All T1-T7 inputs, in order" : row.description.match(/\((.+)\)/)?.[1] ?? "-"}`);
  console.log(`  Expected:    ${row.expected}`);
  console.log(`  Observed:    ${observed}`);
  console.log(`  Result:      ${observed === row.expected ? "MATCH" : "MISMATCH"}\n`);
}

const observedFor: Record<string, string> = Object.fromEntries(
  summary.split("; ").map((s) => {
    const [id, ...rest] = s.split(": ");
    return [id, rest.join(": ")];
  })
);

console.log("=== Fill-in table (Expected vs Observed) ===\n");
console.log("| Case | Scenario | Expected | Observed | Pass? |");
console.log("|------|----------|----------|----------|-------|");
for (const row of rows) {
  const observed = row.id === "T8" ? row.run() : observedFor[row.id];
  console.log(`| ${row.id} | ${row.description} | ${row.expected} | ${observed} | ${observed === row.expected ? "yes" : "NO"} |`);
}
console.log("");
