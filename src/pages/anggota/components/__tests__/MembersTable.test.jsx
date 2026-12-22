import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom";

import MembersTable from "../MembersTable";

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
    join_date: "2023-01-15",
    status: { status_name: "Aktif" },
    roleAssignments: [{ role: { role_name: "Anggota" } }],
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
    status: { status_name: "Nonaktif" },
    roleAssignments: [],
  },
];

const getDesktopTable = () =>
  screen.getByRole("table", { name: /Daftar anggota koperasi/i });

const makeProps = () => ({
  loading: false,
  members: mockMembers,
  formatDate: (d) => d || "-",
  sortConfig: { key: "join_date", direction: "desc" },
  onSort: vi.fn(),
  currentPage: 1,
  pageSize: 10,
  onPageChange: vi.fn(),
  filters: {},
  onFilterChange: vi.fn(),
  onResetFilters: vi.fn(),
  selectedMemberIds: [],
  onSelectMember: vi.fn(),
  onToggleSelectAll: vi.fn(),
  onToggleSelectMember: vi.fn(),
  onEditRole: vi.fn(),
  onEditMember: vi.fn(),
  tableHeadingRef: { current: null },
});

describe("MembersTable", () => {
  let props;

  beforeEach(() => {
    props = makeProps();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders table caption and member rows", () => {
    render(<MembersTable {...props} />);
    expect(screen.getByText(/tabel daftar anggota/i)).toBeInTheDocument();
    expect(within(getDesktopTable()).getByText("Budi Santoso")).toBeInTheDocument();
    expect(within(getDesktopTable()).getByText("Siti Rahayu")).toBeInTheDocument();
  });

  it("shows skeleton rows when loading", () => {
    const { container } = render(
      <MembersTable {...props} loading={true} members={[]} />
    );
    expect(container.querySelectorAll(".members-skeleton-row").length).toBeGreaterThan(0);
  });

  it("shows empty state when no members", () => {
    render(<MembersTable {...props} members={[]} />);
    expect(within(getDesktopTable()).getByText(/tidak ada data anggota/i)).toBeInTheDocument();
  });

  it("calls onSelectMember when detail button clicked", () => {
    render(<MembersTable {...props} />);
    const btn = within(getDesktopTable()).getByRole("button", {
      name: /Lihat detail profil Budi Santoso/i,
    });
    fireEvent.click(btn);
    expect(props.onSelectMember).toHaveBeenCalledWith(mockMembers[0]);
  });

  it("calls onEditRole when role button clicked", () => {
    render(<MembersTable {...props} />);
    const btn = within(getDesktopTable()).getByRole("button", {
      name: /Ubah role atau peran Budi Santoso/i,
    });
    fireEvent.click(btn);
    expect(props.onEditRole).toHaveBeenCalledWith(mockMembers[0]);
  });

  it("calls onEditMember when edit button clicked", () => {
    render(<MembersTable {...props} />);
    const btn = within(getDesktopTable()).getByRole("button", {
      name: /Edit data Budi Santoso/i,
    });
    fireEvent.click(btn);
    expect(props.onEditMember).toHaveBeenCalledWith(mockMembers[0]);
  });

  it("calls onSort when sort header clicked", () => {
    render(<MembersTable {...props} />);
    const btn = screen.getByRole("button", {
      name: /Urutkan berdasarkan No\. Anggota \/ NIK/i,
    });
    fireEvent.click(btn);
    expect(props.onSort).toHaveBeenCalledWith("member_no");
  });

  it("calls onFilterChange when filter input changes", () => {
    render(<MembersTable {...props} />);
    const input = screen.getByLabelText(/Filter nomor anggota atau NIK/i);
    fireEvent.change(input, { target: { value: "ANG-001" } });
    expect(props.onFilterChange).toHaveBeenCalledWith("memberNo", "ANG-001");
  });

  it("calls onResetFilters when reset button clicked", () => {
    render(<MembersTable {...props} filters={{ memberNo: "ANG" }} />);
    const btn = screen.getByRole("button", { name: /Reset semua filter pencarian/i });
    fireEvent.click(btn);
    expect(props.onResetFilters).toHaveBeenCalled();
  });

  it("calls onToggleSelectAll when select-all checkbox changed", () => {
    render(<MembersTable {...props} />);
    const checkbox = screen.getByLabelText(/Pilih semua anggota di halaman ini/i);
    fireEvent.click(checkbox);
    expect(props.onToggleSelectAll).toHaveBeenCalledWith(
      ["m1", "m2"],
      true
    );
  });

  it("calls onToggleSelectMember when row checkbox changed", () => {
    render(<MembersTable {...props} />);
    const checkbox = within(getDesktopTable()).getByLabelText(/Pilih Budi Santoso/i);
    fireEvent.click(checkbox);
    expect(props.onToggleSelectMember).toHaveBeenCalledWith("m1");
  });

  it("masks NIK KTP in table cell", () => {
    render(<MembersTable {...props} />);
    expect(within(getDesktopTable()).getByText("************3456")).toBeInTheDocument();
  });
});
