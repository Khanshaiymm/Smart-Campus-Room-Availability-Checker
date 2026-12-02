import type { Room } from "../domain/rooms";

interface RoomListProps {
  rooms: Room[];
  selectedId: string | null;
  attendees: number;
  onSelect: (id: string) => void;
  onClearFilters: () => void;
}

export function RoomList({ rooms, selectedId, attendees, onSelect, onClearFilters }: RoomListProps) {
  if (rooms.length === 0) {
    return (
      <div className="card empty-state" role="status">
        <p className="empty-title">No rooms match these filters</p>
        <p className="hint">
          Try a smaller attendee count or fewer equipment requirements.
        </p>
        <button className="btn" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <section className="card" aria-label="Rooms">
      <h2 className="section-title">
        <span>Rooms for {attendees} {attendees === 1 ? "attendee" : "attendees"}</span>
        <span className="hint">{rooms.length} shown</span>
      </h2>
      <ul className="room-list">
        {rooms.map((room) => {
          const selected = room.id === selectedId;
          return (
            <li key={room.id}>
              <button
                className={`room-option ${selected ? "selected" : ""}`}
                aria-pressed={selected}
                onClick={() => onSelect(room.id)}
              >
                <span className="room-option-main">
                  <span className="room-option-name">{room.name}</span>
                  <span className="hint">
                    {room.location} · Capacity {room.capacity}
                  </span>
                  <span className="hint">{room.equipment.join(", ")}</span>
                </span>
                <span className={`room-status ${room.blocked ? "blocked" : "open"}`}>
                  {room.blocked ? "Blocked" : "Open"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
