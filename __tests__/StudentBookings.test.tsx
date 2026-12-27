import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StudentBookings } from "@/components/BookingsDashboard";

jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("resourceId=1") }));

const json = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body }) as Response;

test("new booking appears immediately and is rolled back on 409", async () => {
  const message = "This time slot overlaps an existing booking.";
  let answerPost: (res: Response) => void = () => {};
  global.fetch = jest.fn((url, init) => {
    if (init?.method === "POST") return new Promise<Response>((resolve) => { answerPost = resolve; });
    if (url === "/api/bookings") return Promise.resolve(json(200, { data: [] }));
    const room = { id: "1", name: "Library Room 101", building: "Central Library", capacity: 4, available: true };
    return Promise.resolve(json(200, { data: [room], meta: {} }));
  }) as typeof fetch;

  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  render(<QueryClientProvider client={client}><StudentBookings /></QueryClientProvider>);
  await screen.findByText(/no bookings yet/);

  fireEvent.change(await screen.findByLabelText("Start"), { target: { value: "2030-01-01T10:00" } });
  fireEvent.change(screen.getByLabelText("End"), { target: { value: "2030-01-01T11:00" } });
  fireEvent.click(screen.getByRole("button", { name: "Book room" }));

  // The API has not answered yet, but the booking is already listed.
  expect(await screen.findByRole("list", { name: "My bookings" })).toHaveTextContent("Library Room 101");

  answerPost(json(409, { error: { message } }));
  expect(await screen.findByRole("alert")).toHaveTextContent(message);
  await waitFor(() => expect(screen.queryByRole("list", { name: "My bookings" })).not.toBeInTheDocument());
});
