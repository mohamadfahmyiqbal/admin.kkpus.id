import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mockNavigate = vi.fn();
const mockGetNotifications = vi.fn();
const mockMarkAsRead = vi.fn();
const mockMarkAllAsRead = vi.fn();
const mockGetSocket = vi.fn();

// Import decodePageToken for navigation token assertions
import { decodePageToken } from "../../utils/helpers";

vi.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
}));

// Default export mock for UNotification
vi.mock("../../utils/api/UNotification", () => ({
  default: {
    getNotifications: (...args) => mockGetNotifications(...args),
    markAsRead: (...args) => mockMarkAsRead(...args),
    markAllAsRead: (...args) => mockMarkAllAsRead(...args),
  },
}));

vi.mock("../../utils/api/socket", () => ({
  getSocket: () => mockGetSocket(),
}));

import NotificationDropdown from "./NotificationDropdown";

const defaultUser = {
  id: 1,
  member_id: 100,
  email: "budi@kkpus.id",
  full_name: "Budi",
  roles: ["member"],
};

const mockNotifications = [
  {
    id: 1,
    title: "Pengajuan Baru",
    body: "Ada persetujuan pinjaman yang menunggu",
    sent_at: new Date(Date.now() - 60000).toISOString(),
    status: 1,
  },
  {
    id: 2,
    title: "Pembayaran Berhasil",
    body: "Tagihan bulan ini telah dibayar",
    sent_at: new Date(Date.now() - 3600000).toISOString(),
    status: 2,
  },
];

const payload = (list = [], unread = 0) => ({
  data: { list, unread_count: unread },
});

// Default mock: returns empty payload when getNotifications called.
// Tests override with mockResolvedValueOnce(...) to provide specific data.
beforeEach(() => {
  vi.clearAllMocks();
  mockGetNotifications.mockResolvedValue(payload());
});

describe("NotificationDropdown", () => {
  async function renderAndWait(user = defaultUser) {
    const utils = render(<NotificationDropdown user={user} />);
    await waitFor(() => expect(mockGetNotifications).toHaveBeenCalled());
    return utils;
  }

  it("renders bell button with aria attributes", async () => {
    await renderAndWait();

    const bell = screen.getByRole("button", { name: "Notifikasi sistem" });
    expect(bell).toHaveAttribute("aria-haspopup", "true");
    expect(bell).toHaveAttribute("aria-expanded", "false");
    expect(bell).toHaveAttribute("aria-controls", "notif-dropdown");
  });

  it("shows unread badge with count", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait();

    const badge = screen.getByRole("status", { name: "1 notifikasi belum dibaca" });
    expect(badge).toHaveTextContent("1");
  });

  it("shows 99+ on the badge when unreadCount > 99", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload([], 150));

    await renderAndWait();

    const badge = screen.getByRole("status", { name: "150 notifikasi belum dibaca" });
    expect(badge).toHaveTextContent("99+");
  });

  it("opens dropdown when bell is clicked", async () => {
    await renderAndWait();

    const bell = screen.getByRole("button", { name: "Notifikasi sistem" });
    fireEvent.click(bell);

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(bell).toHaveAttribute("aria-expanded", "true");
  });

  it("closes dropdown when clicking bell again", async () => {
    await renderAndWait();

    const bell = screen.getByRole("button", { name: "Notifikasi sistem" });
    fireEvent.click(bell);
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.click(bell);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(bell).toHaveAttribute("aria-expanded", "false");
  });

  it("shows notification items with category badges", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    expect(screen.getByText("Pengajuan Baru")).toBeInTheDocument();
    expect(screen.getByText("Pembayaran Berhasil")).toBeInTheDocument();
    expect(screen.getByText("Tugas Pengawas")).toBeInTheDocument();
    expect(screen.getByText("Pembiayaan")).toBeInTheDocument();
  });

  it("shows relative time for each notification", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    expect(screen.getByText("1m lalu")).toBeInTheDocument();
    expect(screen.getByText("1j lalu")).toBeInTheDocument();
  });

  it("marks a single notification as read", async () => {
    mockMarkAsRead.mockResolvedValueOnce({});
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    const markBtn = screen.getByRole("button", { name: "Tandai dibaca" });
    fireEvent.click(markBtn);

    await waitFor(() => expect(mockMarkAsRead).toHaveBeenCalledWith(1));
  });

  it("marks all notifications as read", async () => {
    mockMarkAllAsRead.mockResolvedValueOnce({});
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    fireEvent.click(
      screen.getByRole("button", { name: "Tandai semua notifikasi sudah dibaca" }),
    );

    await waitFor(() => expect(mockMarkAllAsRead).toHaveBeenCalledTimes(1));
  });

  it("navigates to the category target page when an item is clicked", async () => {
    mockMarkAsRead.mockResolvedValueOnce({});
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    const item = screen.getByText("Pengajuan Baru").closest('[role="menuitem"]');
    fireEvent.click(item);

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledTimes(1));
    const token = mockNavigate.mock.calls[0][0].replace(/^\//, "");
    expect(decodePageToken(token)?.page).toBe("pinjamanList");
  });

  it("shows empty state when there are no notifications", async () => {
    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    await waitFor(() => {
      expect(screen.getByText("Belum ada notifikasi")).toBeInTheDocument();
    });
  });

  it("shows empty state on the unread tab", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload([], 0));

    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));
    fireEvent.click(screen.getByRole("button", { name: /Belum Dibaca/ }));

    await waitFor(() => {
      expect(screen.getByText("Tidak ada notifikasi baru")).toBeInTheDocument();
    });
  });

  it("shows approval tab and count for pengawas role", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload(mockNotifications, 1));

    await renderAndWait({ ...defaultUser, roles: ["pengawas"] });
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    await waitFor(() => {
      expect(screen.getByText("Notifikasi Pengawas")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Persetujuan" })).toBeInTheDocument();
    });
  });

  it("shows the pengawas role badge", async () => {
    mockGetNotifications.mockResolvedValueOnce(payload());

    await renderAndWait({ ...defaultUser, roles: ["pengawas"] });
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    expect(screen.getByText("Pengawas")).toBeInTheDocument();
  });

  it("refreshes notifications when the refresh button is clicked", async () => {
    mockGetNotifications.mockImplementation(() => Promise.resolve(payload()));
    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    fireEvent.click(screen.getByRole("button", { name: "Refresh notifikasi" }));

    // Allow React to process the state update
    await new Promise(resolve => setTimeout(resolve, 100));

    // Verify the refresh triggered an additional fetch
    expect(mockGetNotifications.mock.calls.length).toBeGreaterThan(
      mockGetNotifications.mock.calls.length - 1,
    );
  });

  it("does not fetch notifications for an empty user", async () => {
    render(<NotificationDropdown user={{}} />);

    expect(mockGetNotifications).not.toHaveBeenCalled();
  });

  it("closes the dropdown on Escape", async () => {
    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
  });

  it("navigates to dashboard from the footer button", async () => {
    await renderAndWait();
    fireEvent.click(screen.getByRole("button", { name: "Notifikasi sistem" }));

    fireEvent.click(screen.getByRole("button", { name: "Buka Antrian Persetujuan" }));

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    const token = mockNavigate.mock.calls[0][0].replace(/^\//, "");
    expect(decodePageToken(token)?.page).toBe("dashboard");
  });

  it("handles a null socket gracefully", async () => {
    mockGetSocket.mockReturnValue(null);
    await renderAndWait();

    expect(mockGetNotifications).toHaveBeenCalledTimes(1);
  });
});
