import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

vi.mock("../../../../utils/api/common", () => ({
  default: {
    get: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock("sweetalert2", () => ({
  default: { fire: vi.fn().mockResolvedValue({}) },
}));

import api from "../../../../utils/api/common";
import EditRoleModal from "../EditRoleModal";

const mockMember = {
  member_id: "m1",
  member_no: "ANG-001",
  full_name: "Budi Santoso",
  member_type: "Reguler",
  roleAssignments: [{ role_id: "r1", role: { role_id: "r1", role_name: "Anggota" } }],
};

const mockRoles = [
  { role_id: "r1", role_name: "Anggota", description: "Anggota biasa" },
  { role_id: "r2", role_name: "Ketua", description: "Ketua koperasi" },
];

describe("EditRoleModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockClear();
    api.put.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders modal with member name and roles", async () => {
    api.get.mockResolvedValueOnce({
      data: { success: true, data: mockRoles },
    });
    render(
      <EditRoleModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        onSuccess={vi.fn()}
      />
    );
    await waitFor(() => {
      expect(screen.getByText(/Ubah Role \/ Peran Anggota/i)).toBeInTheDocument();
      expect(screen.getByText("Budi Santoso")).toBeInTheDocument();
      expect(screen.getByText("Anggota")).toBeInTheDocument();
      expect(screen.getByText("Ketua")).toBeInTheDocument();
    });
  });

  it("shows warning for non-reguler member", () => {
    const nonReguler = { ...mockMember, member_type: "Luar Biasa" };
    render(
      <EditRoleModal
        show={true}
        onHide={vi.fn()}
        member={nonReguler}
        onSuccess={vi.fn()}
      />
    );
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Anggota berstatus Luar Biasa");
    expect(alert.textContent).toContain("tidak dapat diberikan role");
  });

  it("calls API put on successful submit", async () => {
    api.get.mockResolvedValueOnce({
      data: { success: true, data: mockRoles },
    });
    api.put.mockResolvedValueOnce({
      data: { success: true },
    });
    render(
      <EditRoleModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        onSuccess={vi.fn()}
      />
    );
    await waitFor(() => {
      expect(screen.getByText("Anggota")).toBeInTheDocument();
    });
    const checkbox = screen.getByLabelText(/Ketua/i);
    fireEvent.click(checkbox);
    const submitBtn = screen.getByRole("button", { name: /Simpan perubahan role/i });
    fireEvent.click(submitBtn);
    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith("/anggota/m1/role", { role_id: ["r1", "r2"] });
    });
  });

  it("has aria-label on Batal and Simpan buttons", async () => {
    api.get.mockResolvedValueOnce({
      data: { success: true, data: mockRoles },
    });
    render(
      <EditRoleModal
        show={true}
        onHide={vi.fn()}
        member={mockMember}
        onSuccess={vi.fn()}
      />
    );
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Batal ubah role/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Simpan perubahan role/i })).toBeInTheDocument();
    });
  });
});
