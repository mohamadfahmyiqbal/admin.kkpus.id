/* eslint-disable no-unused-vars */
import { CheckCircle } from "phosphor-react";

const TableHeader = ({
  paginatedList,
  currentPage,
  onPageChange,
  pageSize,
  onPageSizeChange,
  formatRp,
  handleFilter,
  colFilters,
  sortConfig,
  onSort,
  renderSort,
  handleReset,
  onToggleSelectAll,
}) => {
  // Determine which action buttons to show in the header

  return (
    <thead className="bg-neutral-50">
      <tr>
        {/* Checkbox column for select all */}
        <th className="px-3 py-3 text-center" style={{ width: "45px" }}>
          <button
            onClick={onToggleSelectAll}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium shadow-sm bg-navy-600 text-white hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-600 focus:ring-offset-2 transition-colors"
            title="Select All"
            aria-label="Select All"
          >
            <CheckCircle size={16} weight="bold" aria-hidden="true" />
          </button>
        </th>

        {/* Action column header */}
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "150px" }}
        >
          Action
        </th>

        {/* Column headers with sort */}
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "id",
              direction: sortConfig?.prop === "id" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          ID
          {sortConfig?.prop === "id" && renderSort(sortConfig, "id")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "180px" }}
          onClick={() =>
            onSort({
              prop: "transactionDate",
              direction:
                sortConfig?.prop === "transactionDate" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Tanggal Transaksi
          {sortConfig?.prop === "transactionDate" &&
            renderSort(sortConfig, "transactionDate")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "customerName",
              direction: sortConfig?.prop === "customerName" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Pelanggan
          {sortConfig?.prop === "customerName" &&
            renderSort(sortConfig, "customerName")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "totalJualBeli",
              direction: sortConfig?.prop === "totalJualBeli" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Total Jualan
          {sortConfig?.prop === "totalJualBeli" &&
            renderSort(sortConfig, "totalJualBeli")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "currentPage",
              direction: sortConfig?.prop === "currentPage" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Halaman
          {sortConfig?.prop === "currentPage" &&
            renderSort(sortConfig, "currentPage")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "pageSize",
              direction: sortConfig?.prop === "pageSize" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Ukuran Halaman
          {sortConfig?.prop === "pageSize" &&
            renderSort(sortConfig, "pageSize")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "formatRp",
              direction: sortConfig?.prop === "formatRp" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Format Rupiah
          {sortConfig?.prop === "formatRp" &&
            renderSort(sortConfig, "formatRp")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "colFilters",
              direction: sortConfig?.prop === "colFilters" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Filter Kolom
          {sortConfig?.prop === "colFilters" &&
            renderSort(sortConfig, "colFilters")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "handleFilter",
              direction: sortConfig?.prop === "handleFilter" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Filter
          {sortConfig?.prop === "handleFilter" &&
            renderSort(sortConfig, "handleFilter")}
        </th>
        <th
          className="px-3 py-3 text-neutral-500 font-bold text-center"
          style={{ width: "120px" }}
          onClick={() =>
            onSort({
              prop: "handleReset",
              direction: sortConfig?.prop === "handleReset" ? "asc" : "desc",
              currentPage,
            })
          }
        >
          Reset Filter
          {sortConfig?.prop === "handleReset" &&
            renderSort(sortConfig, "handleReset")}
        </th>
        <th className="py-3 text-neutral-500 font-bold text-center">Sisa Tenor</th>
        <th
          className="py-3 text-neutral-500 font-bold text-right"
          style={{ width: "150px" }}
        >
          Piutang
        </th>
        <th
          className="py-3 text-neutral-500 font-bold text-right"
          style={{ width: "150px" }}
        >
          Diskon Pelunasan
        </th>
        <th
          className="py-3 text-neutral-500 font-bold text-right"
          style={{ width: "150px" }}
        >
          Sisa Cicilan
        </th>
      </tr>
    </thead>
  );
};

export default TableHeader;
