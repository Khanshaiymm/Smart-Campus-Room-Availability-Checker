import { canBook, type Booking } from "../src/domain/availability";
import { BASELINE_NOW, parseTime } from "../src/domain/time";

describe("time parsing (AC1)", () => {
  it("rejects malformed or out-of-range times and parses valid HH:MM", () => {
    for (const bad of ["24:01", "12:60", "9-30", "abc", ""]) {
      expect(parseTime(bad)).toBeNull();
    }
    expect(parseTime("08:30")).toBe(510);
  });
});

describe("availability rules (AC1-AC5)", () => {
  it("accepts a booking lasting exactly 120 minutes (AC2)", () => {
    expect(canBook(600, 720, BASELINE_NOW, false, []).canBook).toBe(true);
  });

  it("rejects a booking lasting 121 minutes (AC2)", () => {
    const result = canBook(600, 721, BASELINE_NOW, false, []);

    expect(result.canBook).toBe(false);
    expect(result.reasons).toContainEqual(expect.stringContaining("Booking duration is 121 minutes"));
  });

  it("rejects a start time equal to the end time (AC1)", () => {
    expect(canBook(600, 600, BASELINE_NOW, false, []).canBook).toBe(false);
  });

  it("rejects a request in the past relative to BASELINE_NOW (AC1)", () => {
    expect(canBook(BASELINE_NOW - 10, BASELINE_NOW + 50, BASELINE_NOW, false, []).canBook).toBe(false);
    expect(canBook(BASELINE_NOW, BASELINE_NOW + 60, BASELINE_NOW, false, []).canBook).toBe(false);
  });

  it("rejects overlapping bookings but accepts endpoint-touching ones (AC4)", () => {
    const existing: Booking[] = [[600, 660]];

    expect(canBook(659, 700, BASELINE_NOW, false, existing).canBook).toBe(false);
    expect(canBook(660, 720, BASELINE_NOW, false, existing).canBook).toBe(true);
    expect(canBook(540, 600, BASELINE_NOW, false, existing).canBook).toBe(true);
  });

  it("never reports a blocked room as available (AC3, F3)", () => {
    const result = canBook(600, 660, BASELINE_NOW, true, []);

    expect(result.canBook).toBe(false);
    expect(result.reasons).toContainEqual(expect.stringContaining("blocked"));
  });

  it("does not mutate frozen existing bookings during a check (AC5)", () => {
    const existing: Booking[] = Object.freeze([
      Object.freeze([600, 660]) as Booking,
    ]) as Booking[];

    expect(() => canBook(700, 760, BASELINE_NOW, false, existing)).not.toThrow();
    expect(existing).toEqual([[600, 660]]);
  });
});
