import { render, screen } from "@testing-library/react";
import DashboardJualBeliSummary from "../../components/DashboardJualBeliSummary";

describe("DashboardJualBeliSummary", () => {
  it("menampilkan heading Ringkasan Jual Beli", () => {
    render(<DashboardJualBeliSummary />);
    expect(screen.getByText("Ringkasan Jual Beli")).toBeInTheDocument();
  });

  it("menampilkan 4 item jual beli", () => {
    render(<DashboardJualBeliSummary loading={false} />);
    expect(screen.getByText("Total Pembiayaan")).toBeInTheDocument();
    expect(screen.getByText("Rp 3.150.000.000")).toBeInTheDocument();
    expect(screen.getByText("Laba Berjalan")).toBeInTheDocument();
    expect(screen.getByText("Rp 412.800.000")).toBeInTheDocument();
    expect(screen.getByText("Total DP Diterima")).toBeInTheDocument();
    expect(screen.getByText("Rp 630.000.000")).toBeInTheDocument();
    expect(screen.getByText("Menunggu Persetujuan")).toBeInTheDocument();
    expect(screen.getByText("7 Pengajuan")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardJualBeliSummary loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardJualBeliSummary loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
