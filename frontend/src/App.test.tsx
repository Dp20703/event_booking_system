import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

vi.mock("./services/event.service", () => ({
  eventService: { getEvents: vi.fn().mockResolvedValue([]) },
}));

describe("App", () => {
  it("renders the events page at /events", async () => {
    render(
      <MemoryRouter initialEntries={["/events"]}>
        <ThemeProvider>
          <AuthProvider>
            <App />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(
      await screen.findByText("Find Your Next Unforgettable Event"),
    ).toBeInTheDocument();
  });
});
