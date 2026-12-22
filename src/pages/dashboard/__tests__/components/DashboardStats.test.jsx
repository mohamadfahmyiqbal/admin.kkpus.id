import { render, screen } from "@testing-library/react";
import DashboardStats from "../../components/DashboardStats";

describe("DashboardStats", () => {
  const baseStats = [
    { title: "Total Anggota", value: 100, icon: null, color: "primary" },
    { title: "Total Simpanan", value: 2500000, icon: null, color: "success" },
  ];

  it("menampilkan skeleton saat loading", () => {
    const { container } = render(<DashboardStats stats={baseStats} loading />);
    expect(screen.queryByText("Total Anggota")).not.toBeInTheDocument();
    expect(screen.queryByText("Total Simpanan")).not.toBeInTheDocument();
    expect(container.querySelectorAll('[class*="card-body"]')).toHaveLength(3);
  });

  it("menampilkan statistik saat tidak loading", () => {
    render(<DashboardStats stats={baseStats} loading={false} />);
    expect(screen.getByText("Total Anggota")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("2500000")).toBeInTheDocument();
  });

  it("menampilkan placeholder saat nilai null", () => {
    const statsWithNull = [
      { title: "Total Jual Beli", value: null, icon: null, color: "info" },
    ];
    render(<DashboardStats stats={statsWithNull} loading={false} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(
      <DashboardStats stats={[]} loading />,
    );
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardStats stats={baseStats} loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});