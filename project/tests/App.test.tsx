import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "../src/App";

function resultCard(): HTMLElement {
  return screen.getByLabelText("Selected room").nextElementSibling as HTMLElement;
}

function selectRoom(name: RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function setAttendees(value: string) {
  fireEvent.change(screen.getByLabelText("Number of Attendees"), { target: { value } });
}

describe("App integration", () => {
  it("shows the fixed reference time and the default five rooms", () => {
    render(<App />);

    expect(screen.getByText(/Reference time 08:00/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Room 210/ })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Room \d{3}/ })).toHaveLength(5);
  });

  it("rejects a request starting before the fixed reference time (AC1)", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "07:30" } });
    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "08:30" } });

    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();
    expect(within(resultCard()).getByText(/strictly after the current time/)).toBeInTheDocument();
  });

  it("accepts exactly 120 minutes and rejects 121 minutes (AC2)", () => {
    render(<App />);
    selectRoom(/Room 101/);

    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "13:00" } });
    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "15:00" } });
    expect(within(resultCard()).getByText("Room is available")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "15:01" } });
    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();
    expect(within(resultCard()).getByText(/Booking duration is 121 minutes/)).toBeInTheDocument();
  });

  it("explains how to fix a 121-minute request and keeps the existing booking", () => {
    render(<App />);
    const message = "121 minutes exceeds the 120-minute limit. Set the end time to 15:00 or earlier.";
    const endTime = screen.getByLabelText("End time");
    const existingBooking = screen.getByRole("button", { name: "Remove booking 10:00 to 11:00" });

    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "13:00" } });
    fireEvent.change(endTime, { target: { value: "15:01" } });

    expect(endTime).toBeInvalid();
    expect(endTime).toHaveAccessibleDescription(message);
    expect(screen.getByText(message)).toBeVisible();
    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Remove booking/ })).toEqual([existingBooking]);

    fireEvent.change(endTime, { target: { value: "15:00" } });

    expect(endTime).toBeValid();
    expect(screen.queryByText(message)).not.toBeInTheDocument();
    expect(within(resultCard()).getByText("Room is available")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Remove booking/ })).toEqual([existingBooking]);
  });

  it("rejects a 0-minute request in the form and keeps the existing booking (AC2, AC5)", () => {
    render(<App />);
    const existingBooking = screen.getByRole("button", { name: "Remove booking 10:00 to 11:00" });

    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "13:00" } });
    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "13:00" } });

    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();
    expect(within(resultCard()).getByText("Start time must be earlier than end time.")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Remove booking/ })).toEqual([existingBooking]);
  });

  it("reports a blocked room as unavailable when selected (AC3, F3)", () => {
    render(<App />);

    selectRoom(/Room 305/);

    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();
    expect(within(resultCard()).getByText(/currently blocked/)).toBeInTheDocument();
  });

  it("updates the visible room list immediately when attendees increase (F1)", () => {
    render(<App />);

    setAttendees("8");

    expect(screen.queryByRole("button", { name: /Room 210/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Room 302/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Room 305/ })).toBeInTheDocument();
  });

  it("keeps the list unchanged and shows an error for an invalid attendee count (F1)", () => {
    render(<App />);

    setAttendees("0");

    expect(screen.getByText(/Enter a whole number of attendees/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Room 210/ })).toBeInTheDocument();
  });

  it("clears the selected room and its result when attendees exclude it (F1, F5)", () => {
    render(<App />);
    selectRoom(/Room 210/);
    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();

    setAttendees("5");

    expect(screen.queryByRole("button", { name: /Room 210/ })).not.toBeInTheDocument();
    expect(screen.getByText("Select a room from the list to check its availability.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Selected room")).not.toBeInTheDocument();
  });

  it("shows the empty state (F4) and restores the list when filters are cleared", () => {
    render(<App />);

    setAttendees("20");
    fireEvent.click(screen.getByLabelText("Power outlets"));

    expect(screen.getByText("No rooms match these filters")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.queryByText("No rooms match these filters")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Room 101/ })).toBeInTheDocument();
    expect(screen.getByLabelText("Power outlets")).not.toBeChecked();
  });

  it("refreshes the result and uses the selected room's own bookings when switching rooms (F5)", () => {
    render(<App />);

    selectRoom(/Room 101/);
    expect(within(resultCard()).getByText("Room is available")).toBeInTheDocument();

    selectRoom(/Room 210/);
    expect(within(resultCard()).getByText("Room is unavailable")).toBeInTheDocument();
    expect(within(resultCard()).queryByText("Room is available")).not.toBeInTheDocument();
    expect(within(resultCard()).queryByText(/does not conflict/)).not.toBeInTheDocument();
    expect(within(resultCard()).getByText(/overlaps an existing reservation \(09:00-10:00\)/)).toBeInTheDocument();

    selectRoom(/Room 101/);
    expect(within(resultCard()).getByText("Room is available")).toBeInTheDocument();
  });

  it("leaves a room's bookings unchanged after an availability check (AC5)", () => {
    render(<App />);
    selectRoom(/Room 210/);

    const rowsBefore = screen.getAllByRole("button", { name: /Remove booking/ }).length;
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "13:00" } });
    fireEvent.change(screen.getByLabelText("End time"), { target: { value: "14:00" } });

    expect(screen.getAllByRole("button", { name: /Remove booking/ })).toHaveLength(rowsBefore);
  });

  it("clears a stale AI explanation when the room or time window changes", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Explain availability" }));
    expect(await screen.findByText(/Room 101 - Seminar is free/)).toBeInTheDocument();
    expect(screen.getAllByText("AI-generated")).toHaveLength(2);

    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "09:00" } });

    expect(screen.queryByText(/Room 101 - Seminar is free/)).not.toBeInTheDocument();

    selectRoom(/Room 210/);

    expect(screen.queryByText(/Room 101 - Seminar is free/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Room 210 - Team Pod cannot be booked/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Explain availability" }));
    expect(await screen.findByText(/Room 210 - Team Pod cannot be booked/)).toBeInTheDocument();
   });
});
