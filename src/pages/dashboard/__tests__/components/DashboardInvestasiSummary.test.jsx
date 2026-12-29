import { render, screen } from "@testing-library/react";
import DashboardInvestasiSummary from "../../components/DashboardInvestasiSummary";

describe("DashboardInvestasiSummary", () => {
  it("menampilkan heading Ringkasan Investasi Halal", () => {
    render(<DashboardInvestasiSummary />);
    expect(screen.getByText("Ringkasan Investasi Halal")).toBeInTheDocument();
  });

  it("menampilkan 3 item investasi", () => {
    render(<DashboardInvestasiSummary loading={false} />);
    expect(screen.getByText("Total Investasi")).toBeInTheDocument();
    expect(screen.getByText("Rp 2.650.000.000")).toBeInTheDocument();
    expect(screen.getByText("Pembiayaan Aktif")).toBeInTheDocument();
    expect(screen.getByText("18 Proyek")).toBeInTheDocument();
    expect(screen.getByText("Sukuk")).toBeInTheDocument();
    expect(screen.getByText("Rp 950.000.000")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardInvestasiSummary loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardInvestasiSummary loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
