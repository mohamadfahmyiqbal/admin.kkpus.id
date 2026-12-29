import { render, screen } from "@testing-library/react";
import DashboardPinjamanSummary from "../../components/DashboardPinjamanSummary";

describe("DashboardPinjamanSummary", () => {
  it("menampilkan heading Ringkasan Pinjaman", () => {
    render(<DashboardPinjamanSummary />);
    expect(screen.getByText("Ringkasan Pinjaman")).toBeInTheDocument();
  });

  it("menampilkan total pinjaman dan pending approval", () => {
    render(<DashboardPinjamanSummary loading={false} />);
    expect(screen.getByText("Total Pinjaman")).toBeInTheDocument();
    expect(screen.getByText("Rp 1.840.000.000")).toBeInTheDocument();
    expect(screen.getByText("Pending Approval")).toBeInTheDocument();
    expect(screen.getByText("5 Berkas")).toBeInTheDocument();
  });

  it("menampilkan progress lunas dan belum lunas", () => {
    render(<DashboardPinjamanSummary loading={false} />);
    expect(screen.getByText("Lunas (68%)")).toBeInTheDocument();
    expect(screen.getByText("Belum Lunas (32%)")).toBeInTheDocument();
    const progressBars = document.querySelectorAll('.progress-bar');
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardPinjamanSummary loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardPinjamanSummary loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
