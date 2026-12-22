import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "../Dashboard";

// Mock hook data dan hook modal agar Dashboard murni diuji (skip-link, role main, alert error)
const mockUseDashboardData = vi.fn();
const mockUseDashboardModals = vi.fn();

vi.mock("../hooks/useDashboardData.jsx", () => ({
  useDashboardData: () => mockUseDashboardData(),
}));
vi.mock("../hooks/useDashboardModals.jsx", () => ({
  useDashboardModals: () => mockUseDashboardModals(),
}));
// Hindari lazy import 9 modal di Dashboard
vi.mock("../components/DashboardApprovalModals.jsx", () => ({
  __esModule: true,
  default: () => null,
}));

const defaultData = {
  loading: false,
  statsList: [{ title: "Total Anggota", value: 10, icon: null, color: "primary" }],
  categorizedData: {
    registration: [{ id: "r1" }],
    simpanan: [],
    jualBeli: [],
    program: [],
    tabungan: [],
    investasi: [],
  },
  totalPending: 0,
  notifications: [],
  error: null,
  fetchData: vi.fn(),
};

const defaultModalState = {
  handleReviewClick: vi.fn(),
  handleWithdrawalReviewClick: vi.fn(),
  handleJualBeliReviewClick: vi.fn(),
  handleProgramReviewClick: vi.fn(),
  handleTabunganReviewClick: vi.fn(),
  handleInvestasiReviewClick: vi.fn(),
  handleProcessRegistration: vi.fn(),
  handleRejectRegistration: vi.fn(),
};

const renderDashboard = () =>
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );

describe("Dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseDashboardData.mockReturnValue(defaultData);
    mockUseDashboardModals.mockReturnValue(defaultModalState);
  });

  it("menampilkan skip link ke #main-content", () => {
    renderDashboard();
    const skipLink = screen.getByText("Lewati ke konten utama");
    expect(skipLink).toHaveAttribute("href", "#main-content");
  });

  it("menyatakan main landmark dengan role='main'", () => {
    renderDashboard();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });

  it("menampilkan Alert error ketika ada error", () => {
    mockUseDashboardData.mockReturnValue({
      ...defaultData,
      error: "Server down",
    });
    renderDashboard();
    expect(screen.getByRole("alert")).toHaveTextContent("Server down");
  });

  it("tidak menampilkan Alert error ketika tidak ada error", () => {
    renderDashboard();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("tombol Coba Lagi memanggil fetchData", () => {
    mockUseDashboardData.mockReturnValue({
      ...defaultData,
      error: "Server down",
    });
    renderDashboard();
    fireEvent.click(screen.getByText("Coba Lagi"));
    expect(defaultData.fetchData).toHaveBeenCalledTimes(1);
  });

  it("menampilkan heading Panel Ringkasan Admin", () => {
    renderDashboard();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Panel Ringkasan Admin",
    );
  });

  it("menampilkan tab 'Keanggotaan' di antrian persetujuan", () => {
    renderDashboard();
    expect(screen.getByRole("tab", { name: /Keanggotaan/ })).toBeInTheDocument();
  });
});