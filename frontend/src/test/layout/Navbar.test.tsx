import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "../../components/layout/Navbar";
import { useAuth } from "../../context/AuthContext";
import { ThemeProvider } from "../../context/ThemeContext";

vi.mock("../../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const setRole = (role: "user" | "admin" | null) =>
  mockedUseAuth.mockReturnValue({
    user: role
      ? { id: "1", name: "Test", email: "t@example.com", role, createdAt: "" }
      : null,
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  });

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>
    </MemoryRouter>,
  );

describe("Navbar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("shows My Bookings to a normal user", () => {
    setRole("user");
    renderNavbar();
    expect(screen.getAllByText("My Bookings").length).toBeGreaterThan(0);
  });

  it("hides My Bookings from an admin and offers the dashboard", () => {
    setRole("admin");
    renderNavbar();
    expect(screen.queryByText("My Bookings")).not.toBeInTheDocument();
    expect(screen.getAllByText("Dashboard").length).toBeGreaterThan(0);
  });

  it("toggles dark mode and remembers it", async () => {
    setRole(null);
    renderNavbar();

    await userEvent.click(
      screen.getAllByRole("button", { name: /switch to dark mode/i })[0],
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});
