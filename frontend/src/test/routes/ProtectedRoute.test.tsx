import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuth } from "../../context/AuthContext";
import ProtectedRoute from "../../routes/ProtectedRoute";

vi.mock("../../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const makeUser = (role: "user" | "admin") => ({
  id: "1",
  name: "Test",
  email: "test@example.com",
  role,
  createdAt: "",
});

const setAuth = (user: ReturnType<typeof makeUser> | null, loading = false) =>
  mockedUseAuth.mockReturnValue({
    user,
    loading,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  });

const renderBookings = () =>
  render(
    <MemoryRouter initialEntries={["/bookings"]}>
      <Routes>
        <Route
          path="/bookings"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <p>Bookings page</p>
            </ProtectedRoute>
          }
        />
        <Route path="/admin" element={<p>Admin page</p>} />
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/events" element={<p>Events page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows the page to a normal user", () => {
    setAuth(makeUser("user"));
    renderBookings();
    expect(screen.getByText("Bookings page")).toBeInTheDocument();
  });

  it("redirects an admin away from My Bookings", () => {
    setAuth(makeUser("admin"));
    renderBookings();
    expect(screen.getByText("Admin page")).toBeInTheDocument();
    expect(screen.queryByText("Bookings page")).not.toBeInTheDocument();
  });

  it("redirects a visitor to login", () => {
    setAuth(null);
    renderBookings();
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("waits for the session to load instead of redirecting", () => {
    setAuth(null, true);
    renderBookings();
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
  });
});
