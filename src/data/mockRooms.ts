import type { Room } from "../domain/rooms";

export const MOCK_ROOMS: Room[] = [
  {
    id: "r101",
    name: "Room 101 - Seminar",
    location: "Building A, Floor 1",
    capacity: 20,
    equipment: ["Projector", "Whiteboard", "Video conferencing"],
    blocked: false,
    bookings: [[600, 660]],
  },
  {
    id: "r118",
    name: "Room 118 - Lecture Hall",
    location: "Main Building, Floor 1",
    capacity: 60,
    equipment: ["Projector", "Video conferencing"],
    blocked: false,
    bookings: [[720, 840]],
  },
  {
    id: "r210",
    name: "Room 210 - Team Pod",
    location: "Engineering, Floor 2",
    capacity: 4,
    equipment: ["Whiteboard", "Power outlets"],
    blocked: false,
    bookings: [
      [540, 600],
      [780, 840],
    ],
  },
  {
    id: "r302",
    name: "Room 302 - Quiet Study",
    location: "Library, Floor 3",
    capacity: 6,
    equipment: ["Power outlets"],
    blocked: false,
    bookings: [[600, 660]],
  },
  {
    id: "r305",
    name: "Room 305 - Media Lab",
    location: "Library, Floor 3",
    capacity: 8,
    equipment: ["Projector", "Video conferencing", "Power outlets"],
    blocked: true,
    bookings: [],
  },
];
