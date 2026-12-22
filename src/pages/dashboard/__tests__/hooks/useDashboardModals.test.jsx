import { renderHook, act } from "@testing-library/react";
import { useDashboardModals } from "../../hooks/useDashboardModals";
import approvalService from "../../../../utils/api/UApproval";
import Swal from "sweetalert2";

vi.mock("../../../../utils/api/UApproval", () => ({
  __esModule: true,
  default: {
    processRegistrationApproval: vi.fn(),
    processTerminationApproval: vi.fn(),
  },
}));
vi.mock("sweetalert2", () => ({
  __esModule: true,
  default: {
    fire: vi.fn(),
    showLoading: vi.fn(),
  },
}));

describe("useDashboardModals", () => {
  const fetchData = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("handleReviewClick membuka modal registration untuk item TERIMA_REGISTRATION", () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    act(() => result.current.handleReviewClick({ type: "REGISTRATION", id: "r1" }));
    expect(result.current.showRegModal).toBe(true);
    expect(result.current.selectedReg).toEqual({ type: "REGISTRATION", id: "r1" });
  });

  it("handleReviewClick membuka modal termination untuk type TERMINATION", () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    act(() => result.current.handleReviewClick({ type: "TERMINATION", id: "t1" }));
    expect(result.current.showTermModal).toBe(true);
    expect(result.current.selectedTerm).toEqual({ type: "TERMINATION", id: "t1" });
  });

  it("handleReviewClick membuka modal manual payment untuk item is_manual_payment", () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    act(() => result.current.handleReviewClick({ is_manual_payment: true, id: "m1" }));
    expect(result.current.showManualModal).toBe(true);
    expect(result.current.selectedManualPayment).toEqual({ is_manual_payment: true, id: "m1" });
  });

  it("handleWithdrawalReviewClick membuka modal withdrawal", () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    act(() => result.current.handleWithdrawalReviewClick({ id: "w1" }));
    expect(result.current.showWithdrawalModal).toBe(true);
    expect(result.current.selectedWithdrawal).toEqual({ id: "w1" });
  });

  it("handleProcessRegistration menolak id kosong tanpa memanggil service", async () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    await act(async () => {
      await result.current.handleProcessRegistration("", "step1", "");
    });
    expect(approvalService.processRegistrationApproval).not.toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith("Error", "ID tidak valid", "error");
  });

  it("handleProcessRegistration menolak stepId kosong", async () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    await act(async () => {
      await result.current.handleProcessRegistration("r1", "", "");
    });
    expect(approvalService.processRegistrationApproval).not.toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith("Error", "Step ID tidak valid", "error");
  });

  it("handleProcessRegistration menolak notes > 500 karakter", async () => {
    const { result } = renderHook(() => useDashboardModals(fetchData));
    const longNotes = "a".repeat(501);
    await act(async () => {
      await result.current.handleProcessRegistration("r1", "step1", longNotes);
    });
    expect(approvalService.processRegistrationApproval).not.toHaveBeenCalled();
    expect(Swal.fire).toHaveBeenCalledWith("Error", "Catatan maksimal 500 karakter", "error");
  });

  it("handleProcessRegistration memanggil service sukses lalu fetchData dan tutup modal", async () => {
    approvalService.processRegistrationApproval.mockResolvedValue({ data: { success: true } });
    const { result } = renderHook(() => useDashboardModals(fetchData));

    await act(async () => {
      await result.current.handleProcessRegistration("r1", "step1", "");
    });

    expect(approvalService.processRegistrationApproval).toHaveBeenCalledWith("r1", {
      action: "approve",
      step_id: "step1",
      notes: "Disetujui",
    });
    expect(fetchData).toHaveBeenCalled();
  });
});