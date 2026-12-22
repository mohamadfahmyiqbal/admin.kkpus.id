import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import DashboardNotificationsCard from "../../components/DashboardNotificationsCard";

const notifications = [
  { id: 1, title: "Pendaftaran baru", body: "Ibu Guru", time: "10 menit lalu", type: "warning" },
  { id: 2, title: "Pengajuan simpanan", body: "Anak", time: "2 jam lalu", type: "info" },
];

describe("DashboardNotificationsCard", () => {
  it("menampilkan empty state saat tidak ada notifikasi", () => {
    render(<DashboardNotificationsCard notifications={[]} onOpenNotifications={vi.fn()} />);
    expect(screen.getByText("Tidak ada notifikasi")).toBeInTheDocument();
    expect(screen.getByText("Buka Semua Notifikasi")).toBeInTheDocument();
    expect(screen.getByText("Semua notifikasi Anda telah dibaca")).toBeInTheDocument();
  });

  it("menampilkan ikon pada empty state", () => {
    render(<DashboardNotificationsCard notifications={[]} onOpenNotifications={vi.fn()} />);
    const emptyIcon = document.querySelector(".dashboard-notif-card-empty-icon");
    expect(emptyIcon).toBeInTheDocument();
  });

  it("menampilkan setiap notifikasi dengan title dan body", () => {
    render(<DashboardNotificationsCard notifications={notifications} onOpenNotifications={vi.fn()} />);
    expect(screen.getByText("Pendaftaran baru")).toBeInTheDocument();
    expect(screen.getByText("Ibu Guru")).toBeInTheDocument();
    expect(screen.getByText("Pengajuan simpanan")).toBeInTheDocument();
    expect(screen.getByText("Anak")).toBeInTheDocument();
  });

  it("ListGroup punya aria-label aksesibel", () => {
    render(<DashboardNotificationsCard notifications={notifications} onOpenNotifications={vi.fn()} />);
    expect(screen.getByLabelText("Daftar notifikasi sistem")).toBeInTheDocument();
  });

  it("tombol Buka Semua Notifikasi memanggil onOpenNotifications", () => {
    const onOpenNotifications = vi.fn();
    render(<DashboardNotificationsCard notifications={notifications} onOpenNotifications={onOpenNotifications} />);
    fireEvent.click(screen.getByText("Buka Semua Notifikasi"));
    expect(onOpenNotifications).toHaveBeenCalledTimes(1);
  });

  it("menurunkan jenis badge yang tidak valid ke primary", () => {
    const invalidType = [{ id: 3, title: "T", body: "B", time: "x", type: "bogus" }];
    const { container } = render(
      <DashboardNotificationsCard notifications={invalidType} onOpenNotifications={vi.fn()} />,
    );
    const badge = container.querySelector(".dashboard-notif-card-badge");
    expect(badge).toHaveClass("bg-primary");
  });

  it("Card punya landmark region dengan aria-label", () => {
    render(<DashboardNotificationsCard notifications={[]} onOpenNotifications={vi.fn()} />);
    const card = screen.getByRole("region", { name: "Notifikasi Sistem" });
    expect(card).toBeInTheDocument();
  });

  it("badge menampilkan nama tipe notifikasi dalam bahasa Indonesia untuk aksesibilitas warna", () => {
    render(
      <DashboardNotificationsCard
        notifications={[{ id: 1, title: "T", body: "B", time: "x", type: "warning" }]}
        onOpenNotifications={vi.fn()}
      />
    );
    const badge = screen.getByLabelText("Peringatan");
    expect(badge).toBeInTheDocument();
  });

  it("tombol Buka Semua Notifikasi punya target sentuh minimal 44px", () => {
    render(<DashboardNotificationsCard notifications={[]} onOpenNotifications={vi.fn()} />);
    const btn = screen.getByText("Buka Semua Notifikasi");
    expect(btn).toHaveStyle("min-height: 44px");
  });

  it("tombol footer berwarna emas sesuai design system", () => {
    render(<DashboardNotificationsCard notifications={[]} onOpenNotifications={vi.fn()} />);
    const btn = screen.getByText("Buka Semua Notifikasi");
    expect(btn).toHaveClass("dashboard-notif-card-footer-btn");
  });

  it("title yang terpotong memiliki atribut title untuk baca penuh", () => {
    const longTitle = "Pendaftaran baru anggota koperasi yang sangat panjang";
    render(
      <DashboardNotificationsCard
        notifications={[{ id: 1, title: longTitle, body: "B", time: "x", type: "info" }]}
        onOpenNotifications={vi.fn()}
      />
    );
    const heading = screen.getByText(longTitle);
    expect(heading).toHaveAttribute("title", longTitle);
  });

  it("body yang terpotong memiliki atribut title untuk baca penuh", () => {
    const longBody = "Isi notifikasi yang sangat panjang dan perlu dibaca sepenuhnya";
    render(
      <DashboardNotificationsCard
        notifications={[{ id: 1, title: "T", body: longBody, time: "x", type: "info" }]}
        onOpenNotifications={vi.fn()}
      />
    );
    const paragraph = screen.getByText(longBody);
    expect(paragraph).toHaveAttribute("title", longBody);
  });
});
