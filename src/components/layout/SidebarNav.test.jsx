import { render as rtlRender, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

// Mock react-icons/fa icons so they render as simple SVGs
vi.mock("react-icons/fa", () => {
  const React = require("react");
  const FaChartPie = () => <svg data-icon="FaChartPie" />;
  const FaUsers = () => <svg data-icon="FaUsers" />;
  const FaWallet = () => <svg data-icon="FaWallet" />;
  const FaShoppingCart = () => <svg data-icon="FaShoppingCart" />;
  const FaHandHoldingUsd = () => <svg data-icon="FaHandHoldingUsd" />;
  const FaPiggyBank = () => <svg data-icon="FaPiggyBank" />;
  const FaChartLine = () => <svg data-icon="FaChartLine" />;
  const FaFileAlt = () => <svg data-icon="FaFileAlt" />;
  const FaCogs = () => <svg data-icon="FaCogs" />;
  const FaUserShield = () => <svg data-icon="FaUserShield" />;
  const FaLockOpen = () => <svg data-icon="FaLockOpen" />;
  return {
    FaChartPie, FaUsers, FaWallet, FaShoppingCart, FaHandHoldingUsd,
    FaPiggyBank, FaChartLine, FaFileAlt, FaCogs, FaUserShield, FaLockOpen,
  };
});

// Mock phosphor-react X icon
vi.mock("phosphor-react", () => {
  const React = require("react");
  const X = () => <svg data-icon="X" />;
  return { X };
});

import SidebarNav from "./SidebarNav";
import { encodePageToken, decodePageToken } from "../../utils/helpers";

const defaultUser = {
  id: 1,
  full_name: "Budi Santoso",
  roles: ["member"],
};

function renderSidebar(props = {}) {
  const user = props.user ?? defaultUser;
  const currentPage = props.currentPage ?? "dashboard";
  const onClose = props.onClose ?? vi.fn();
  const isDesktop = props.isDesktop ?? false;
  const isMobile = props.isMobile ?? true;
  const isSidebarOpen = props.isSidebarOpen ?? true;

  return rtlRender(
    <SidebarNav
      user={user}
      currentPage={currentPage}
      onClose={onClose}
      isDesktop={isDesktop}
      isMobile={isMobile}
      isSidebarOpen={isSidebarOpen}
    />,
  );
}

describe("SidebarNav", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
  });

  it("renders navigation dialog with label in drawer mode", () => {
    renderSidebar();

    expect(screen.getByRole("dialog", { name: "Menu utama" })).toBeInTheDocument();
  });

  it("renders all main menu items in drawer mode", () => {
    renderSidebar();

    // Use getAllByRole and check length > 0 since some names appear in submenus too
    expect(screen.getAllByRole("button", { name: "Dashboard" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Anggota" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Simpanan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Jual Beli" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pinjaman Lunak" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Arisan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tabungan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Investasi Halal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pendanaan Syariah" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Laporan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Konfigurasi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pengaturan" })).toBeInTheDocument();
  });

  it("opens and closes submenu on menu item click", () => {
    renderSidebar();

    const simpananBtn = screen.getByRole("button", { name: "Simpanan" });
    const submenu = simpananBtn.parentElement.querySelector(".sidebar-submenu");

    // Closed by default: no "show" class, aria-expanded false
    expect(submenu).not.toHaveClass("show");
    expect(simpananBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(simpananBtn);
    expect(submenu).toHaveClass("show");
    expect(simpananBtn).toHaveAttribute("aria-expanded", "true");

    // Clicking again closes it
    fireEvent.click(simpananBtn);
    expect(submenu).not.toHaveClass("show");
    expect(simpananBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("navigates to page when submenu item is clicked", () => {
    renderSidebar();

    const simpananBtn = screen.getByRole("button", { name: "Simpanan" });
    fireEvent.click(simpananBtn);

    const reportButtons = screen.getAllByRole("button", { name: "Report" });
    fireEvent.click(reportButtons[0]);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    const navArg = mockNavigate.mock.calls[0][0];
    const decoded = decodePageToken(navArg.replace(/^\//, ""));
    expect(decoded?.page).toBe("simpananReportPage");
  });

  it("calls onClose when navigating on non-desktop", () => {
    const onClose = vi.fn();
    renderSidebar({ onClose });

    const simpananBtn = screen.getByRole("button", { name: "Simpanan" });
    fireEvent.click(simpananBtn);

    const reportButtons = screen.getAllByRole("button", { name: "Report" });
    fireEvent.click(reportButtons[0]);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes drawer on Escape key", () => {
    const onClose = vi.fn();
    renderSidebar({ onClose });

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not close drawer on Escape when isDesktop", () => {
    const onClose = vi.fn();
    renderSidebar({ isDesktop: true, isSidebarOpen: true, onClose });

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows sidebar brand with logo and text", () => {
    renderSidebar();

    expect(screen.getByText("BACKOFFICE")).toBeInTheDocument();
    expect(screen.getByText("PUS System")).toBeInTheDocument();
    expect(screen.getByAltText("Logo KKPUS")).toBeInTheDocument();
  });

  it("renders close button in drawer header", () => {
    const onClose = vi.fn();
    renderSidebar({ onClose });

    const closeBtn = screen.getByRole("button", { name: "Tutup menu" });
    expect(closeBtn).toBeInTheDocument();
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows user profile section at bottom on tablet (not mobile)", () => {
    renderSidebar({ isDesktop: false, isMobile: false, isSidebarOpen: true });

    expect(screen.getByText("Budi Santoso")).toBeInTheDocument();
    expect(screen.getByText("member")).toBeInTheDocument();
  });

  it("hides user profile section on mobile", () => {
    renderSidebar();

    expect(screen.queryByText("Budi Santoso")).not.toBeInTheDocument();
  });

  it("falls back to 'Pengguna' when user has no name", () => {
    renderSidebar({ user: {}, isMobile: false });

    expect(screen.getAllByText("Pengguna").length).toBeGreaterThan(0);
  });

  it("does not crash when user is undefined", () => {
    renderSidebar({ user: undefined });
    expect(screen.getAllByRole("button", { name: "Dashboard" }).length).toBeGreaterThan(0);
  });

  it("marks current page as active in menu", () => {
    renderSidebar({ currentPage: "simpananDashboard" });

    const simpananBtn = screen.getByRole("button", { name: "Simpanan" });
    fireEvent.click(simpananBtn);

    const dashboardButtons = screen.getAllByRole("button", { name: "Dashboard" });
    const activeDashboard = dashboardButtons.find((btn) => btn.hasAttribute("aria-current", "page"));
    expect(activeDashboard).toBeInTheDocument();
  });

  it("navigates to direct page when clicking non-parent menu item", () => {
    renderSidebar();

    const reportsBtn = screen.getByRole("button", { name: "Laporan" });
    fireEvent.click(reportsBtn);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    const navArg = mockNavigate.mock.calls[0][0];
    const decoded = decodePageToken(navArg.replace(/^\//, ""));
    expect(decoded?.page).toBe("reportsPage");
  });
});
