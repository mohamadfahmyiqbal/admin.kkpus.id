import { render, screen } from "@testing-library/react";
import DashboardPendanaanSummary from "../../components/DashboardPendanaanSummary";

describe("DashboardPendanaanSummary", () => {
  it("menampilkan heading Ringkasan Pendanaan Syariah", () => {
    render(<DashboardPendanaanSummary />);
    expect(screen.getByText("Ringkasan Pendanaan Syariah")).toBeInTheDocument();
  });

  it("menampilkan 3 item pendanaan", () => {
    render(<DashboardPendanaanSummary loading={false} />);
    expect(screen.getByText("Total Pendanaan Aktif")).toBeInTheDocument();
    expect(screen.getByText("Rp 1.420.000.000")).toBeInTheDocument();
    expect(screen.getByText("Bagi Hasil / Margin")).toBeInTheDocument();
    expect(screen.getByText("Rp 184.600.000")).toBeInTheDocument();
    expect(screen.getByText("Menunggu Persetujuan")).toBeInTheDocument();
    expect(screen.getByText("3 Pengajuan")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardPendanaanSummary loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardPendanaanSummary loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
