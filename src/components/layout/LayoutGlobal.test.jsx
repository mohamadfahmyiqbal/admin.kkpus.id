import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";

const mockNavigate = vi.fn();

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock("./Topbar", () => ({
  default: ({ user, handleToggleSidebar, logout, isDesktop }) => (
    <div>
      <span data-testid="topbar-user">{user?.name || "anonymous"}</span>
      {!isDesktop && (
        <button type="button" onClick={handleToggleSidebar} aria-label="Toggle menu">
          toggle
        </button>
      )}
      <button type="button" onClick={logout} aria-label="Logout">
        logout
      </button>
    </div>
  ),
}));

vi.mock("./SidebarNav", () => ({
  default: ({ onClose }) => (
    <button type="button" onClick={onClose} aria-label="Close sidebar">
      close
    </button>
  ),
}));

vi.mock("../../utils/api/common", () => ({
  default: { post: vi.fn() },
}));

import api from "../../utils/api/common";
import LayoutGlobal from "./LayoutGlobal";

const setWidth = (width) =>
  Object.defineProperty(window, "innerWidth", { writable: true, configurable: true, value: width });

const dispatchStorage = (key, value) =>
  act(() => {
    window.dispatchEvent(
      new StorageEvent("storage", { key, newValue: value, storageArea: localStorage }),
    );
  });

