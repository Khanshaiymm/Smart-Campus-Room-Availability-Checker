import { checkAvailability, canBook, type Booking } from "../src/domain/availability";
import { BASELINE_NOW } from "../src/domain/time";
import { MOCK_ROOMS } from "../src/data/mockRooms";

const ROOM_101 = MOCK_ROOMS.find((r) => r.id === "r101")!; // bookings [[600, 660]]
const FREE_EXISTING: Booking[] = [];

describe("Smart Campus availability contract (AC1-AC6)", () => {
  it("valid free interval: available with success message (AC5)", () => {
    const result = checkAvailability(700, 760, BASELINE_NOW, false, FREE_EXISTING);

    expect(result.available).toBe(true);
    expect(result.reasons).toEqual([]);
    expect(result.message).toMatch(/^Available:/);
    expect(result.message).toContain("11:40–12:40 (60 min)");
  });

  it("overlapping booking: unavailable with OVERLAP code (AC3)", () => {
    const result = checkAvailability(659, 700, BASELINE_NOW, false, ROOM_101.bookings);

    expect(result.available).toBe(false);
    expect(result.reasons).toEqual([
      { code: "OVERLAP", message: "Booking overlaps an existing reservation (10:00-11:00)." },
    ]);
    expect(result.message).toMatch(/^Unavailable:/);
  });

  it("blocked room: unavailable with ROOM_BLOCKED code (AC4)", () => {
    const result = checkAvailability(700, 760, BASELINE_NOW, true, FREE_EXISTING);

    expect(result.available).toBe(false);
    expect(result.reasons).toEqual([
      { code: "ROOM_BLOCKED", message: "This room is currently blocked and cannot be booked." },
    ]);
  });

  it("duration 0: unavailable with INVALID_DURATION code (AC2, AC6)", () => {
    const result = checkAvailability(600, 600, BASELINE_NOW, false, FREE_EXISTING);

    expect(result.available).toBe(false);
    expect(result.reasons.map((r) => r.code)).toContain("INVALID_DURATION");
  });

  it("duration 121: unavailable with INVALID_DURATION code (AC2, AC6)", () => {
    const result = checkAvailability(600, 721, BASELINE_NOW, false, FREE_EXISTING);

    expect(result.available).toBe(false);
    expect(result.reasons.map((r) => r.code)).toContain("INVALID_DURATION");
    expect(result.message).toContain("INVALID_DURATION");
  });

  it("past start time: unavailable with PAST_START code (AC1, AC6)", () => {
    const result = checkAvailability(BASELINE_NOW - 10, BASELINE_NOW + 50, BASELINE_NOW, false, FREE_EXISTING);

    expect(result.available).toBe(false);
    expect(result.reasons.map((r) => r.code)).toContain("PAST_START");
  });

  it("adjacent non-overlapping intervals: touching endpoints are available (AC3)", () => {
    expect(checkAvailability(540, 600, BASELINE_NOW, false, ROOM_101.bookings).available).toBe(true);
    expect(checkAvailability(660, 720, BASELINE_NOW, false, ROOM_101.bookings).available).toBe(true);
  });

  it("invalid input: understandable feedback (AC6)", () => {
    const result = checkAvailability(-1, 600, BASELINE_NOW, false, FREE_EXISTING);

    expect(result.available).toBe(false);
    expect(result.reasons.map((r) => r.code)).toContain("INVALID_INPUT");
    expect(result.message).toMatch(/^Unavailable:/);
  });

  it("never mutates existing bookings during a check (AC5)", () => {
    const existing: Booking[] = [
      [540, 600],
      [660, 720],
    ];
    const snapshot = JSON.stringify(existing);

    checkAvailability(590, 670, BASELINE_NOW, false, existing);

    expect(JSON.stringify(existing)).toBe(snapshot);
  });

  it("does not mutate mock room data after many checks (AC5)", () => {
    const snapshot = JSON.stringify(MOCK_ROOMS);

    for (const room of MOCK_ROOMS) {
      for (let start = 480; start <= 1380; start += 15) {
        checkAvailability(start, start + 60, BASELINE_NOW, room.blocked, room.bookings);
      }
    }

    expect(JSON.stringify(MOCK_ROOMS)).toBe(snapshot);
  });

  it("legacy canBook shape agrees with checkAvailability on the decision", () => {
    const cases: [number, number, boolean, Booking[]][] = [
      [700, 760, false, []],
      [659, 700, false, [[600, 660]]],
      [700, 760, true, []],
      [600, 600, false, []],
      [600, 721, false, []],
      [BASELINE_NOW - 10, BASELINE_NOW + 50, false, []],
      [660, 720, false, [[600, 660]]],
    ];

    for (const [start, end, blocked, existing] of cases) {
      expect(canBook(start, end, BASELINE_NOW, blocked, existing).canBook).toBe(
        checkAvailability(start, end, BASELINE_NOW, blocked, existing).available
      );
    }
  });
});
