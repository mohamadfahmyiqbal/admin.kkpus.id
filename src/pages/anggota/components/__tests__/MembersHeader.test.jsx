import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import MembersHeader from "../MembersHeader";

describe("MembersHeader", () => {
  let onImport, onExport, onDeleteBatch;

  beforeEach(() => {
    vi.clearAllMocks();
    onImport = vi.fn();
    onExport = vi.fn();
    onDeleteBatch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders heading and description", () => {
    render(<MembersHeader onImport={onImport} onExport={onExport} />);
    expect(screen.getByText(/Daftar Anggota Koperasi/i)).toBeInTheDocument();
    expect(screen.getByText(/Kelola data akun seluruh anggota/i)).toBeInTheDocument();
  });

  it("calls onImport when Import Excel clicked", () => {
    render(<MembersHeader onImport={onImport} onExport={onExport} />);
    const btn = screen.getByRole("button", { name: /Impor data anggota dari Excel/i });
    fireEvent.click(btn);
    expect(onImport).toHaveBeenCalled();
  });

  it("calls onExport when Export Excel clicked", () => {
    render(<MembersHeader onImport={onImport} onExport={onExport} />);
    const btn = screen.getByRole("button", { name: /Ekspor data anggota ke Excel/i });
    fireEvent.click(btn);
    expect(onExport).toHaveBeenCalled();
  });

  it("shows disabled batch delete button when no selection", () => {
    render(<MembersHeader onImport={onImport} onExport={onExport} selectedCount={0} />);
    const btn = screen.getByRole("button", { name: /Tidak ada anggota yang dipilih/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toBeDisabled();
  });

  it("shows batch delete button and calls onDeleteBatch when selected", () => {
    render(
      <MembersHeader
        onImport={onImport}
        onExport={onExport}
        selectedCount={3}
        onDeleteBatch={onDeleteBatch}
      />
    );
    const btn = screen.getByRole("button", {
      name: /Hapus permanen 3 anggota yang dipilih/i,
    });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onDeleteBatch).toHaveBeenCalled();
  });

  it("disables Export button when disableExport is true", () => {
    render(<MembersHeader onImport={onImport} onExport={onExport} disableExport={true} />);
    const btn = screen.getByRole("button", { name: /Ekspor data anggota ke Excel/i });
    expect(btn).toBeDisabled();
  });
});
