import type { Booking } from "../domain/availability";
import { formatTime } from "../domain/time";

interface TimelineProps {
  now: number;
  start: number;
  end: number;
  existing: Booking[];
  valid: boolean;
}

export function Timeline({ now, start, end, existing, valid }: TimelineProps) {
  const TOTAL = 1440;
  const pct = (m: number) => `${(m / TOTAL) * 100}%`;

  return (
    <div className="timeline">
      <div className="timeline-label">
        <span>Daily timeline (00:00 → 24:00)</span>
        <span>
          Reference time {formatTime(now)} · Proposed: {formatTime(start)}–{formatTime(end)}
        </span>
      </div>
      <div className="timeline-bar" role="img" aria-label="Daily timeline showing existing and proposed bookings">
        {existing.map(([s, e], i) => (
          <div
            key={i}
            className="timeline-block"
            style={{ left: pct(s), width: `${((e - s) / TOTAL) * 100}%` }}
            title={`Existing ${formatTime(s)}–${formatTime(e)}`}
          />
        ))}
        <div
          className={`timeline-block proposed ${valid ? "" : "invalid"}`}
          style={{ left: pct(start), width: `${((end - start) / TOTAL) * 100}%` }}
          title={`Proposed ${formatTime(start)}–${formatTime(end)}`}
        />
        <div
          className="timeline-now"
          style={{ left: pct(now) }}
          title={`Now ${formatTime(now)}`}
        />
      </div>
      <div className="timeline-ticks">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>24:00</span>
      </div>
    </div>
  );
}
