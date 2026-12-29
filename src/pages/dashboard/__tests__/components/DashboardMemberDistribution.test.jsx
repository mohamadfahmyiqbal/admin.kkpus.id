import { render, screen } from "@testing-library/react";
import DashboardMemberDistribution from "../../components/DashboardMemberDistribution";

describe("DashboardMemberDistribution", () => {
  it("menampilkan heading Sebaran Anggota", () => {
    render(<DashboardMemberDistribution />);
    expect(screen.getByText("Sebaran Anggota")).toBeInTheDocument();
  });

  it("menampilkan dua breakdown dengan item dan persentase", () => {
    render(<DashboardMemberDistribution loading={false} />);
    expect(screen.getByText("Berdasarkan Jenis Anggota")).toBeInTheDocument();
    expect(screen.getByText("Status Keaktifan")).toBeInTheDocument();
    expect(screen.getByText("Reguler")).toBeInTheDocument();
    expect(screen.getByText("986 (76.8%)")).toBeInTheDocument();
    expect(screen.getByText("Luar Biasa")).toBeInTheDocument();
    expect(screen.getByText("298 (23.2%)")).toBeInTheDocument();
    expect(screen.getByText("Aktif")).toBeInTheDocument();
    expect(screen.getByText("1192 (92.8%)")).toBeInTheDocument();
    expect(screen.getByText("Menunggu")).toBeInTheDocument();
    expect(screen.getByText("Non-Aktif")).toBeInTheDocument();
  });

  it("menampilkan progress bar", () => {
    render(<DashboardMemberDistribution loading={false} />);
    const progressBars = document.querySelectorAll('.progress-bar');
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it("menyatakan aria-busy saat loading", () => {
    const { container, rerender } = render(<DashboardMemberDistribution loading />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "true");
    rerender(<DashboardMemberDistribution loading={false} />);
    expect(container.firstChild).toHaveAttribute("aria-busy", "false");
  });
});
