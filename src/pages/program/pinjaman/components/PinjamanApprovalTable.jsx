import React from 'react';
import { useState, useMemo } from "react";
import TablePagination from "../../../../components/ui/TablePagination";
import {
  Table,
  Button,
  Form,
  Spinner,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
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
      return <ArrowsDownUp size={12} className="text-muted ms-1 opacity-50" aria-hidden="true" />;
    }
    return sortConfig.direction === "asc" ? (
      <CaretUp size={12} className="text-primary ms-1" weight="bold" aria-hidden="true" />
    ) : (
      <CaretDown size={12} className="text-primary ms-1" weight="bold" aria-hidden="true" />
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
      <div className="table-responsive border rounded-3">
        <Table hover className="table compact-table table-striped table-bordered align-middle mb-0 text-nowrap custom-table-admin">
          <caption className="visually-hidden">Antrian persetujuan pinjaman meliputi rincian, nominal, waktu, dan aksi proses persetujuan</caption>
          <thead className="table-light sticky-top" style={{ zIndex: 2 }}>
            <tr>
              <th
                role="button"
                className="px-3 py-3 font-medium user-select-none"
                onClick={() => handleSort("rincian")}
                style={{ cursor: "pointer" }}
              >
                Rincian {renderSortIcon("rincian")}
              </th>
              <th
                role="button"
                className="px-3 py-3 font-medium user-select-none"
                style={{ width: "220px", cursor: "pointer" }}
                onClick={() => handleSort("nominal")}
              >
                Nominal {renderSortIcon("nominal")}
              </th>
              <th
                role="button"
                className="px-3 py-3 font-medium user-select-none"
                style={{ width: "160px", cursor: "pointer" }}
                onClick={() => handleSort("waktu")}
              >
                Waktu {renderSortIcon("waktu")}
              </th>
              <th className="px-3 py-3 text-center font-medium" style={{ width: "120px", minWidth: "120px" }}>
                Aksi
              </th>
            </tr>

            {/* Filter row */}
            <tr className="bg-light bg-opacity-75">
              <th className="py-2 px-2">
                <Form.Control aria-label="Filter Cari anggota / item"
                  size="sm"
                  placeholder="Cari anggota / item..."
                  value={colFilters.rincian}
                  onChange={(e) =>
                    handleFilterChange("rincian", e.target.value)
                  }
                  className="rounded-2 shadow-none border-secondary border-opacity-25"
                  style={{ fontSize: "11px" }}
                />
              </th>
              <th className="py-2 px-2">
                <Form.Control aria-label="Filter Cari nominal"
                  size="sm"
                  placeholder="Cari nominal..."
                  value={colFilters.nominal}
                  onChange={(e) =>
                    handleFilterChange("nominal", e.target.value)
                  }
                  className="rounded-2 shadow-none border-secondary border-opacity-25"
                  style={{ fontSize: "11px" }}
                />
              </th>
              <th className="py-2 px-2">
                <Form.Control aria-label="Filter Cari tanggal"
                  size="sm"
                  placeholder="Cari tanggal..."
                  value={colFilters.waktu}
                  onChange={(e) =>
                    handleFilterChange("waktu", e.target.value)
                  }
                  className="rounded-2 shadow-none border-secondary border-opacity-25"
                  style={{ fontSize: "11px" }}
                />
              </th>
              <th className="py-2 px-2 text-center align-middle">
                {hasAnyFilter && (
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      <Tooltip id="tt-reset-approval-filters">
                        Reset Semua Filter
                      </Tooltip>
                    }
                  >
                    <Button
                      variant="light"
                      size="sm"
                      className="btn-action-table text-danger bg-danger bg-opacity-10 hover-bg-danger border-0 mx-auto"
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
                    </Button>
                  </OverlayTrigger>
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-4">
                  <Spinner animation="border" variant="primary" size="sm" />
                  <div className="mt-1 text-muted small">
                    Memuat antrian approval...
                  </div>
                </td>
              </tr>
            ) : paginatedList.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center py-4 text-muted">
                  {hasAnyFilter
                    ? "Tidak ada antrian yang cocok dengan filter pencarian"
                    : "Tidak ada antrian persetujuan"}
                </td>
              </tr>
            ) : (
              paginatedList.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="px-3 py-2">
                    <div
                      className="fw-bold text-dark mb-1 text-truncate"
                      style={{ maxWidth: "260px" }}
                    >
                      {item.name}
                    </div>
                    <div
                      className="text-muted text-truncate small"
                      style={{ maxWidth: "260px" }}
                    >
                      {item.item}
                    </div>
                  </td>
                  <td className="px-3 py-2 fw-semibold text-primary">
                    {item.amount || "-"}
                  </td>
                  <td className="px-3 py-2 text-muted">
                    {item.date
                      ? new Date(item.date).toLocaleDateString("id-ID")
                      : "-"}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <OverlayTrigger
                      placement="top"
                      overlay={
                        <Tooltip id={`tt-proc-${item.id || idx}`}>
                          Proses Persetujuan Pinjaman
                        </Tooltip>
                      }
                    >
                      <Button
                        variant="primary"
                        size="sm"
                        className="rounded-pill px-3 py-1 shadow-sm d-inline-flex align-items-center gap-1 border-0"
                        style={{ fontWeight: 600, fontSize: "12px", transition: "all 0.2s" }}
                        onClick={() => onProcessApproval(item)}
                        aria-label="Proses Approval"
                      >
                        <CheckCircle size={14} weight="bold" aria-hidden="true" />
                        <span>Proses</span>
                      </Button>
                    </OverlayTrigger>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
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
