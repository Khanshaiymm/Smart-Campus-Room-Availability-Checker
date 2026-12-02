import { useState } from "react";
import { parseAttendees } from "../domain/rooms";
import { BASELINE_NOW, formatTime } from "../domain/time";
import { MAX_BOOKING_DURATION } from "../domain/availability";

interface AvailabilityFormProps {
  attendees: number;
  start: number;
  end: number;
  onAttendeesChange: (value: number) => void;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
}

export function AvailabilityForm({
  attendees,
  start,
  end,
  onAttendeesChange,
  onStartChange,
  onEndChange,
}: AvailabilityFormProps) {
  const [attendeesText, setAttendeesText] = useState<string>(String(attendees));
  const attendeesValid = parseAttendees(attendeesText) !== null;
  const duration = end - start;
  const exceedsDurationLimit = duration > MAX_BOOKING_DURATION;

  const handleAttendeesChange = (value: string) => {
    setAttendeesText(value);
    const parsed = parseAttendees(value);
    if (parsed !== null) onAttendeesChange(parsed);
  };

  return (
    <section className="card">
      <h2 className="section-title">Booking request</h2>
      <div className="grid">
        <div className="field">
          <label htmlFor="attendees">Number of Attendees</label>
          <input
            id="attendees"
            type="text"
            inputMode="numeric"
            aria-invalid={!attendeesValid}
            value={attendeesText}
            onChange={(e) => handleAttendeesChange(e.target.value)}
          />
          {attendeesValid ? (
            <span className="hint">Rooms must seat at least this many people.</span>
          ) : (
            <span className="field-error">
              Enter a whole number of attendees, 1 or more. Showing rooms for {attendees}.
            </span>
          )}
        </div>

        <div className="field">
          <label htmlFor="start">Start time</label>
          <input
            id="start"
            type="time"
            value={formatTime(start)}
            onChange={(e) => onStartChange(e.target.value)}
          />
          <span className="hint">Must be later than the fixed time {formatTime(BASELINE_NOW)}.</span>
        </div>

        <div className="field">
          <label htmlFor="end">End time</label>
          <input
            id="end"
            type="time"
            aria-describedby="end-time-feedback"
            aria-invalid={exceedsDurationLimit || undefined}
            value={formatTime(end)}
            onChange={(e) => onEndChange(e.target.value)}
          />
          <span id="end-time-feedback" className={exceedsDurationLimit ? "field-error" : "hint"}>
            {exceedsDurationLimit
              ? `${duration} minutes exceeds the ${MAX_BOOKING_DURATION}-minute limit. Set the end time to ${formatTime(start + MAX_BOOKING_DURATION)} or earlier.`
              : `Duration ${duration} min (maximum ${MAX_BOOKING_DURATION}).`}
          </span>
        </div>
      </div>
    </section>
  );
}
