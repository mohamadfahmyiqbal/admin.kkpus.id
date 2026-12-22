import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

vi.mock("../../../../utils/api/common", () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock("sweetalert2", () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

import api from "../../../../utils/api/common";
import AddEditMemberModal from "../AddEditMemberModal";

describe("AddEditMemberModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.post.mockClear();
    api.put.mockClear();
  });

  it("renders create modal with required fields", () => {
    render(
      <AddEditMemberModal
        show={true}
        onHide={vi.fn()}
        mode="create"
        onSuccess={vi.fn()}
      />
    );
    expect(screen.getByText(/Tambah Anggota/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/No\. Anggota \/ NIK/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama Lengkap/i)).toBeInTheDocument();
  });

  it("renders edit modal with member data", () => {
    const member = { member_id: "m1", member_no: "ANG-001", full_name: "Budi", email: "budi@test.com" };
    render(
      <AddEditMemberModal
        show={true}
        onHide={vi.fn()}
        mode="edit"
        member={member}
        onSuccess={vi.fn()}
      />
    );
    expect(screen.getByText(/Edit Anggota/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/No\. Anggota \/ NIK/i)).toHaveValue("ANG-001");
    expect(screen.getByLabelText(/Nama Lengkap/i)).toHaveValue("Budi");
  });

  it("shows validation error when required fields empty", async () => {
    render(
      <AddEditMemberModal
        show={true}
        onHide={vi.fn()}
        mode="create"
        onSuccess={vi.fn()}
      />
    );
    const submitBtn = screen.getByRole("button", {
      name: /Simpan data anggota \(tambah\)/i,
    });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(screen.getAllByText(/wajib diisi/i).length).toBeGreaterThan(0);
    });
  });

  it("calls API on successful submit", async () => {
    api.post.mockResolvedValueOnce({ data: { success: true } });
    render(
      <AddEditMemberModal
        show={true}
        onHide={vi.fn()}
        mode="create"
        onSuccess={vi.fn()}
      />
    );
    fireEvent.change(screen.getByLabelText(/No\. Anggota \/ NIK/i), {
      target: { value: "ANG-001" },
    });
    fireEvent.change(screen.getByLabelText(/Nama Lengkap/i), {
      target: { value: "Budi Santoso" },
    });
    expect(screen.getByLabelText(/No\. Anggota \/ NIK/i)).toHaveValue("ANG-001");
    expect(screen.getByLabelText(/Nama Lengkap/i)).toHaveValue("Budi Santoso");
    const submitBtn = screen.getByRole("button", {
      name: /Simpan data anggota \(tambah\)/i,
    });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(api.post).toHaveBeenCalled();
    });
  });

  it("has aria-label on Batal and Simpan buttons", () => {
    render(
      <AddEditMemberModal
        show={true}
        onHide={vi.fn()}
        mode="create"
        onSuccess={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: /Batal tambah anggota/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Simpan data anggota \(tambah\)/i })).toBeInTheDocument();
  });
});
