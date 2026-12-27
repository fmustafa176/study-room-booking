import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BookingForm from "@/components/BookingForm";

const rooms = [{ id: "1", name: "Library Room 101", building: "Central Library", capacity: 4, available: true }];

test("booking form shows a validation message for empty input", async () => {
  const onSubmit = jest.fn();
  render(<BookingForm rooms={rooms} onSubmit={onSubmit} />);
  await userEvent.click(screen.getByRole("button", { name: "Book room" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose a study room.");

  await userEvent.selectOptions(screen.getByLabelText("Study room"), "1");
  await userEvent.clear(screen.getByLabelText("Date"));
  await userEvent.click(screen.getByRole("button", { name: "Book room" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose a date.");
  expect(screen.getByLabelText("Date")).toHaveFocus();
  expect(onSubmit).not.toHaveBeenCalled();
});
