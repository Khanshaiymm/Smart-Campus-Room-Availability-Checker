import { formatTime } from "./time";

/**
 * Client-side mock LLM explanation feature. No network calls, no keys:
 * the "Mock: Error" and "Mock: Timeout" adapters simulate failure modes so
 * the deterministic fallback can be tested without live APIs.
 */

export const MAX_NOTE_LENGTH = 200;

export type ExplanationMode = "normal" | "timeout" | "error";

export interface ExplanationContext {
  roomLabel: string;
  startTime: number;
  endTime: number;
  canBook: boolean;
  reasons: string[];
}

export interface ExplanationResult {
  explanation: string;
  usedFallback: boolean;
}

export interface NoteValidation {
  valid: boolean;
  error: string | null;
}

// Single source of truth for note rules; validateNote derives from it.
export function checkNote(note: string): NoteValidation {
  if (note.length > MAX_NOTE_LENGTH) {
    return {
      valid: false,
      error: `The note cannot be longer than ${MAX_NOTE_LENGTH} characters.`,
    };
  }
  if (note.trim().length === 0 && note.length > 0) {
    return { valid: false, error: "The note cannot be only spaces." };
  }
  return { valid: true, error: null };
}

/** Returns the trimmed note, or null when the note violates the rules. */
export function validateNote(note: string): string | null {
  return checkNote(note).valid ? note.trim() : null;
}

const FALLBACK_EXPLANATION = "The explanation service is unavailable, so no AI summary can be shown. The availability status above is authoritative.";

function sanitizeEmbedded(text: string): string {
  return text
    .replace(/[.!?]+$/, "")
    .replace(/[.!?]+/g, " ")
    .trim();
}

function mockExplain(context: ExplanationContext, note: string): string {
  const window = `${formatTime(context.startTime)}–${formatTime(context.endTime)}`;
  const first = context.canBook
    ? `${context.roomLabel} is free for your ${window} booking request.`
    : `${context.roomLabel} cannot be booked for ${window}.`;
  const parts: string[] = [];
  if (context.reasons[0]) {
    parts.push(`the main issue is: ${sanitizeEmbedded(context.reasons[0]).toLowerCase()}`);
  } else {
    parts.push("no conflicts were found for this time window");
  }
  const trimmedNote = sanitizeEmbedded(note);
  if (trimmedNote.length > 0) {
    parts.push(`regarding your note: "${trimmedNote}"`);
  }
  return `${first} ${parts.join("; ")}.`;
}

export interface ExplainOutcome {
  result: ExplanationResult;
  error: string | null;
}

/**
 * Runs the selected mock adapter. Timeout and error modes resolve to the
 * deterministic fallback rather than throwing, so the UI always has text to show.
 */
export function explainAvailability(
  context: ExplanationContext,
  note: string,
  mode: ExplanationMode
): Promise<ExplainOutcome> {
  if (mode === "timeout") {
    return Promise.resolve({
      result: { explanation: FALLBACK_EXPLANATION, usedFallback: true },
      error: "The explanation request timed out. A default explanation is shown.",
    });
  }
  if (mode === "error") {
    return Promise.resolve({
      result: { explanation: FALLBACK_EXPLANATION, usedFallback: true },
      error: "The explanation service returned an error. A default explanation is shown.",
    });
  }
  return Promise.resolve({
    result: { explanation: mockExplain(context, note), usedFallback: false },
    error: null,
  });
}
