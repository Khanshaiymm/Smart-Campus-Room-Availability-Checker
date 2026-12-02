import { MOCK_ROOMS } from "../src/data/mockRooms";
import { DEFAULT_FILTERS, filterRooms, parseAttendees, type RoomFilters } from "../src/domain/rooms";

const idsFor = (filters: Partial<RoomFilters>) =>
  filterRooms(MOCK_ROOMS, { ...DEFAULT_FILTERS, ...filters }).map((room) => room.id).sort();

describe("room filtering by attendees (F1)", () => {
  it("includes a room whose capacity exactly matches the attendee count", () => {
    expect(idsFor({ attendees: 6 })).toContain("r302");
  });

  it("excludes rooms whose capacity is below the attendee count", () => {
    const ids = idsFor({ attendees: 7 });

    expect(ids).not.toContain("r302");
    expect(ids).toContain("r305");
  });

  it("shrinks the visible list as the attendee count increases", () => {
    expect(idsFor({ attendees: 1 })).toHaveLength(5);
    expect(idsFor({ attendees: 8 })).toEqual(["r101", "r118", "r305"]);
  });

  it("accepts only whole numbers of 1 or more as attendee counts", () => {
    expect(parseAttendees("4")).toBe(4);
    expect(parseAttendees("0")).toBeNull();
    expect(parseAttendees("-2")).toBeNull();
    expect(parseAttendees("2.5")).toBeNull();
    expect(parseAttendees("")).toBeNull();
  });
});

describe("room filtering by equipment and status (F2-F4)", () => {
  it("includes a room that has every selected equipment item", () => {
    expect(idsFor({ equipment: ["Projector", "Whiteboard", "Video conferencing"] })).toEqual(["r101"]);
  });

  it("excludes a room missing one of the selected equipment items", () => {
    const ids = idsFor({ equipment: ["Projector", "Power outlets"] });

    expect(ids).toEqual(["r305"]);
    expect(ids).not.toContain("r101");
  });

  it("hides blocked rooms when the status filter is open only (F3)", () => {
    const ids = idsFor({ status: "open" });

    expect(ids).not.toContain("r305");
    expect(ids).toContain("r101");
  });

  it("returns an empty list when no room satisfies every filter (F4)", () => {
    expect(idsFor({ attendees: 20, equipment: ["Power outlets"] })).toEqual([]);
  });
});
