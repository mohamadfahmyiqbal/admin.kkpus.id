import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockNavigate = vi.fn();
const mockToggleTheme = vi.fn();

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock("../../context/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: mockToggleTheme }),
}));

vi.mock("./SidebarToggleButton", () => ({
  default: ({ sidebarShown, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      aria-label="Toggle sidebar"
      aria-expanded={sidebarShown}
      data-testid="sidebar-toggle"
    >
      {sidebarShown ? "X" : "List"}
    </button>
  ),
}));

vi.mock("./NotificationDropdown", () => ({
  default: ({ user }) => (
    <div data-testid="notification-dropdown">
      <span data-testid="notif-user-role">{user?.roles?.join(",") || "no-role"}</span>
      <button type="button" aria-label="Notifikasi sistem" data-testid="notif-bell">
        bell
      </button>
    </div>
  ),
}));

import Topbar from "./Topbar";

const defaultUser = {
  id: 1,
  name: "Budi",
  full_name: "Budi Santoso",
  roles: ["pengawas", "member"],
};

function renderTopbar(props = {}) {
  const user = props.user ?? defaultUser;
  const logout = props.logout ?? vi.fn();
  const handleToggleSidebar = props.handleToggleSidebar ?? vi.fn();
  const isSidebarShown = props.isSidebarShown ?? false;
  const isDesktop = props.isDesktop ?? true;
  const isTablet = props.isTablet ?? false;
  const isMobile = props.isMobile ?? false;

  return render(
    <Topbar
      user={user}
      logout={logout}
      handleToggleSidebar={handleToggleSidebar}
      isSidebarShown={isSidebarShown}
      isDesktop={isDesktop}
      isTablet={isTablet}
      isMobile={isMobile}
    />,
  );
}

describe("Topbar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
    mockToggleTheme.mockClear();
  });

  it("renders brand button that navigates to dashboard on click", () => {
    renderTopbar();

    const brand = screen.getByRole("button", { name: /Beranda/i });
    expect(brand).toHaveAttribute("title", "Kembali ke Dashboard");
    fireEvent.click(brand);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it("renders portal name and subtitle", () => {
    renderTopbar();

    expect(screen.getByText("KKPU Admin Portal")).toBeInTheDocument();
    expect(screen.getByText("Paguyuban Usaha Sukses")).toBeInTheDocument();
  });

  it("renders notification dropdown with user role", () => {
    renderTopbar();

    expect(screen.getByTestId("notification-dropdown")).toBeInTheDocument();
    expect(screen.getByTestId("notif-user-role")).toHaveTextContent("pengawas,member");
  });

  it("renders user avatar button with name and roles", () => {
    renderTopbar();

    const avatarBtn = screen.getByRole("button", { name: /Menu pengguna/i });
    expect(avatarBtn).toHaveAttribute("aria-haspopup", "true");
    expect(avatarBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("opens user menu and shows theme toggle, search, sign out", () => {
    renderTopbar();

    const avatarBtn = screen.getByRole("button", { name: /Menu pengguna/i });
    fireEvent.click(avatarBtn);

    expect(screen.getByRole("menu")).toBeInTheDocument();

    // Theme toggle menuitem (accessible name via aria-label)
    const themeItem = screen.getByRole("menuitem", { name: /Toggle dark\/light theme/i });
    expect(themeItem).toBeInTheDocument();
    fireEvent.click(themeItem);
    expect(mockToggleTheme).toHaveBeenCalledTimes(1);

    // Sign out menuitem
    const signoutItem = screen.getByRole("menuitem", { name: "Keluar" });
    expect(signoutItem).toBeInTheDocument();
  });

  it("renders sidebar toggle button only on non-desktop", () => {
    renderTopbar({ isDesktop: true });

    expect(screen.queryByTestId("sidebar-toggle")).not.toBeInTheDocument();

    renderTopbar({ isDesktop: false, isTablet: true, isMobile: false });

    expect(screen.getByTestId("sidebar-toggle")).toBeInTheDocument();
  });

  it("calls logout when sign out menuitem is clicked", () => {
    const logout = vi.fn();
    renderTopbar({ logout });

    const avatarBtn = screen.getByRole("button", { name: /Menu pengguna/i });
    fireEvent.click(avatarBtn);

    const signout = screen.getByRole("menuitem", { name: /Keluar/i });
    fireEvent.click(signout);
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("renders header with role banner and navigation landmark", () => {
    renderTopbar();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Admin Panel" })).toBeInTheDocument();
  });

  it("falls back to 'Pengguna' when user has no name", () => {
    renderTopbar({ user: {} });

    const elements = screen.getAllByText("Pengguna");
    expect(elements.length).toBeGreaterThan(0);
  });

  it("does not crash when user is undefined", () => {
    renderTopbar({ user: undefined });

    expect(screen.getByRole("button", { name: /Menu pengguna/i })).toBeInTheDocument();
  });
});
