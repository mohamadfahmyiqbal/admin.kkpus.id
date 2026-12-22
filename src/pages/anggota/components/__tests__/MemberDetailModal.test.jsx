import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import MemberDetailModal from "../MemberDetailModal";

const mockMember = {
  member_id: "m1",
  member_no: "ANG-001",
  full_name: "Budi Santoso",
  member_type: "Reguler",
  gender: "L",
  email: "budi@example.com",
  phone_number: "081234567890",
  nik_ktp: "1234567890123456",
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
};

describe("MemberDetailModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders null when no member", () => {
    const { container } = render(
      <MemberDetailModal
        show={true}
        onHide={vi.fn()}
        member={null}
        formatDate={(d) => d}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders member name and detail info", () => {
    render(
      <MemberDetailModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        formatDate={(d) => d || "-"}
      />
    );
    expect(screen.getByText(/Detail Profil Lengkap Anggota/i)).toBeInTheDocument();
    expect(screen.getByText("Budi Santoso")).toBeInTheDocument();
    expect(screen.getByText("ANG-001")).toBeInTheDocument();
  });

  it("shows masked NIK, phone, email", () => {
    render(
      <MemberDetailModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        formatDate={(d) => d || "-"}
      />
    );
    expect(screen.getByText("************3456")).toBeInTheDocument();
  });

  it("calls onDelete when Hapus Anggota Ini clicked", () => {
    const onDelete = vi.fn();
    render(
      <MemberDetailModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        onDelete={onDelete}
        formatDate={(d) => d || "-"}
      />
    );
    const btn = screen.getByRole("button", {
      name: /Hapus permanen anggota Budi Santoso/i,
    });
    fireEvent.click(btn);
    expect(onDelete).toHaveBeenCalledWith("m1");
  });

  it("calls onHide when Tutup clicked", () => {
    const onHide = vi.fn();
    render(
      <MemberDetailModal
        show={true}
        onHide={onHide}
        member={mockMember}
        formatDate={(d) => d || "-"}
      />
    );
    const btn = screen.getByRole("button", { name: /Tutup modal detail anggota/i });
    fireEvent.click(btn);
    expect(onHide).toHaveBeenCalled();
  });

  it("shows Ubah Role link when onEditRole provided", () => {
    const onEditRole = vi.fn();
    render(
      <MemberDetailModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        onEditRole={onEditRole}
        formatDate={(d) => d || "-"}
      />
    );
    const btn = screen.getByRole("button", {
      name: /Ubah role Budi Santoso/i,
    });
    fireEvent.click(btn);
    expect(onEditRole).toHaveBeenCalledWith(mockMember);
  });
});
