import { useState, useMemo } from "react";
import TablePagination from "../../../../components/ui/TablePagination";
import { X, ArrowsDownUp, CaretUp, CaretDown, CheckCircle } from "phosphor-react";

const PinjamanApprovalTable = ({
  loading,
  pendingApprovals = [],
  onProcessApproval,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [colFilters, setColFilters] = useState({
    rincian: "",
    nominal: "",
    waktu: "",
  });

  const handleFilterChange = (field, value) => {
    setColFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setColFilters({
      rincian: "",
      nominal: "",
      waktu: "",
    });
    setCurrentPage(1);
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
    setCurrentPage(1);
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowsDownUp size={12} className="text-neutral-500 ms-1 opacity-50" aria-hidden="true" />;
    }
    return sortConfig.direction === "asc" ? (
      <CaretUp size={12} className="text-navy-600 ms-1" weight="bold" aria-hidden="true" />
    ) : (
      <CaretDown size={12} className="text-navy-600 ms-1" weight="bold" aria-hidden="true" />
    );
  };

  const hasAnyFilter = Object.values(colFilters).some((v) => Boolean(v));

  // 1. Filter
  const filteredList = useMemo(() => {
    return pendingApprovals.filter((item) => {
      const rincianStr = `${item.name || ""} ${item.item || ""}`.toLowerCase();
      if (
        colFilters.rincian &&
        !rincianStr.includes(colFilters.rincian.toLowerCase().trim())
      ) {
        return false;
      }

      if (colFilters.nominal) {
        const clean = colFilters.nominal.replace(/\D/g, "");
        const rawAmount = String(item.amount || item.amount_requested || "");
        if (!rawAmount.includes(clean)) return false;
      }

      if (colFilters.waktu) {
        const dateStr = item.date
          ? new Date(item.date).toLocaleDateString("id-ID")
          : "";
        if (!dateStr.toLowerCase().includes(colFilters.waktu.toLowerCase().trim())) {
          return false;
        }
      }

      return true;
    });
  }, [pendingApprovals, colFilters]);

  // 2. Sort
  const sortedList = useMemo(() => {
    if (!sortConfig.key) return filteredList;
    return [...filteredList].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === "rincian") {
        aVal = a.name || "";
        bVal = b.name || "";
      } else if (sortConfig.key === "nominal") {
        const cleanA = String(a.amount || "").replace(/\D/g, "");
        const cleanB = String(b.amount || "").replace(/\D/g, "");
        aVal = Number(cleanA) || 0;
        bVal = Number(cleanB) || 0;
      } else if (sortConfig.key === "waktu") {
        aVal = new Date(a.date || 0).getTime();
        bVal = new Date(b.date || 0).getTime();
      }

      if (typeof aVal === "string") {
        return sortConfig.direction === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filteredList, sortConfig]);

  // 3. Pagination
  const totalItems = sortedList.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedList = sortedList.slice(startIndex, startIndex + pageSize);

  return (
    <div>
      <div className="overflow-x-auto border border-neutral-200 rounded-lg shadow-sm">
        <table className="w-full border-collapse text-nowrap compact-table custom-table-admin">
          <caption className="visually-hidden">
            Antrian persetujuan pinjaman meliputi rincian, nominal, waktu, dan aksi proses persetujuan
          </caption>
          <thead className="bg-neutral-100 sticky z-20 top-0" style={{ zIndex: 2 }}>
            <tr>
              <th
                role="button"
                className="border border-neutral-200 px-3 py-3 font-medium user-select-none"
                onClick={() => handleSort("rincian")}
                style={{ cursor: "pointer" }}
              >
                Rincian {renderSortIcon("rincian")}
              </th>
              <th
                role="button"
                className="border border-neutral-200 px-3 py-3 font-medium"
                style={{ width: "220px", cursor: "pointer" }}
                onClick={() => handleSort("nominal")}
              >
                Nominal {renderSortIcon("nominal")}
              </th>
              <th
                role="button"
                className="border border-neutral-200 px-3 py-3 font-medium text-center"
                style={{ width: "160px", cursor: "pointer" }}
                onClick={() => handleSort("waktu")}
              >
                Waktu {renderSortIcon("waktu")}
              </th>
              <th className="border border-neutral-200 px-3 py-3 text-center font-medium">
                Aksi
              </th>
            </tr>

            {/* Filter row */}
            <tr className="bg-neutral-100/75">
              <th className="border border-neutral-200 py-2 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari anggota / item"
                  placeholder="Cari anggota / item..."
                  value={colFilters.rincian}
                  onChange={(e) => handleFilterChange("rincian", e.target.value)}
                  className="border border-neutral-300 rounded-md shadow-sm h-auto w-full text-[11px] focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  style={{ fontSize: "11px" }}
                />
              </th>
              <th className="border border-neutral-200 py-2 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari nominal"
                  placeholder="Cari nominal..."
                  value={colFilters.nominal}
                  onChange={(e) => handleFilterChange("nominal", e.target.value)}
                  className="border border-neutral-300 rounded-md shadow-sm h-auto w-full text-[11px] focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  style={{ fontSize: "11px" }}
                />
              </th>
              <th className="border border-neutral-200 py-2 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari tanggal"
                  placeholder="Cari tanggal..."
                  value={colFilters.waktu}
                  onChange={(e) => handleFilterChange("waktu", e.target.value)}
                  className="border border-neutral-300 rounded-md shadow-sm h-auto w-full text-[11px] focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  style={{ fontSize: "11px" }}
                />
              </th>
              <th className="border border-neutral-200 py-2 px-2 text-center align-middle">
                {hasAnyFilter && (
                  <button
                    type="button"
                    className="btn-action-table text-danger bg-danger-500/10 hover:bg-danger-500/20 border-transparent rounded"
                    style={{
                      width: "26px",
                      height: "26px",
                      minWidth: "26px",
                      minHeight: "26px",
                    }}
                    onClick={handleResetFilters}
                    aria-label="Reset Semua Filter"
                  >
                    <X size={14} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="border text-center py-4 text-muted small">
                  Memuat antrian approval...
                </td>
              </tr>
            ) : paginatedList.length === 0 ? (
              <tr>
                <td colSpan="4" className="border text-center py-4 text-muted">
                  {hasAnyFilter
                    ? "Tidak ada antrian yang cocok dengan filter pencarian"
                    : "Tidak ada antrian persetujuan"}
                </td>
              </tr>
            ) : (
              paginatedList.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="border px-3 py-2">
                    <div className="font-bold text-neutral-900 mb-1 text-truncate" style={{ maxWidth: "260px" }}>
                      {item.name}
                    </div>
                    <div className="text-neutral-500 text-truncate text-sm block" style={{ maxWidth: "260px" }}>
                      {item.item}
                    </div>
                  </td>
                  <td className="border px-3 py-2 font-semibold text-navy-600">
                    {item.amount || "-"}
                  </td>
                  <td className="border px-3 py-2 text-neutral-500">
                    {item.date
                      ? new Date(item.date).toLocaleDateString("id-ID")
                      : "-"}
                  </td>
                  <td className="border px-3 py-2 text-center">
                    <button
                      type="button"
                      className="rounded-full px-3 py-1 shadow-sm inline-flex items-center gap-1 border-0 text-white bg-navy-600 hover:bg-navy-700 font-semibold"
                      style={{ fontSize: "12px", transition: "all 0.2s" }}
                      onClick={() => onProcessApproval(item)}
                      title="Proses Persetujuan Pinjaman"
                    >
                      <CheckCircle size={14} weight="bold" aria-hidden="true" />
                      <span>Proses</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          entityLabel="antrian"
          ariaLabel="Pagination antrian pinjaman"
        />
      )}
    </div>
  );
};

export default PinjamanApprovalTable;
