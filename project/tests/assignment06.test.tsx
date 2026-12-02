/**
 * Assignment #06 — COMMON TEST SUITE (TC01–TC10).
 * The SAME ten cases are executed in the low-code version (lowcode/SmartCampus_LowCode.xlsx, sheet "Tests").
 * Feature under test: "Check room availability" for a selected room and time window.
 * Fixed reference time ("now") = 08:00. Rooms/bookings come from src/data/mockRooms.ts (fictional).
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "../src/App";
import { checkAvailability } from "../src/domain/availability";
import { parseTime, BASELINE_NOW } from "../src/domain/time";
import { MOCK_ROOMS } from "../src/data/mockRooms";

const room = (id: string) => MOCK_ROOMS.find((r) => r.id === id)!;

/** Runs the feature exactly like the UI does: parse HH:MM, then check the selected room. */
function check(roomId: string, startText: string, endText: string) {
  const start = parseTime(startText);
  const end = parseTime(endText);
  if (start === null || end === null) return { status: "INVALID_TIME_FORMAT", codes: [] as string[] };
  const r = room(roomId);
  const res = checkAvailability(start, end, BASELINE_NOW, r.blocked, r.bookings);
  return { status: res.available ? "Available" : "Unavailable", codes: res.reasons.map((x) => x.code) };
}

describe("Assignment 06 common suite", () => {
  test("TC01 normal: R101 09:00–10:00 → Available", () => {
    expect(check("r101", "09:00", "10:00")).toEqual({ status: "Available", codes: [] });
  });

  test("TC02 boundary: exactly 120 min (R118 08:30–10:30) → Available", () => {
    expect(check("r118", "08:30", "10:30")).toEqual({ status: "Available", codes: [] });
  });

  test("TC03 boundary: 121 min (R118 08:30–10:31) → INVALID_DURATION", () => {
    expect(check("r118", "08:30", "10:31")).toEqual({ status: "Unavailable", codes: ["INVALID_DURATION"] });
  });

  test("TC04 boundary: start = now 08:00 (R302 08:00–09:00) → PAST_START", () => {
    expect(check("r302", "08:00", "09:00")).toEqual({ status: "Unavailable", codes: ["PAST_START"] });
  });

  test("TC05 boundary: touching existing 10:00–11:00 (R101 11:00–12:00) → Available", () => {
    expect(check("r101", "11:00", "12:00")).toEqual({ status: "Available", codes: [] });
  });

  test("TC06 overlap: R101 10:30–11:30 vs 10:00–11:00 → OVERLAP", () => {
    expect(check("r101", "10:30", "11:30")).toEqual({ status: "Unavailable", codes: ["OVERLAP"] });
  });

  test("TC07 blocked room: R305 09:00–10:00 → ROOM_BLOCKED", () => {
    expect(check("r305", "09:00", "10:00")).toEqual({ status: "Unavailable", codes: ["ROOM_BLOCKED"] });
  });

  test("TC08 invalid input: end before start (R302 12:00–11:00) → INVALID_DURATION; '25:00' → format error", () => {
    expect(check("r302", "12:00", "11:00")).toEqual({ status: "Unavailable", codes: ["INVALID_DURATION"] });
    expect(check("r302", "25:00", "26:00").status).toBe("INVALID_TIME_FORMAT");
  });

  test("TC09 error feedback: R305 07:00–10:00 lists ALL reasons (PAST_START, INVALID_DURATION, ROOM_BLOCKED)", () => {
    expect(check("r305", "07:00", "10:00")).toEqual({
      status: "Unavailable",
      codes: ["PAST_START", "INVALID_DURATION", "ROOM_BLOCKED"],
    });
  });

  test("TC10 repeated operation: adding the same booking twice — 2nd add rejected, list unchanged", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Room 302/ }));
    const panel = screen.getByText(/Existing bookings · Room 302/).closest("section") as HTMLElement;
    fireEvent.change(within(panel).getByLabelText("New booking start"), { target: { value: "09:00" } });
    fireEvent.change(within(panel).getByLabelText("New booking end"), { target: { value: "10:00" } });
    fireEvent.click(within(panel).getByRole("button", { name: "Add booking" }));
    fireEvent.click(within(panel).getByRole("button", { name: "Add booking" }));
    // existing 10:00–11:00 + one new 09:00–10:00 = 2 rows; a duplicate must NOT be stored
    expect(within(panel).getAllByRole("button", { name: /Remove booking/ })).toHaveLength(2);
    expect(within(panel).getByText(/overlaps an existing reservation/)).toBeInTheDocument();
  });
});
