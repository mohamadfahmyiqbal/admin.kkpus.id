import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import MembersStats from "../MembersStats";

const mockMembers = [
  { member_type: "Reguler", status: { status_name: "Aktif" } },
  { member_type: "Reguler", status: { status_name: "Aktif" } },
  { member_type: "Luar Biasa", status: { status_name: "Nonaktif" } },
  { member_type: "Reguler", status: { status_name: "Nonaktif" } },
];

describe("MembersStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders 4 stat cards with correct values", () => {
    render(<MembersStats members={mockMembers} loading={false} />);
    expect(screen.getByText("Total Anggota")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Anggota Aktif")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Anggota Reguler")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("Anggota Luar Biasa")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("shows loading placeholder when loading", () => {
    render(<MembersStats members={mockMembers} loading={true} />);
    expect(screen.getAllByText("...").length).toBe(4);
  });

  it("has aria-label on stats container", () => {
    render(<MembersStats members={[]} loading={false} />);
    expect(document.querySelector('[aria-label="Statistik anggota koperasi"]')).not.toBeNull();
  });
});
