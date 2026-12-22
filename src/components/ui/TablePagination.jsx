import React from 'react';
import { Pagination, Form } from "react-bootstrap";
import { useMemo } from "react";

/**
 * Reusable table pagination component
 * WCAG 2.1 AA compliant: aria-labels, keyboard accessible, 44x44px touch targets
 * @param {Object} props
 * @param {number} props.currentPage - Current page (1-indexed)
 * @param {number} props.totalPages - Total number of pages
 * @param {number} props.totalItems - Total number of items
 * @param {number} props.pageSize - Items per page
 * @param {Function} props.onPageChange - Callback(pageNumber)
 * @param {Function} [props.onPageSizeChange] - Callback(newPageSize)
 * @param {Array<number>} [props.pageSizeOptions] - Available page sizes
 * @param {string} [props.entityLabel="data"] - Label for items (e.g., "anggota", "transaksi")
 * @param {string} [props.ariaLabel="Pagination"] - ARIA label for pagination nav
 */
export const TablePagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  entityLabel = "data",
  ariaLabel = "Pagination",
}) => {
  // Pagination range logic: show max 7 pages with ellipsis
  const getPaginationRange = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, "...", totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
  }, [currentPage, totalPages]);

  if (totalPages <= 1 && !onPageSizeChange) return null;

  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="d-flex flex-column flex-sm-row flex-wrap justify-content-between align-items-center gap-2 mt-3 px-3">
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <span className="text-muted small">
          {totalItems > 0 ? (
            <>
              Menampilkan{" "}
              <strong className="text-dark">{startIndex}</strong>{" "}
              -{" "}
              <strong className="text-dark">{endIndex}</strong>{" "}
              dari{" "}
              <strong className="text-dark">{totalItems}</strong>{" "}
              {entityLabel}
            </>
          ) : (
            "0 data"
          )}
        </span>

        {onPageSizeChange && (
          <div className="d-flex align-items-center gap-2 ms-sm-3">
            <span className="text-muted extra-small">Baris:</span>
            <Form.Select
              size="sm"
              className="rounded-3 shadow-none py-0.5 px-2"
              style={{ width: "70px", fontSize: "0.775rem" }}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label={`Pilih jumlah baris per halaman (${pageSizeOptions.join(", ")})`}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </Form.Select>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label={ariaLabel}>
          <Pagination className="mb-0 custom-pagination" style={{ gap: "4px", flexWrap: "wrap", justifyContent: "center" }}>
            <Pagination.First
              disabled={currentPage === 1}
              onClick={() => onPageChange?.(1)}
              aria-label="Halaman pertama"
            />
            <Pagination.Prev
              disabled={currentPage === 1}
              onClick={() => onPageChange?.(currentPage - 1)}
              aria-label="Halaman sebelumnya"
            />
            {getPaginationRange.map((p, idx) =>
              p === "..." ? (
                <Pagination.Ellipsis key={`ellipsis-${idx}`} disabled />
              ) : (
                <Pagination.Item
                  key={p}
                  active={p === currentPage}
                  onClick={() => onPageChange?.(p)}
                  aria-label={`Halaman ${p}`}
                  aria-current={p === currentPage ? "page" : undefined}
                >
                  {p}
                </Pagination.Item>
              )
            )}
            <Pagination.Next
              disabled={currentPage === totalPages}
              onClick={() => onPageChange?.(currentPage + 1)}
              aria-label="Halaman berikutnya"
            />
            <Pagination.Last
              disabled={currentPage === totalPages}
              onClick={() => onPageChange?.(totalPages)}
              aria-label="Halaman terakhir"
            />
          </Pagination>
        </nav>
      )}
    </div>
  );
};

export default TablePagination;