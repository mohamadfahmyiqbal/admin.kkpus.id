import { render, screen } from "@testing-library/react";
import DashboardSavingsSummary from "../../components/DashboardSavingsSummary";

describe("DashboardSavingsSummary", () => {
  it("menampilkan heading Ringkasan Simpanan", () => {
    render(<DashboardSavingsSummary />);
    expect(screen.getByText("Ringkasan Simpanan")).toBeInTheDocument();
  });

  it("menampilkan 4 item simpanan", () => {
    render(<DashboardSavingsSummary loading={false} />);
    expect(screen.getByText("Total Semua")).toBeInTheDocument();
    expect(screen.getByText("Rp 4.820.500.000")).toBeInTheDocument();
    expect(screen.getByText("Pokok")).toBeInTheDocument();
    expect(screen.getByText("Rp 642.000.000")).toBeInTheDocument();
    expect(screen.getByText("Wajib")).toBeInTheDocument();
    expect(screen.getByText("Rp 2.410.250.000")).toBeInTheDocument();
    expect(screen.getByText("Sukarela")).toBeInTheDocument();
    expect(screen.getByText("Rp 1.768.250.000")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardSavingsSummary loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardSavingsSummary loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
