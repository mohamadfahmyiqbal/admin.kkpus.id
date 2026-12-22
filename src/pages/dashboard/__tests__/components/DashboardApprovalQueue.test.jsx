import { render, screen } from "@testing-library/react";
import DashboardApprovalQueue from "../../components/DashboardApprovalQueue";

const categorizedData = {
  registration: [{ id: "r1" }, { id: "r2" }],
  simpanan: [{ id: "w1" }],
  jualBeli: [],
  program: [],
  tabungan: [],
  investasi: [],
};

describe("DashboardApprovalQueue", () => {
  it("menampilkan total pending di badge", () => {
    render(
      <DashboardApprovalQueue
        activeTab="registration"
        setActiveTab={vi.fn()}
        categorizedData={categorizedData}
        totalPending={3}
        loading={false}
        handleReviewClick={vi.fn()}
        handleWithdrawalReviewClick={vi.fn()}
        handleJualBeliReviewClick={vi.fn()}
        handleProgramReviewClick={vi.fn()}
        handleTabunganReviewClick={vi.fn()}
        handleInvestasiReviewClick={vi.fn()}
        onSeeAll={vi.fn()}
      />,
    );
    expect(screen.getByText("3 Menunggu")).toBeInTheDocument();
  });

  it("hanya menampilkan tab yang punya data", () => {
    render(
      <DashboardApprovalQueue
        activeTab="registration"
        setActiveTab={vi.fn()}
        categorizedData={categorizedData}
        totalPending={3}
        loading={false}
        handleReviewClick={vi.fn()}
        handleWithdrawalReviewClick={vi.fn()}
        handleJualBeliReviewClick={vi.fn()}
        handleProgramReviewClick={vi.fn()}
        handleTabunganReviewClick={vi.fn()}
        handleInvestasiReviewClick={vi.fn()}
        onSeeAll={vi.fn()}
      />,
    );
    expect(screen.getByRole("tab", { name: /Keanggotaan \(2\)/ })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Simpanan \(1\)/ })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Jual Beli/ })).not.toBeInTheDocument();
  });

  it("menampilkan EmptyState saat totalPending 0 dan tidak loading", () => {
    render(
      <DashboardApprovalQueue
        activeTab="registration"
        setActiveTab={vi.fn()}
        categorizedData={categorizedData}
        totalPending={0}
        loading={false}
        handleReviewClick={vi.fn()}
        handleWithdrawalReviewClick={vi.fn()}
        handleJualBeliReviewClick={vi.fn()}
        handleProgramReviewClick={vi.fn()}
        handleTabunganReviewClick={vi.fn()}
        handleInvestasiReviewClick={vi.fn()}
        onSeeAll={vi.fn()}
      />,
    );
    expect(screen.getByText("Tidak Ada Antrian")).toBeInTheDocument();
  });

  it("tidak menampilkan EmptyState saat loading", () => {
    render(
      <DashboardApprovalQueue
        activeTab="registration"
        setActiveTab={vi.fn()}
        categorizedData={categorizedData}
        totalPending={0}
        loading
        handleReviewClick={vi.fn()}
        handleWithdrawalReviewClick={vi.fn()}
        handleJualBeliReviewClick={vi.fn()}
        handleProgramReviewClick={vi.fn()}
        handleTabunganReviewClick={vi.fn()}
        handleInvestasiReviewClick={vi.fn()}
        onSeeAll={vi.fn()}
      />,
    );
    expect(screen.queryByText("Tidak Ada Antrian")).not.toBeInTheDocument();
  });

  it("menyatakan aria-busy pada Card saat loading", () => {
    const { container } = render(
      <DashboardApprovalQueue
        activeTab="registration"
        setActiveTab={vi.fn()}
        categorizedData={categorizedData}
        totalPending={0}
        loading
        handleReviewClick={vi.fn()}
        handleWithdrawalReviewClick={vi.fn()}
        handleJualBeliReviewClick={vi.fn()}
        handleProgramReviewClick={vi.fn()}
        handleTabunganReviewClick={vi.fn()}
        handleInvestasiReviewClick={vi.fn()}
        onSeeAll={vi.fn()}
      />,
    );
    expect(container.querySelector("[aria-busy='true']")).toBeTruthy();
  });
});