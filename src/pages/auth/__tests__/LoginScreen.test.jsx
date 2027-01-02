/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginScreen from "../LoginScreen";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../../utils/api/UAnggota", () => ({
  default: {
    login: vi.fn(),
  },
}));

const navigateSpy = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigateSpy,
  };
});

vi.mock("../../../context/NotificationContext", () => ({
  useNotification: () => [vi.fn(), vi.fn()],
}));

describe("LoginScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders login form with email and password fields", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    expect(await screen.findByTestId("email-input")).toBeInTheDocument();
    expect(await screen.findByTestId("password-input")).toBeInTheDocument();
    expect(await screen.findByTestId("submit-btn")).toBeInTheDocument();
  });

  it("exposes the login card as a testable surface", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    expect(await screen.findByTestId("login-card")).toBeInTheDocument();
  });

  it("does not expose an unnamed form landmark", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    await screen.findByTestId("email-input");
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });

  it("shows validation error when email is empty", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const emailInput = await screen.findByTestId("email-input");
    fireEvent.change(emailInput, { target: { value: "" } });

    const submitBtn = await screen.findByTestId("submit-btn");
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByTestId("email-input")).toHaveAttribute("aria-invalid", "true");
    });
  });

  it("toggles password visibility when eye button is clicked", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const passwordInput = await screen.findByTestId("password-input");
    const toggleBtn = await screen.findByTestId("password-toggle");

    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("has skip link for keyboard navigation", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const skipLink = screen.getByText("Lewati ke form login");
    expect(skipLink).toHaveAttribute("href", "#login-card");
  });

  it("has proper ARIA labels on form fields", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const emailInput = await screen.findByTestId("email-input");
    expect(emailInput).toHaveAttribute("aria-invalid");
    expect(emailInput).toHaveAttribute("aria-describedby");
  });

  it("focuses email input on mount", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const emailInput = await screen.findByTestId("email-input");
    expect(document.activeElement).toBe(emailInput);
  });

  it("toggles password toggle aria-pressed and aria-label", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const toggleBtn = await screen.findByTestId("password-toggle");

    expect(toggleBtn).toHaveAttribute("aria-pressed", "false");
    expect(toggleBtn).toHaveAttribute("aria-label", "Tampilkan password");

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-pressed", "true");
    expect(toggleBtn).toHaveAttribute("aria-label", "Sembunyikan password");

    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-pressed", "false");
    expect(toggleBtn).toHaveAttribute("aria-label", "Tampilkan password");
  });

  it("has skip link with correct href and text", async () => {
    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    const skipLink = screen.getByText("Lewati ke form login");
    expect(skipLink).toHaveAttribute("href", "#login-card");
    expect(skipLink).toHaveTextContent("Lewati ke form login");
  });

  it("navigates to the dashboard after a successful login", async () => {
    const { default: UAnggota } = await import("../../../utils/api/UAnggota");
    UAnggota.login.mockResolvedValue({
      success: true,
      data: { user: { id: 1, full_name: "Pengawas", email: "pengawas@kkpus.id" } },
    });

    render(
      <MemoryRouter>
        <LoginScreen />
      </MemoryRouter>
    );

    fireEvent.change(await screen.findByTestId("email-input"), {
      target: { value: "pengawas@kkpus.id" },
    });
    fireEvent.change(screen.getByTestId("password-input"), {
      target: { value: "rahasia123" },
    });
    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() =>
      expect(localStorage.getItem("userData")).toContain("pengawas@kkpus.id")
    );
    expect(navigateSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^\/.+/),
      { replace: true }
    );
  });
});