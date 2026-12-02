import type { Booking } from "./availability";

export const EQUIPMENT = [
  "Projector",
  "Whiteboard",
  "Video conferencing",
  "Power outlets",
] as const;

export type Equipment = (typeof EQUIPMENT)[number];

export interface Room {
  id: string;
  name: string;
  location: string;
  capacity: number;
  equipment: Equipment[];
  blocked: boolean;
  bookings: Booking[];
}

export type StatusFilter = "all" | "open";

export interface RoomFilters {
  attendees: number; // the single source of truth for capacity
  equipment: Equipment[]; // every selected item must be present
  status: StatusFilter;
}

export const DEFAULT_FILTERS: RoomFilters = {
  attendees: 1,
  equipment: [],
  status: "all",
};

/** Returns the attendee count for a whole number of 1 or more, otherwise null. */
export function parseAttendees(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return n >= 1 ? n : null;
}

export function filterRooms(rooms: Room[], filters: RoomFilters): Room[] {
  return rooms.filter((room) => {
    if (room.capacity < filters.attendees) return false;
    if (filters.status === "open" && room.blocked) return false;
    return filters.equipment.every((item) => room.equipment.includes(item));
  });
}
