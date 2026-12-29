import { render, screen } from "@testing-library/react";
import DashboardSavingsDistribution from "../../components/DashboardSavingsDistribution";

describe("DashboardSavingsDistribution", () => {
  it("menampilkan heading Distribusi Transaksi Simpanan", () => {
    render(<DashboardSavingsDistribution />);
    expect(screen.getByText("Distribusi Transaksi Simpanan")).toBeInTheDocument();
  });

  it("menampilkan ringkasan status transaksi", () => {
    render(<DashboardSavingsDistribution loading={false} />);
    expect(screen.getByText("Berhasil: 1.420")).toBeInTheDocument();
    expect(screen.getByText("Menunggu: 18")).toBeInTheDocument();
    expect(screen.getByText("Ditolak: 4")).toBeInTheDocument();
  });

  it("menampilkan breakdown jenis dan tipe transaksi", () => {
    render(<DashboardSavingsDistribution loading={false} />);
    expect(screen.getByText("Berdasarkan Jenis Simpanan")).toBeInTheDocument();
    expect(screen.getByText("Berdasarkan Tipe Transaksi")).toBeInTheDocument();
    expect(screen.getByText("Wajib")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("Sukarela")).toBeInTheDocument();
    expect(screen.getByText("36.7%")).toBeInTheDocument();
    expect(screen.getByText("Pokok")).toBeInTheDocument();
    expect(screen.getByText("13.3%")).toBeInTheDocument();
    expect(screen.getByText("Setoran")).toBeInTheDocument();
    expect(screen.getByText("Pencairan")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardSavingsDistribution loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardSavingsDistribution loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
