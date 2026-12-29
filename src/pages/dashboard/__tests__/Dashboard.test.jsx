import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "../Dashboard";

const mockUseDashboardData = vi.fn();
const mockUseDashboardModals = vi.fn();

vi.mock("../hooks/useDashboardData.jsx", () => ({
  useDashboardData: () => mockUseDashboardData(),
}));
vi.mock("../hooks/useDashboardModals.jsx", () => ({
  useDashboardModals: () => mockUseDashboardModals(),
}));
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

  it("menyatakan main landmark dengan role='main'", async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    });
  });

  it("menampilkan Alert error ketika ada error", async () => {
    mockUseDashboardData.mockReturnValue({
      ...defaultData,
      error: "Server down",
    });
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Server down");
    });
  });

  it("tidak menampilkan Alert error ketika tidak ada error", async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  it("tombol Coba Lagi memanggil fetchData", async () => {
    mockUseDashboardData.mockReturnValue({
      ...defaultData,
      error: "Server down",
    });
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByText("Coba Lagi")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Coba Lagi"));
    expect(defaultData.fetchData).toHaveBeenCalledTimes(1);
  });

  it("menampilkan tab 'Keanggotaan' di antrian persetujuan", async () => {
    renderDashboard();
    await waitFor(() => {
      expect(screen.getByRole("tab", { name: /Keanggotaan/ })).toBeInTheDocument();
    });
  });
});
