import { renderHook, waitFor } from "@testing-library/react";
import { useDashboardData } from "../../hooks/useDashboardData";
import dashboardService from "../../../../utils/api/UDashboard";
import approvalService from "../../../../utils/api/UApproval";
import Swal from "sweetalert2";

vi.mock("../../../../utils/api/UDashboard", () => ({
  __esModule: true,
  default: {
    getAdminDashboardData: vi.fn(),
  },
}));
vi.mock("../../../../utils/api/UApproval", () => ({
  __esModule: true,
  default: {
    getPendingRegistrations: vi.fn(),
  },
}));
vi.mock("../../../../utils/api/socket", () => ({
  getSocket: vi.fn(() => null),
}));
vi.mock("sweetalert2", () => ({
  __esModule: true,
  default: {
    fire: vi.fn(),
  },
}));

const dashboardData = {
  stats: [
    { title: "Total Anggota", value: 100, icon: "Users", color: "primary" },
  ],
  pendingCategorized: {
    simpanan: [{ id: "w1" }],
    jualBeli: [],
    program: [],
    tabungan: [],
    investasi: [],
  },
  notifications: [{ id: 1, title: "n1", body: "b1", time: "x", type: "info" }],
};

describe("useDashboardData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetchData sukses mengisi stats, pendingCategorized, notifications", async () => {
    dashboardService.getAdminDashboardData.mockResolvedValue({
      data: { success: true, data: dashboardData },
    });
    approvalService.getPendingRegistrations.mockResolvedValue({
      data: { success: true, data: [{ id: "r1" }] },
    });

    const { result } = renderHook(() => useDashboardData());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.statsList[0].value).toBe(100);
    expect(result.current.categorizedData.simpanan).toHaveLength(1);
    expect(result.current.totalPending).toBeGreaterThan(0);
    expect(result.current.notifications).toHaveLength(1);
    expect(result.current.error).toBeNull();
  });

  it("fetchData error men-set error dan menampilkan Swal", async () => {
    dashboardService.getAdminDashboardData.mockRejectedValue({
      response: { data: { message: "Server down" } },
    });
    approvalService.getPendingRegistrations.mockResolvedValue({
      data: { success: true, data: [] },
    });

    const { result } = renderHook(() => useDashboardData());

    await waitFor(() => {
      expect(result.current.error).toBe("Server down");
    });
    expect(Swal.fire).toHaveBeenCalled();
  });

  it("fetchData error tanpa message fallback ke pesan default", async () => {
    dashboardService.getAdminDashboardData.mockRejectedValue(new Error("network"));
    approvalService.getPendingRegistrations.mockResolvedValue({
      data: { success: true, data: [] },
    });

    const { result } = renderHook(() => useDashboardData());

    await waitFor(() => {
      expect(result.current.error).toBe("Gagal memuat data dashboard");
    });
  });
});