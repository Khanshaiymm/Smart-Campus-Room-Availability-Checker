import { formatTime } from "./time";

export const MAX_BOOKING_DURATION = 120;

export type Booking = [number, number];

export type ReasonCode =
  | "INVALID_INPUT"
  | "PAST_START" // AC1
  | "INVALID_DURATION" // AC2
  | "OVERLAP" // AC3
  | "ROOM_BLOCKED" // AC4
  | "AC5_DISPLAY_ONLY"; // never returned; AC5 is the no-mutation/display rule

export interface Reason {
  code: ReasonCode;
  message: string;
}

/** Smart Campus availability contract output: boolean + reason codes + visible message. */
export interface AvailabilityResult {
  available: boolean;
  reasons: Reason[];
  message: string;
}

export interface ValidationResult {
  canBook: boolean;
  reasons: string[];
}

interface Evaluation {
  ok: boolean;
  reasons: Reason[];
}

/**
 * Shared rule evaluation for the interval [start, end) in minutes after midnight.
 *
 *   AC1: start > now (and 0 <= start < end <= 1440, whole minutes).
 *   AC2: 0 < duration = end - start <= 120 minutes.
 *   AC3: overlap with existing bookings is rejected; touching endpoints do not overlap.
 *   AC4: a blocked room is rejected.
 *   AC5: existing bookings are only read, never mutated; caller renders the decision.
 *   AC6: every rejection carries a reason code and an understandable message.
 */
function evaluate(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  existing: Booking[]
): Evaluation {
  const reasons: Reason[] = [];

  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) {
    reasons.push({
      code: "INVALID_INPUT",
      message: "All times must be whole minutes (integers).",
    });
  }
  if (start < 0) {
    reasons.push({
      code: "INVALID_INPUT",
      message: "Start time cannot be before 00:00.",
    });
  }
  if (end > 1440) {
    reasons.push({
      code: "INVALID_INPUT",
      message: "End time cannot be after 24:00.",
    });
  }
  if (start >= end) {
    reasons.push({
      code: "INVALID_DURATION",
      message: "Start time must be earlier than end time.",
    });
  }
  if (start <= now) {
    reasons.push({
      code: "PAST_START",
      message: "Start time must be strictly after the current time.",
    });
  }

  const duration = end - start;
  if (duration > MAX_BOOKING_DURATION) {
    reasons.push({
      code: "INVALID_DURATION",
      message: `Booking duration is ${duration} minutes; maximum allowed is ${MAX_BOOKING_DURATION} minutes.`,
    });
  }

  if (blocked) {
    reasons.push({
      code: "ROOM_BLOCKED",
      message: "This room is currently blocked and cannot be booked.",
    });
  }

  const conflicting: Booking[] = [];
  for (const [exStart, exEnd] of existing) {
    if (start < exEnd && exStart < end) {
      conflicting.push([exStart, exEnd]);
    }
  }
  if (conflicting.length > 0) {
    const formatted = conflicting
      .map(([s, e]) => `${formatTime(s)}-${formatTime(e)}`)
      .join(", ");
    reasons.push({
      code: "OVERLAP",
      message: `Booking overlaps an existing reservation (${formatted}).`,
    });
  }

  return { ok: reasons.length === 0, reasons };
}

/** Smart Campus contract check: never mutates `existing`. */
export function checkAvailability(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  existing: Booking[]
): AvailabilityResult {
  const { ok, reasons } = evaluate(start, end, now, blocked, existing);
  const duration = end - start;
  const window = `${formatTime(start)}–${formatTime(end)} (${duration} min)`;
  const message = ok
    ? `Available: the ${window} window is free and meets all booking rules.`
    : `Unavailable: the ${window} window cannot be booked (${reasons
        .map((r) => r.code)
        .join(", ")}). See the reasons below.`;

  return { available: ok, reasons, message };
}

/** Legacy shape used by existing UI/tests; same rules, string reasons only. */
export function canBook(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  existing: Booking[]
): ValidationResult {
  const { ok, reasons } = evaluate(start, end, now, blocked, existing);
  return { canBook: ok, reasons: reasons.map((r) => r.message) };
}
