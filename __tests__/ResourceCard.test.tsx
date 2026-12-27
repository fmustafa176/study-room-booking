import { render, screen } from "@testing-library/react";
import ResourceCard from "@/components/ResourceCard";

const room = { id: "1", name: "Library Room 101", building: "Central Library", capacity: 4, available: true };

test("resource card shows whether the room is available", () => {
  const { rerender } = render(<ResourceCard resource={room} />);
  expect(screen.getByRole("link", { name: /Library Room 101/ })).toHaveAttribute("href", "/resources/1");
  expect(screen.getByText("Available")).toBeInTheDocument();

  rerender(<ResourceCard resource={{ ...room, available: false }} />);
  expect(screen.getByText("Unavailable")).toBeInTheDocument();
});