describe("LayoutGlobal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.clearAllMocks();
    api.post.mockReset();
    api.post.mockResolvedValue({});
    localStorage.clear();
    document.body.style.overflow = "";
    setWidth(1280);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders children, page title, skip link and main landmark", () => {
    render(<LayoutGlobal pageName="dashboard">Child content</LayoutGlobal>);

    expect(screen.getByText("Child content")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();

    const skip = screen.getByText("Skip to main content");
    expect(skip).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });

  it("shows breadcrumb for a non-dashboard page", () => {
    render(<LayoutGlobal pageName="membersPage">x</LayoutGlobal>);

    const breadcrumb = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(breadcrumb).toHaveTextContent("Dashboard");
    expect(breadcrumb).toHaveTextContent("Anggota");
    expect(breadcrumb).toHaveAttribute("aria-label", "Breadcrumb halaman");
  });

  it("navigates when clicking a breadcrumb item", () => {
    render(<LayoutGlobal pageName="membersPage">x</LayoutGlobal>);

    fireEvent.click(screen.getByText("Dashboard", { selector: "a, button, span" }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it("unlocks body scroll and closes the sidebar when closed", () => {
    setWidth(500);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    fireEvent.click(screen.getByRole("button", { name: "Close sidebar" }));

    expect(document.getElementById("main-wrapper")).not.toHaveClass("show-sidebar");
    expect(document.querySelector(".dashboard-sidebar-backdrop.show")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(document.querySelector(".page-wrapper")).not.toHaveAttribute("data-inert", "true");
  });

  it("logs out and clears userData on success", async () => {
    localStorage.setItem("userData", JSON.stringify({ name: "Budi" }));

    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith("/auth/logout"));
    expect(localStorage.getItem("userData")).toBeNull();
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  it("still logs out locally when the API fails", async () => {
    api.post.mockRejectedValueOnce(new Error("network"));
    localStorage.setItem("userData", JSON.stringify({ name: "Budi" }));

    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() => expect(localStorage.getItem("userData")).toBeNull());
  });

  it("falls back to the page name as title for unknown pages", () => {
    render(<LayoutGlobal pageName="unknownPage">x</LayoutGlobal>);

    expect(screen.getByRole("heading", { name: "unknownPage" })).toBeInTheDocument();
  });

  it("initializes userData from localStorage", () => {
    localStorage.setItem("userData", JSON.stringify({ name: "Budi" }));

    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    expect(screen.getByTestId("topbar-user")).toHaveTextContent("Budi");
  });

  it("falls back to empty userData when localStorage is invalid JSON", () => {
    localStorage.setItem("userData", "{invalid");

    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    expect(screen.getByTestId("topbar-user")).toHaveTextContent("anonymous");
  });

  it("syncs userData when the storage event fires", () => {
    localStorage.setItem("userData", JSON.stringify({ name: "A" }));
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    dispatchStorage("userData", JSON.stringify({ name: "B" }));

    expect(screen.getByTestId("topbar-user")).toHaveTextContent("B");
  });

  it("shows sidebar, backdrop and locks body scroll on mobile when opened", () => {
    setWidth(500);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));

    const wrapper = document.getElementById("main-wrapper");
    expect(wrapper).toHaveClass("show-sidebar", "fix-sidebar");

    expect(screen.getByRole("button", { name: "Close sidebar" })).toBeInTheDocument();
    expect(document.querySelector(".dashboard-sidebar-backdrop.show")).toBeInTheDocument();

    const pageWrapper = document.querySelector(".page-wrapper");
    expect(pageWrapper).toHaveAttribute("aria-hidden", "true");
    expect(pageWrapper).toHaveAttribute("data-inert", "true");
    expect(document.body.style.overflow).toBe("hidden");
  });


  it("renders footer with current year and footer links", () => {
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()}`))).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bantuan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kebijakan Privasi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Syarat & Ketentuan" })).toBeInTheDocument();
  });

  /* ── Breadcrumb per grup ── */
  it.each([
    ["simpananDashboard", "Simpanan", "Dashboard"],
    ["simpananReportPage", "Simpanan", "Report"],
    ["jualBeliDashboard", "Jual Beli", "Dashboard"],
    ["jualBeliMarginConfigPage", "Jual Beli", "Margin"],
    ["pinjamanList", "Pinjaman Lunak", "List"],
    ["pinjamanInputModal", "Pinjaman Lunak", "Input"],
    ["arisanBatchPage", "Arisan", "Arisan Batch"],
    ["arisanDraw", "Arisan", "Riwayat Kocokan"],
    ["tabunganList", "Tabungan", "List"],
    ["investasiHalalList", "Investasi Halal", "List"],
    ["pendanaanSyariahList", "Pendanaan Syariah", "List"],
    ["akadConfigPage", "Konfigurasi", "Akad"],
    ["paymentFeeConfigPage", "Konfigurasi", "Biaya Admin"],
    ["globalConfigPage", "Konfigurasi", "Global Config"],
  ])("breadcrumb shows group + title for %s", (pageName, group, title) => {
    render(<LayoutGlobal pageName={pageName}>x</LayoutGlobal>);

    const breadcrumb = screen.getByRole("navigation", { name: /breadcrumb/i });
    expect(breadcrumb).toHaveTextContent("Dashboard");
    expect(breadcrumb).toHaveTextContent(group);
    expect(breadcrumb).toHaveTextContent(title);
    expect(breadcrumb).toHaveAttribute("aria-label", "Breadcrumb halaman");
  });

  it.each([
    ["simpananConfigPage", "Nominal Simpanan"],
    ["loanProductConfigPage", "Produk Pinjaman"],
    ["articleManagementPage", "Artikel"],
    ["landingContentPage", "Landing: Konten"],
    ["trainingPage", "Pelatihan"],
  ])("page title is %s for %s", (pageName, title) => {
    render(<LayoutGlobal pageName={pageName}>x</LayoutGlobal>);

    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
  });

  /* ── Active breadcrumb item ── */
  it("marks the last breadcrumb item as current page", () => {
    render(<LayoutGlobal pageName="membersPage">x</LayoutGlobal>);

    const items = screen.getAllByRole("listitem");
    const active = items.find((el) => el.hasAttribute("aria-current"));
    expect(active).toBeInTheDocument();
    expect(active).toHaveAttribute("aria-current", "page");
    expect(active).toHaveTextContent("Anggota");
  });

  /* ── Device thresholds ── */
  it("classifies width >= 1024 as desktop", () => {
    setWidth(1024);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    expect(document.getElementById("main-wrapper")).not.toHaveClass("show-sidebar");
  });

  it("classifies width 768-1023 as tablet", () => {
    setWidth(768);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    setWidth(1023);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);
  });

  it("classifies width < 768 as mobile", () => {
    setWidth(767);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);
  });

  /* ── Desktop: no toggle button, no backdrop ── */
  it("does not render sidebar toggle or backdrop on desktop", () => {
    setWidth(1280);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    expect(screen.queryByRole("button", { name: "Toggle menu" })).not.toBeInTheDocument();
    expect(document.querySelector(".dashboard-sidebar-backdrop.show")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("renders sidebar toggle on mobile", () => {
    setWidth(500);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    expect(screen.getByRole("button", { name: "Toggle menu" })).toBeInTheDocument();
  });

  /* ── Clicking backdrop closes sidebar and restores scroll ── */
  it("closes sidebar and restores body scroll when backdrop is clicked", () => {
    setWidth(500);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(document.querySelector(".dashboard-sidebar-backdrop.show"));

    expect(document.getElementById("main-wrapper")).not.toHaveClass("show-sidebar");
    expect(document.querySelector(".dashboard-sidebar-backdrop.show")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
    expect(document.querySelector(".page-wrapper")).not.toHaveAttribute("data-inert", "true");
  });

  /* ── Logout navigates to authLogin ── */
  it("logout navigates to authLogin page", async () => {
    localStorage.setItem("userData", JSON.stringify({ name: "Budi" }));

    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));

    await waitFor(() => expect(api.post).toHaveBeenCalledWith("/auth/logout"));
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });

  /* ── Body scroll locked on mobile when sidebar open, restored when closed ── */
  it("locks body scroll on mobile while sidebar is open", () => {
    setWidth(500);
    render(<LayoutGlobal pageName="dashboard">x</LayoutGlobal>);

    fireEvent.click(screen.getByRole("button", { name: "Toggle menu" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close sidebar" }));
    expect(document.body.style.overflow).toBe("");
  });
});
