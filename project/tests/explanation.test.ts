import {
  MAX_NOTE_LENGTH,
  checkNote,
  explainAvailability,
  validateNote,
  type ExplanationContext,
} from "../src/domain/explanation";
import { BASELINE_NOW } from "../src/domain/time";

const baseContext: ExplanationContext = {
  roomLabel: "Room 101 - Seminar",
  startTime: BASELINE_NOW + 30,
  endTime: BASELINE_NOW + 90,
  canBook: true,
  reasons: [],
};

describe("note validation", () => {
  it("accepts an empty note (optional field)", () => {
    expect(validateNote("")).toBe("");
    expect(checkNote("").valid).toBe(true);
  });

  it("trims surrounding whitespace from a valid note", () => {
    expect(validateNote("  near the library  ")).toBe("near the library");
  });

  it("rejects whitespace-only notes", () => {
    expect(validateNote("   ")).toBeNull();
    expect(checkNote("   ").valid).toBe(false);
    expect(checkNote("\t\n").error).toContain("spaces");
  });

  it("rejects notes longer than 200 characters", () => {
    const long = "a".repeat(MAX_NOTE_LENGTH + 1);
    expect(validateNote(long)).toBeNull();
    expect(checkNote(long).valid).toBe(false);
    expect(checkNote(long).error).toContain("200");
  });

  it("accepts a note of exactly 200 characters", () => {
    expect(validateNote("a".repeat(MAX_NOTE_LENGTH))).not.toBeNull();
  });
});

describe("mock explanation adapters", () => {
  it("normal mode returns a used two-sentence explanation with no fallback", async () => {
    const { result, error } = await explainAvailability(baseContext, "", "normal");

    expect(error).toBeNull();
    expect(result.usedFallback).toBe(false);
    expect(result.explanation).toContain("Room 101 - Seminar");
    expect(result.explanation.split(/[.!?]/).filter((s) => s.trim().length > 0).length).toBeLessThanOrEqual(2);
  });

  it("normal mode includes the first conflict reason when unavailable", async () => {
    const context: ExplanationContext = {
      ...baseContext,
      canBook: false,
      reasons: ["Booking overlaps an existing reservation (10:00-11:00)."],
    };
    const { result } = await explainAvailability(context, "", "normal");

    expect(result.explanation).toContain("cannot be booked");
    expect(result.explanation).toContain("overlaps");
  });

  it("normal mode references a provided note", async () => {
    const { result } = await explainAvailability(baseContext, "Is it quiet?", "normal");

    expect(result.explanation).toContain("Is it quiet");
    expect(result.explanation).not.toContain("Is it quiet?");
  });

  it("stays within 2 sentences when the reason ends with a period and the note has a question mark", async () => {
    const context: ExplanationContext = {
      ...baseContext,
      canBook: false,
      reasons: ["Booking duration is 121 minutes; maximum allowed is 120 minutes."],
    };
    const { result } = await explainAvailability(context, "Can we extend after lunch?", "normal");

    const sentences = result.explanation.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
    expect(sentences).toHaveLength(2);
    expect(result.explanation).toMatch(/booking duration is 121 minutes/i);
    expect(result.explanation).toContain("Can we extend after lunch");
  });

  it("stays within 2 sentences when the note contains internal sentence breaks", async () => {
    const { result } = await explainAvailability(
      baseContext,
      "Is it quiet. Very loud! Really?",
      "normal"
    );

    const sentences = result.explanation.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
    expect(sentences).toHaveLength(2);
    expect(result.explanation).toMatch(/Is it quiet\s+Very loud\s+Really/);
  });

  it("timeout mode falls back safely", async () => {
    const { result, error } = await explainAvailability(baseContext, "", "timeout");

    expect(error).toContain("timed out");
    expect(result.usedFallback).toBe(true);
    expect(result.explanation).toContain("unavailable");
  });

  it("error mode falls back safely", async () => {
    const { result, error } = await explainAvailability(baseContext, "", "error");

    expect(error).toContain("error");
    expect(result.usedFallback).toBe(true);
    expect(result.explanation).toContain("unavailable");
  });

  it("never mutates the passed context (AC5 spirit)", async () => {
    const context: ExplanationContext = Object.freeze({
      ...baseContext,
      reasons: Object.freeze([]) as unknown as string[],
    }) as ExplanationContext;

    await expect(explainAvailability(context, "", "normal")).resolves.toBeDefined();
    expect(context.reasons).toEqual([]);
  });
});
