import { useMemo, useState } from "react";
import { checkAvailability, type Booking } from "./domain/availability";
import { DEFAULT_FILTERS, filterRooms, type RoomFilters } from "./domain/rooms";
import { BASELINE_NOW, parseTime } from "./domain/time";
import { MOCK_ROOMS } from "./data/mockRooms";
import { AvailabilityForm } from "./components/AvailabilityForm";
import { FilterPanel } from "./components/FilterPanel";
import { RoomList } from "./components/RoomList";
import { Timeline } from "./components/Timeline";
import { BookingsPanel } from "./components/BookingsPanel";
import { ExplainPanel } from "./components/ExplainPanel";

const INITIAL_BOOKINGS: Record<string, Booking[]> = Object.fromEntries(
  MOCK_ROOMS.map((room) => [room.id, room.bookings])
);

const DEFAULT_START = BASELINE_NOW + 30;
const DEFAULT_END = DEFAULT_START + 60;
const MAX_START = 1439;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export default function App() {
  const [filters, setFilters] = useState<RoomFilters>(DEFAULT_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(MOCK_ROOMS[0].id);
  const [bookingsByRoom, setBookingsByRoom] = useState<Record<string, Booking[]>>(INITIAL_BOOKINGS);
  const [start, setStart] = useState<number>(DEFAULT_START);
  const [end, setEnd] = useState<number>(DEFAULT_END);

  const visibleRooms = useMemo(() => filterRooms(MOCK_ROOMS, filters), [filters]);
  const selectedRoom = MOCK_ROOMS.find((room) => room.id === selectedId) ?? null;
  const bookings = selectedRoom ? bookingsByRoom[selectedRoom.id] : [];

  const result = useMemo(
    () =>
      selectedRoom
        ? checkAvailability(start, end, BASELINE_NOW, selectedRoom.blocked, bookings)
        : null,
    [selectedRoom, start, end, bookings]
  );

  const handleFiltersChange = (next: RoomFilters) => {
    setFilters(next);
    setSelectedId((prev) => {
      if (prev === null) return null;
      const stillVisible = filterRooms(MOCK_ROOMS, next).some((room) => room.id === prev);
      return stillVisible ? prev : null;
    });
  };

  const handleStartChange = (value: string) => {
    const parsed = parseTime(value);
    if (parsed !== null) setStart(clamp(parsed, 0, MAX_START));
  };

  const handleEndChange = (value: string) => {
    const parsed = parseTime(value);
    if (parsed !== null) setEnd(clamp(parsed, 1, 1440));
  };

  const handleAddBooking = (roomId: string, booking: Booking) => {
    setBookingsByRoom((prev) => ({
      ...prev,
      [roomId]: [...prev[roomId], booking],
    }));
  };

  const handleRemoveBooking = (roomId: string, index: number) => {
    setBookingsByRoom((prev) => ({
      ...prev,
      [roomId]: prev[roomId].filter((_, i) => i !== index),
    }));
  };

  const handleResetBookings = () => setBookingsByRoom(INITIAL_BOOKINGS);

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>Smart Campus Room Availability Checker</h1>
          <p>Find a free room for your group, then check a time window.</p>
        </header>

        <AvailabilityForm
          attendees={filters.attendees}
          start={start}
          end={end}
          onAttendeesChange={(attendees) => handleFiltersChange({ ...filters, attendees })}
          onStartChange={handleStartChange}
          onEndChange={handleEndChange}
        />

        <FilterPanel filters={filters} onChange={handleFiltersChange} />

        <RoomList
          rooms={visibleRooms}
          selectedId={selectedId}
          attendees={filters.attendees}
          onSelect={setSelectedId}
          onClearFilters={() => handleFiltersChange({ ...filters, equipment: [], status: "all" })}
        />

        {selectedRoom && result ? (
          <>
            <section className="card room-banner" aria-label="Selected room">
              <div className="room-name">
                <span>{selectedRoom.name}</span>
              </div>
              <div className="room-meta">
                Capacity: {selectedRoom.capacity} · {selectedRoom.location}
              </div>
            </section>

            <section
              className={`card result-card ${result.available ? "available" : "unavailable"}`}
              aria-live="polite"
            >
              <div className="result-head">
                <span className="result-summary">
                  {result.available ? "Room is available" : "Room is unavailable"}
                </span>
                <span
                  className={`status-badge ${result.available ? "available" : "unavailable"}`}
                >
                  <span className="dot" />
                  {result.available ? "Available" : "Unavailable"}
                </span>
              </div>

              <p className="contract-message">{result.message}</p>

              {result.available ? null : (
                <ul className="error-list">
                  {result.reasons.map((reason, i) => (
                    <li key={i}>
                      <span className="reason-code">{reason.code}</span>
                      <span>{reason.message}</span>
                    </li>
                  ))}
                </ul>
              )}

              <Timeline
                now={BASELINE_NOW}
                start={start}
                end={end}
                existing={bookings}
                valid={result.available}
              />
            </section>

            <BookingsPanel
              roomName={selectedRoom.name}
              blocked={selectedRoom.blocked}
              bookings={bookings}
              onAdd={(booking) => handleAddBooking(selectedRoom.id, booking)}
              onRemove={(index) => handleRemoveBooking(selectedRoom.id, index)}
              onReset={handleResetBookings}
            />

            <ExplainPanel
              key={`${selectedRoom.id}-${start}-${end}`}
              context={{
                roomLabel: selectedRoom.name,
                startTime: start,
                endTime: end,
                canBook: result.available,
                reasons: result.reasons.map((r) => r.message),
              }}
            />
          </>
        ) : (
          <section className="card" aria-live="polite">
            <p className="hint" style={{ margin: 0 }}>
              Select a room from the list to check its availability.
            </p>
          </section>
        )}

        <p className="footer-note">
          All checks run in your browser. No data leaves this page.
        </p>
      </div>
    </div>
  );
}
