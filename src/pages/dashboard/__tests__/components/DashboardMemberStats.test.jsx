import { render, screen } from "@testing-library/react";
import DashboardMemberStats from "../../components/DashboardMemberStats";

describe("DashboardMemberStats", () => {
  it("menampilkan heading Statistik Anggota", () => {
    render(<DashboardMemberStats />);
    expect(screen.getByText("Statistik Anggota")).toBeInTheDocument();
  });

  it("menampilkan 4 item statistik saat tidak loading", () => {
    render(<DashboardMemberStats loading={false} />);
    expect(screen.getByText("Total Anggota")).toBeInTheDocument();
    expect(screen.getByText("1.284")).toBeInTheDocument();
    expect(screen.getByText("Anggota Aktif")).toBeInTheDocument();
    expect(screen.getByText("1.192")).toBeInTheDocument();
    expect(screen.getByText("Anggota Reguler")).toBeInTheDocument();
    expect(screen.getByText("986")).toBeInTheDocument();
    expect(screen.getByText("Anggota Luar Biasa")).toBeInTheDocument();
    expect(screen.getByText("298")).toBeInTheDocument();
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardMemberStats loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardMemberStats loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });

  it("menampilkan skeleton saat loading", () => {
    const { container } = render(<DashboardMemberStats loading />);
    expect(container.querySelectorAll('[class*="placeholder"]')).toHaveLength(4);
  });
});
