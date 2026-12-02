/**
 * Assignment #06 — Task 05 verification evidence for the agentic code-review findings.
 * Each test reproduces (or disproves) one candidate finding. F-numbers match ASSIGNMENT_06_REPORT.md.
 */
import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "../src/App";
import { checkAvailability } from "../src/domain/availability";

function bookingsPanel(roomName: RegExp): HTMLElement {
  fireEvent.click(screen.getByRole("button", { name: roomName }));
  return screen.getByText(/Existing bookings ·/).closest("section") as HTMLElement;
}

function addBooking(panel: HTMLElement, start: string, end: string) {
  fireEvent.change(within(panel).getByLabelText("New booking start"), { target: { value: start } });
  fireEvent.change(within(panel).getByLabelText("New booking end"), { target: { value: end } });
  fireEvent.click(within(panel).getByRole("button", { name: "Add booking" }));
}

const rows = (panel: HTMLElement) => within(panel).queryAllByRole("button", { name: /Remove booking/ }).length;

describe("F1 — 'Add booking' bypasses the booking rules (AC1–AC4)", () => {
  test("overlapping booking is rejected", () => {
    render(<App />);
    const p = bookingsPanel(/Room 101/); // existing 10:00–11:00
    addBooking(p, "10:30", "11:30");
    expect(rows(p)).toBe(1);
  });
  test("booking longer than 120 min is rejected", () => {
    render(<App />);
    const p = bookingsPanel(/Room 302/);
    addBooking(p, "12:00", "15:00");
    expect(rows(p)).toBe(1);
  });
  test("booking before the reference time 08:00 is rejected", () => {
    render(<App />);
    const p = bookingsPanel(/Room 302/);
    addBooking(p, "07:00", "07:30");
    expect(rows(p)).toBe(1);
  });
  test("booking in a blocked room is rejected", () => {
    render(<App />);
    const p = bookingsPanel(/Room 305/);
    addBooking(p, "09:00", "10:00");
    expect(rows(p)).toBe(0);
  });
  test("a valid booking is still added", () => {
    render(<App />);
    const p = bookingsPanel(/Room 302/);
    addBooking(p, "12:00", "13:00");
    expect(rows(p)).toBe(2);
  });
});

describe("F4 — message shows a negative duration when end < start", () => {
  // KNOWN DEFECT (not fixed): fix touches src/domain/availability.ts, which AGENTS.md puts behind a human review gate.
  test.failing("message must not contain a negative minute count", () => {
    const res = checkAvailability(720, 660, 480, false, []);
    expect(res.message).not.toMatch(/\(-\d+ min\)/);
  });
});

describe("F6 — XSS through the explanation note (DAST-style runtime check)", () => {
  test("HTML in the note is rendered as text, not as markup", async () => {
    render(<App />);
    const payload = '<img src=x onerror="window.__xss=1">';
    fireEvent.change(screen.getByLabelText(/Question or note/), { target: { value: payload } });
    fireEvent.click(screen.getByRole("button", { name: "Explain availability" }));
    await screen.findByText(/regarding your note/);
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect((window as unknown as { __xss?: number }).__xss).toBeUndefined();
  });
});
