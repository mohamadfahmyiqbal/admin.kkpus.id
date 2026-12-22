import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import TablePagination from "../TablePagination";

describe("TablePagination", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns null when totalPages <= 1 and no onPageSizeChange", () => {
    const { container } = render(
      <TablePagination currentPage={1} totalPages={1} totalItems={5} pageSize={10} onPageChange={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders pagination info and controls", () => {
    const onPageChange = vi.fn();
    render(
      <TablePagination
        currentPage={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
        entityLabel="anggota"
        ariaLabel="Pagination anggota"
      />
    );
    // Pagination info text is split across elements inside a span
    const infoText = document.querySelector(".text-muted.small").textContent;
    expect(infoText).toContain("1");
    expect(infoText).toContain("10");
    expect(infoText).toContain("50");
    expect(infoText).toContain("anggota");
    expect(screen.getByRole("navigation", { name: /Pagination anggota/i })).toBeInTheDocument();
    expect(document.querySelector('[aria-label="Halaman 1"]')).toBeInTheDocument();
    expect(document.querySelector('[aria-label="Halaman berikutnya"]')).toBeInTheDocument();
    expect(document.querySelector('[aria-label="Halaman terakhir"]')).toBeInTheDocument();
  });

  it("calls onPageChange when page number clicked", () => {
    const onPageChange = vi.fn();
    render(
      <TablePagination
        currentPage={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={onPageChange}
      />
    );
    fireEvent.click(document.querySelector('[aria-label="Halaman 3"]'));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("disables First and Prev on page 1", () => {
    render(
      <TablePagination currentPage={1} totalPages={5} totalItems={50} pageSize={10} onPageChange={vi.fn()} />
    );
    expect(document.querySelector('[aria-label="Halaman pertama"]').closest("li")).toHaveClass("disabled");
    expect(document.querySelector('[aria-label="Halaman sebelumnya"]').closest("li")).toHaveClass("disabled");
  });

  it("disables Next and Last on last page", () => {
    render(
      <TablePagination currentPage={5} totalPages={5} totalItems={50} pageSize={10} onPageChange={vi.fn()} />
    );
    expect(document.querySelector('[aria-label="Halaman berikutnya"]').closest("li")).toHaveClass("disabled");
    expect(document.querySelector('[aria-label="Halaman terakhir"]').closest("li")).toHaveClass("disabled");
  });

  it("renders page size select when onPageSizeChange provided", () => {
    const onPageSizeChange = vi.fn();
    render(
      <TablePagination
        currentPage={1}
        totalPages={5}
        totalItems={50}
        pageSize={10}
        onPageChange={vi.fn()}
        onPageSizeChange={onPageSizeChange}
      />
    );
    const select = screen.getByRole("combobox", { name: /Pilih jumlah baris per halaman/i });
    fireEvent.change(select, { target: { value: "25" } });
    expect(onPageSizeChange).toHaveBeenCalledWith(25);
  });
});
