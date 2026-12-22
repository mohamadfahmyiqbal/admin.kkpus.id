import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";

vi.mock("../../../utils/api/common", () => ({
  default: {
    get: vi.fn(),
    delete: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock("sweetalert2", () => ({
  default: { fire: vi.fn().mockResolvedValue({ isConfirmed: true }) },
}));

import MembersPage from "../MembersPage";
import api from "../../../utils/api/common";

const mockMembers = [
  {
    member_id: "m1",
    member_no: "ANG-001",
    nik_ktp: "1234567890123456",
    full_name: "Budi Santoso",
    phone_number: "081234567890",
    email: "budi@example.com",
    member_type: "Reguler",
    gender: "L",
    date_of_brith: "1990-01-01",
    join_date: "2023-01-15",
    address: "Jl. Contoh No. 1",
    status: { status_name: "Aktif" },
    roleAssignments: [{ role: { role_name: "Anggota" } }],
    employments: [{ occupation: "Petani", employer_name: "CV Contoh" }],
    bankAccounts: [{ bank_name: "BCA", bank_account_no: "1234567890", account_holder: "Budi Santoso" }],
    emergencyContacts: [{ contact_name: "Siti", phone_number: "081299999999", relation: "Istri" }],
    business: { business_name: "Toko Budi", monthly_revenue: 5000000 },
    financial_summary: { simpanan_pokok: 1000000, simpanan_wajib: 500000 },
  },
  {
    member_id: "m2",
    member_no: "ANG-002",
    full_name: "Siti Rahayu",
    phone_number: "081299999999",
    email: "siti@example.com",
    member_type: "Luar Biasa",
    gender: "P",
    join_date: "2023-02-20",
    status: { status_name: "Aktif" },
    roleAssignments: [],
  },
];

const getDesktopTable = () =>
  screen.getByRole("table", { name: /Daftar anggota koperasi/i });

describe("MembersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockClear();
    api.delete.mockClear();
    api.post.mockClear();
    api.put.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders page heading and Tambah Anggota button", () => {
    render(<MembersPage />);
    expect(screen.getByText("Daftar Anggota Koperasi")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tambah anggota baru/i })).toBeInTheDocument();
  });

  it("fetches members on mount and renders stats", async () => {
    api.get.mockResolvedValueOnce({
      data: { success: true, data: { members: mockMembers } },
    });
    render(<MembersPage />);
    await waitFor(() => {
      expect(screen.getByText("Total Anggota")).toBeInTheDocument();
    });
    const totalEl = screen.getAllByText("2");
    expect(totalEl.length).toBeGreaterThan(0);
  });

  it("shows error Swal when fetch fails", async () => {
    api.get.mockRejectedValueOnce(new Error("Network error"));
    render(<MembersPage />);
    await waitFor(() => {
      expect(api.get).toHaveBeenCalled();
    });
    const { default: Swal } = await import("sweetalert2");
    await waitFor(() => {
      expect(Swal.fire).toHaveBeenCalledWith(
        "Error",
        "Gagal mengambil data anggota",
        "error"
      );
    });
  });

  it("opens detail modal and shows member name", async () => {
    api.get.mockResolvedValueOnce({
      data: { success: true, data: { members: mockMembers } },
    });
    render(<MembersPage />);
    await waitFor(() => {
      expect(within(getDesktopTable()).getByText("Budi Santoso")).toBeInTheDocument();
    });
    const detailBtn = within(getDesktopTable()).getByRole("button", {
      name: /Lihat detail profil Budi Santoso/i,
    });
    fireEvent.click(detailBtn);
    await waitFor(() => {
      expect(screen.getByText("Detail Profil Lengkap Anggota")).toBeInTheDocument();
    });
  });
});
