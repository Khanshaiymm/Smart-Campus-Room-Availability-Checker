import { useState } from "react";
import { checkAvailability, type Booking } from "../domain/availability";
import { BASELINE_NOW, formatTime, parseTime } from "../domain/time";

interface BookingsPanelProps {
  roomName: string;
  blocked: boolean;
  bookings: Booking[];
  onAdd: (booking: Booking) => void;
  onRemove: (index: number) => void;
  onReset: () => void;
}

export function BookingsPanel({ roomName, blocked, bookings, onAdd, onRemove, onReset }: BookingsPanelProps) {
  const [newStartInput, setNewStartInput] = useState<string>("11:00");
  const [newEndInput, setNewEndInput] = useState<string>("12:00");
  const [addError, setAddError] = useState<string>("");

  const handleAdd = () => {
    setAddError("");
    const ns = parseTime(newStartInput);
    const ne = parseTime(newEndInput);
    if (ns === null || ne === null) {
      setAddError("Enter valid times as HH:MM.");
      return;
    }
    // Fix F1: a new booking must satisfy the same rules (AC1–AC4) as an availability check.
    // checkAvailability only reads `bookings`, so the stored data is never mutated here (AC5).
    const check = checkAvailability(ns, ne, BASELINE_NOW, blocked, bookings);
    if (!check.available) {
      setAddError(check.reasons.map((r) => r.message).join(" "));
      return;
    }
    onAdd([ns, ne]);
  };

  return (
    <section className="card">
      <h2 className="section-title">
        <span>Existing bookings · {roomName}</span>
        <button className="reset-link" onClick={onReset}>
          Reset bookings
        </button>
      </h2>

      {bookings.length === 0 ? (
        <p className="hint" style={{ margin: 0 }}>
          No existing reservations for this room.
        </p>
      ) : (
        <div className="bookings-list">
          {bookings.map(([s, e], i) => (
            <div className="booking-row" key={`${s}-${e}-${i}`}>
              <span className="time">
                {formatTime(s)} – {formatTime(e)}
              </span>
              <button
                className="remove-btn"
                onClick={() => onRemove(i)}
                aria-label={`Remove booking ${formatTime(s)} to ${formatTime(e)}`}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="add-row">
        <input
          type="time"
          aria-label="New booking start"
          value={newStartInput}
          onChange={(e) => setNewStartInput(e.target.value)}
        />
        <input
          type="time"
          aria-label="New booking end"
          value={newEndInput}
          onChange={(e) => setNewEndInput(e.target.value)}
        />
        <button className="btn btn-primary" onClick={handleAdd}>
          Add booking
        </button>
      </div>
      {addError && (
        <ul className="error-list" style={{ marginTop: 10 }}>
          <li>
            <span aria-hidden="true">⚠</span>
            <span>{addError}</span>
          </li>
        </ul>
      )}
    </section>
  );
}
