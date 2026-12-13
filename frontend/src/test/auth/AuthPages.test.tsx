import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAuth } from "../../context/AuthContext";
import Login from "../../pages/auth/Login";
import Register from "../../pages/auth/Register";

vi.mock("../../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

const renderPage = (page: React.ReactNode) =>
  render(<MemoryRouter>{page}</MemoryRouter>);

describe("Login page", () => {
  const login = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: null,
      loading: false,
      login,
      register: vi.fn(),
      logout: vi.fn(),
    });
  });

  it("logs in with valid credentials", async () => {
    const user = userEvent.setup();
    login.mockResolvedValue({
      id: "1",
      name: "Test",
      email: "user@example.com",
      role: "user",
      createdAt: "",
    });

    renderPage(<Login />);

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password/i), "Password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "Password123",
      });
    });
  });

  it("shows an error when login fails", async () => {
    const user = userEvent.setup();
    login.mockRejectedValue({
      response: { data: { message: "Invalid email or password" } },
    });

    renderPage(<Login />);

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password/i), "wrongpass");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText("Invalid email or password"),
    ).toBeInTheDocument();
  });

  it("validates an invalid email", async () => {
    const user = userEvent.setup();

    renderPage(<Login />);

    await user.type(screen.getByLabelText(/email/i), "invalid-email");
    await user.type(screen.getByLabelText(/^password/i), "Password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(screen.getByText(/enter a valid email/i)).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("shows a loading state while logging in", async () => {
    const user = userEvent.setup();
    let resolveLogin!: () => void;

    login.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveLogin = resolve;
        }),
    );

    renderPage(<Login />);

    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password/i), "Password123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByRole("button", { name: /signing in/i }),
    ).toBeDisabled();

    resolveLogin();
  });
});

describe("Register page", () => {
  const register = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseAuth.mockReturnValue({
      user: null,
      loading: false,
      login: vi.fn(),
      register,
      logout: vi.fn(),
    });
  });

  it("registers a new user", async () => {
    const user = userEvent.setup();
    register.mockResolvedValue(undefined);

    renderPage(<Register />);

    await user.type(screen.getByLabelText(/^full name/i), "Darshan");
    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password/i), "Password123");
    await user.type(screen.getByLabelText(/confirm password/i), "Password123");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        name: "Darshan",
        email: "user@example.com",
        password: "Password123",
      });
    });
  });

  it("rejects passwords that do not match", async () => {
    const user = userEvent.setup();

    renderPage(<Register />);

    await user.type(screen.getByLabelText(/^full name/i), "Darshan");
    await user.type(screen.getByLabelText(/email/i), "user@example.com");
    await user.type(screen.getByLabelText(/^password/i), "Password123");
    await user.type(screen.getByLabelText(/confirm password/i), "Different123");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });
});
