import { OverlayTrigger, Tooltip, Button } from "react-bootstrap";
import { CheckCircle } from "phosphor-react";
// eslint-disable-next-line no-unused-vars
const TableHeader = ({
  // eslint-disable-next-line no-unused-vars
  paginatedList,
  // eslint-disable-next-line no-unused-vars
  currentPage,
  // eslint-disable-next-line no-unused-vars
  onPageChange,
  // eslint-disable-next-line no-unused-vars
  pageSize,
  // eslint-disable-next-line no-unused-vars
  onPageSizeChange,
  // eslint-disable-next-line no-unused-vars
  formatRp,
  // eslint-disable-next-line no-unused-vars
  handleFilter,
  // eslint-disable-next-line no-unused-vars
  colFilters,
  // eslint-disable-next-line no-unused-vars
  sortConfig,
  // eslint-disable-next-line no-unused-vars
  onSort,
  // eslint-disable-next-line no-unused-vars
  renderSort,
  // eslint-disable-next-line no-unused-vars
  handleReset,
  // eslint-disable-next-line no-unused-vars
  onToggleSelectAll,
}) => {
  // Determine which action buttons to show in the header

  return (
    <thead className="table-light">
      <tr>
        {/* Checkbox column for select all */}
        <th className="px-3 py-3 text-center" style={{ width: "45px" }}>
          <OverlayTrigger
            overlay={
              <Tooltip title="Select All" placement="bottom">
                <Button onClick={onToggleSelectAll} variant="primary" size="sm">
                  <CheckCircle />
                </Button>
              </Tooltip>
            }
          />
        </th>

        {/* Action column header */}
        <th
          className="px-3 py-3 text-muted fw-bold text-center"
          style={{ width: "150px" }}
        >
          Action
        </th>

        {/* Column headers with sort */}
        <th
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
          className="px-3 py-3 text-muted fw-bold text-center"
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
        <th className="py-3 text-muted fw-bold text-center">Sisa Tenor</th>
        <th
          className="py-3 text-muted fw-bold text-end"
          style={{ width: "150px" }}
        >
          Piutang
        </th>
        <th
          className="py-3 text-muted fw-bold text-end"
          style={{ width: "150px" }}
        >
          Diskon Pelunasan
        </th>
        <th
          className="py-3 text-muted fw-bold text-end"
          style={{ width: "150px" }}
        >
          Sisa Cicilan
        </th>
      </tr>
    </thead>
  );
};
