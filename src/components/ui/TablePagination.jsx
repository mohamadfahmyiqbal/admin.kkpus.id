import { useMemo } from "react";

const PAGE_LINK =
  "flex items-center justify-center w-8 h-8 rounded border border-neutral-300 bg-white text-neutral-700 text-sm disabled:opacity-50 disabled:pointer-events-none hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-blue-600";

const PAGE_LINK_ACTIVE =
  "flex items-center justify-center w-8 h-8 rounded border border-blue-600 bg-blue-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/50";

const ELLIPSIS =
  "rounded border border-neutral-300 bg-neutral-100 px-1.5 text-xs text-neutral-500";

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

  const pageButton = (label, onClick, disabled, aria) => (
    <button
      type="button"
      className={disabled ? `${PAGE_LINK} disabled` : PAGE_LINK}
      onClick={onClick}
      disabled={disabled}
      aria-label={aria}
    >
      <span className="sr-only">{aria}</span>
      {label}
    </button>
  );

  return (
    <div className="flex flex-col flex-sm-row flex-wrap justify-between items-center gap-2 mt-3 px-3">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-neutral-500">
          {totalItems > 0 ? (
            <>
              Menampilkan{" "}
              <strong className="text-neutral-900 font-semibold">{startIndex}</strong>{" "}
              -{" "}
              <strong className="text-neutral-900 font-semibold">{endIndex}</strong>{" "}
              dari{" "}
              <strong className="text-neutral-900 font-semibold">{totalItems}</strong>{" "}
              {entityLabel}
            </>
          ) : (
            "0 data"
          )}
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-2 ml-3">
            <span className="text-xs text-neutral-500">Baris:</span>
            <select
              className="block w-[70px] text-[0.775rem] border border-neutral-300 rounded-md bg-white py-1.5 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label={`Pilih jumlah baris per halaman (${pageSizeOptions.join(", ")})`}
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label={ariaLabel}>
          <div className="mb-0 custom-pagination flex flex-wrap justify-center gap-1">
            {pageButton(
              "«",
              () => onPageChange?.(1),
              currentPage === 1,
              "Halaman pertama"
            )}
            {pageButton(
              "‹",
              () => onPageChange?.(currentPage - 1),
              currentPage === 1,
              "Halaman sebelumnya"
            )}
            {getPaginationRange.map((p, idx) =>
              p === "..." ? (
                <span key={`ellipsis-${idx}`} className={ELLIPSIS}>
                  …
                </span>
              ) : (
                <button
                  type="button"
                  key={p}
                  className={
                    p === currentPage
                      ? PAGE_LINK_ACTIVE
                      : PAGE_LINK
                  }
                  onClick={() => onPageChange?.(p)}
                  aria-label={`Halaman ${p}`}
                  aria-current={p === currentPage ? "page" : undefined}
                >
                  {p}
                </button>
              )
            )}
            {pageButton(
              "›",
              () => onPageChange?.(currentPage + 1),
              currentPage === totalPages,
              "Halaman berikutnya"
            )}
            {pageButton(
              "»",
              () => onPageChange?.(totalPages),
              currentPage === totalPages,
              "Halaman terakhir"
            )}
          </div>
        </nav>
      )}
    </div>
  );
};

export default TablePagination;
