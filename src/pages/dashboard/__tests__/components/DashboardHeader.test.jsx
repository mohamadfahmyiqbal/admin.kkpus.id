import { render, screen, fireEvent } from "@testing-library/react";
import DashboardHeader from "../../components/DashboardHeader";

describe("DashboardHeader", () => {
  it("menampilkan judul dan teks sambutan", () => {
    render(<DashboardHeader onOpenLogs={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Panel Ringkasan Admin",
    );
    expect(screen.getByText(/Selamat datang kembali/)).toBeInTheDocument();
  });

  it("tombol Log Aktivitas memanggil onOpenLogs saat diklik", () => {
    const onOpenLogs = vi.fn();
    render(<DashboardHeader onOpenLogs={onOpenLogs} />);
    fireEvent.click(screen.getByRole("button", { name: /Log Aktivitas/i }));
    expect(onOpenLogs).toHaveBeenCalledTimes(1);
  });
});