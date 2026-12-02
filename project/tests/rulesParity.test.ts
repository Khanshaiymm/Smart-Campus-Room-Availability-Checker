import canBookCases from "./fixtures/canBookCases.json";
import { canBook } from "../src/domain/availability";

interface ParityCase {
  name: string;
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  existing: [number, number][];
  expect: boolean;
}

const cases = canBookCases as ParityCase[];

// Same fixture is loaded by test_booking.py; keeps the TS and Python rule
// copies from drifting apart (see AGENTS.md dual-implementation constraint).
describe("TS/Python rule parity fixture", () => {
  it.each(cases)("$name", (c) => {
    expect(canBook(c.start, c.end, c.now, c.blocked, c.existing).canBook).toBe(c.expect);
  });
});
