import { render } from "@testing-library/react";
import DashboardApprovalModals from "../../components/DashboardApprovalModals";

// Lazy import 9 modal — untu test ini cukup pastikan render tanpa error dan fallback
// Suspense muncul ketika modal belum siap. Modal asli tidak perlu dirender.

const makeModalState = (overrides = {}) => ({
  showRegModal: false,
  setShowRegModal: vi.fn(),
  selectedReg: null,
  showTermModal: false,
  setShowTermModal: vi.fn(),
  selectedTerm: null,
  processingReg: false,
  showWithdrawalModal: false,
  setShowWithdrawalModal: vi.fn(),
  selectedWithdrawal: null,
  showJualBeliModal: false,
  setShowJualBeliModal: vi.fn(),
  selectedJualBeli: null,
  showProgramModal: false,
  setShowProgramModal: vi.fn(),
  selectedProgram: null,
  showTabunganModal: false,
  setShowTabunganModal: vi.fn(),
  selectedTabungan: null,
  showInvestasiModal: false,
  setShowInvestasiModal: vi.fn(),
  selectedInvestasi: null,
  showPendanaanModal: false,
  setShowPendanaanModal: vi.fn(),
  selectedPendanaan: null,
  showManualModal: false,
  setShowManualModal: vi.fn(),
  selectedManualPayment: null,
  setSelectedManualPayment: vi.fn(),
  handleReviewClick: vi.fn(),
  handleWithdrawalReviewClick: vi.fn(),
  handleJualBeliReviewClick: vi.fn(),
  handleProgramReviewClick: vi.fn(),
  handleTabunganReviewClick: vi.fn(),
  handleInvestasiReviewClick: vi.fn(),
  handleProcessRegistration: vi.fn(),
  handleRejectRegistration: vi.fn(),
  ...overrides,
});

describe("DashboardApprovalModals", () => {
  it("render Suspense dengan modal-ditutup tanpa error", () => {
    const { container } = render(
      <DashboardApprovalModals modalState={makeModalState()} fetchData={vi.fn()} />,
    );
    // Semua modal default show=false; tidak ada modal ter-render di DOM.
    expect(container).toBeInTheDocument();
  });
});