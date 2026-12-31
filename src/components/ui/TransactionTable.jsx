import {
  Eye,
  CheckCircle,
  Package,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowsDownUp,
  CaretUp,
  CaretDown,
  X,
} from "phosphor-react";
import EmptyState from "./EmptyState";

const getPaginationRange = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "...", totalPages];
  }
  if (currentPage >= totalPages - 3) {
    return [1, "...", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "...", currentPage - 1, currentPage + 1, "...", totalPages];
};

const PAGE_LINK =
  "flex items-center justify-center w-8 h-8 rounded border border-neutral-300 bg-white text-neutral-700 text-sm disabled:opacity-50 disabled:pointer-events-none hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-blue-600";
const PAGE_LINK_ACTIVE =
  "flex items-center justify-center w-8 h-8 rounded border border-blue-600 bg-blue-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/50";

const TransactionTable = ({
  transactions = [],
  loading = false,
  formatRupiah,
  pagination = null,
  onPageChange,
  onSearchChange,
  searchFilters = {},
  onApprove,
  onView,
  sortConfig = { key: "", direction: "asc" },
  onSort,
  pageSize,
  onPageSizeChange,
  showSearchRow = true,
  onResetFilter,
}) => {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-5 text-center text-neutral-500">
        <span
          className="h-4 w-4 border-2 border-neutral-300 border-t-blue-600 rounded-full animate-spin inline-block mr-2"
          aria-hidden="true"
        />
        <span className="text-xs font-semibold">Memuat data transaksi...</span>
      </div>
    );
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return { day: "-", time: "-" };
    const t = new Date(dateStr);
    if (isNaN(t.getTime())) return { day: String(dateStr), time: "-" };
    return {
      day: t.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      time: t.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
    };
  };

  const renderSortIcon = (key) => {
    if (!sortConfig || sortConfig.key !== key) {
      return (
        <ArrowsDownUp
          size={12}
          className="text-neutral-400 text-xs ml-1 opacity-50"
          aria-hidden="true"
        />
      );
    }
    return sortConfig.direction === "asc" ? (
      <CaretUp size={12} className="text-blue-600 text-xs ml-1 font-bold" aria-hidden="true" />
    ) : (
      <CaretDown size={12} className="text-blue-600 text-xs ml-1 font-bold" aria-hidden="true" />
    );
  };

  const renderStatusBadge = (tx) => {
    const raw = (tx.status || tx.raw_status || "").toUpperCase();
    const isCompleted =
      raw === "SELESAI" || raw === "COMPLETED" || raw === "PAID" || raw === "APPROVED";
    const isVerification =
      raw === "PENDING_VERIFICATION" ||
      (tx.status || "").toLowerCase().includes("verifikasi") ||
      Boolean(tx.is_manual_payment);
    const isRejected = raw === "REJECTED" || raw === "DITOLAK" || raw === "FAILED";

    if (isCompleted) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold text-xs bg-emerald-50 text-emerald-700 border border-emerald-200">
          Selesai
        </span>
      );
    }

    if (isVerification) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold text-xs bg-warning/10 text-warning border border-warning/20">
          Menunggu Verifikasi
        </span>
      );
    }

    if (isRejected) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold text-xs bg-danger/10 text-danger border border-danger/20">
          Ditolak
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold text-xs bg-info/10 text-info border border-info/20">
        {tx.status || "Pending"}
      </span>
    );
  };

  return (
    <>
      <div className="table-responsive">
        <table className="mb-0 custom-table-admin w-full" aria-label="Tabel transaksi simpanan anggota koperasi">
          <caption className="sr-only">Tabel transaksi simpanan anggota koperasi</caption>
          <thead className="bg-neutral-100">
            <tr>
              <th
                scope="col" role="columnheader"
                aria-sort={sortConfig.key === "date" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}
                aria-label="Urutkan waktu transaksi"
                className="py-3 px-4 text-xs font-semibold text-neutral-500 uppercase select-none"
                style={{ width: "175px", cursor: onSort ? "pointer" : "default" }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSort?.("date");
                  }
                }}
                onClick={() => onSort?.("date")}
              >
                <div className="flex items-center gap-1">
                  <span>Waktu Transaksi</span>
                  {onSort && renderSortIcon("date")}
                </div>
              </th>

              <th
                scope="col" role="columnheader"
                aria-sort={sortConfig.key === "member" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}
                aria-label="Urutkan nama anggota"
                className="py-3 px-4 text-xs font-semibold text-neutral-500 uppercase select-none"
                style={{ cursor: onSort ? "pointer" : "default" }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSort?.("member");
                  }
                }}
                onClick={() => onSort?.("member")}
              >
                <div className="flex items-center gap-1">
                  <span>Anggota</span>
                  {onSort && renderSortIcon("member")}
                </div>
              </th>

              <th className="py-3 px-4 text-xs font-semibold text-neutral-500 uppercase" scope="col" role="columnheader" style={{ minWidth: "160px" }}>
                Jenis Simpanan
              </th>

              <th
                scope="col" role="columnheader"
                aria-sort={sortConfig.key === "amount" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}
                aria-label="Urutkan nominal"
                className="py-3 px-4 text-xs font-semibold text-neutral-500 uppercase text-end"
                style={{ cursor: onSort ? "pointer" : "default", width: "150px" }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSort?.("amount");
                  }
                }}
                onClick={() => onSort?.("amount")}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Nominal</span>
                  {onSort && renderSortIcon("amount")}
                </div>
              </th>

              <th
                scope="col" role="columnheader"
                aria-sort={sortConfig.key === "status" ? (sortConfig.direction === "asc" ? "ascending" : "descending") : "none"}
                aria-label="Urutkan status"
                className="py-3 px-4 text-xs font-semibold text-neutral-500 uppercase text-center"
                style={{ width: "175px", cursor: onSort ? "pointer" : "default" }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSort?.("status");
                  }
                }}
                onClick={() => onSort?.("status")}
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Status</span>
                  {onSort && renderSortIcon("status")}
                </div>
              </th>

              <th
                scope="col" role="columnheader"
                className="py-3 px-3 text-xs font-semibold text-neutral-500 uppercase text-center text-nowrap"
                style={{ width: "110px", minWidth: "110px" }}
              >
                Aksi
              </th>
            </tr>
          </thead>

          {showSearchRow && (
            <tr className="bg-neutral-100/75">
              <th className="py-2 px-3">
                <input
                  type="text"
                  placeholder="Cari waktu..."
                  className="block w-full text-sm border border-neutral-300 rounded-md bg-white shadow-none py-1.5 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  onChange={(e) => onSearchChange?.("date", e.target.value)}
                  aria-label="Filter waktu transaksi"
                />
              </th>
              <th className="py-2 px-3">
                <input
                  type="text"
                  placeholder="Cari nama / no..."
                  className="block w-full text-sm border border-neutral-300 rounded-md bg-white shadow-none py-1.5 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  onChange={(e) => onSearchChange?.("member", e.target.value)}
                  aria-label="Filter nama atau nomor anggota"
                />
              </th>
              <th className="py-2 px-3">
                <input
                  type="text"
                  placeholder="Cari jenis simpanan..."
                  className="block w-full text-sm border border-neutral-300 rounded-md bg-white shadow-none py-1.5 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  value={searchFilters.type || ""}
                  onChange={(e) => onSearchChange?.("type", e.target.value)}
                  aria-label="Filter jenis simpanan"
                />
              </th>
              <th className="py-2 px-3">
                <input
                  type="text"
                  placeholder="Cari nominal..."
                  className="block w-full text-sm border border-neutral-300 rounded-md bg-white shadow-none py-1.5 px-3 text-end focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  value={searchFilters.amount || ""}
                  onChange={(e) => onSearchChange?.("amount", e.target.value)}
                  aria-label="Filter nominal"
                />
              </th>
              <th className="py-2 px-3">
                <select
                  className="block w-full text-sm border border-neutral-300 rounded-md bg-white py-1.5 px-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-center"
                  aria-label="Filter status transaksi"
                  value={searchFilters.status || ""}
                  onChange={(e) => onSearchChange?.("status", e.target.value)}
                >
                  <option value="">Semua Status</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                  <option value="Pending">Pending</option>
                  <option value="Ditolak">Ditolak</option>
                </select>
              </th>
              <th
                className="py-2 px-2 text-center text-nowrap"
                style={{ width: "110px", minWidth: "110px" }}
              >
                {Object.values(searchFilters || {}).some((v) => Boolean(v)) && (
                  <button
                    type="button"
                    className="border border-danger text-danger text-xs font-semibold bg-transparent rounded hover:bg-danger/50 px-2.5 py-1.5 outline-none"
                    onClick={onResetFilter}
                    title="Reset semua filter pencarian"
                    aria-label="Reset semua filter pencarian"
                  >
                    <X size={13} weight="bold" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </th>
            </tr>
          )}

          <tbody>
            {!transactions || transactions.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-0 border-none">
                  <EmptyState
                    icon={Package}
                    title="Belum Ada Transaksi"
                    message="Tidak ditemukan data transaksi untuk filter yang dipilih."
                    action={
                      onResetFilter ? (
                        <button
                          type="button"
                          className="mt-2 rounded-full border border-neutral-300 text-neutral-700 bg-white hover:bg-neutral-100 text-xs px-3 py-1.5"
                          style={{ minWidth: "44px", minHeight: "44px", padding: "0.5rem 1rem" }}
                          onClick={onResetFilter}
                        >
                          Reset Filter
                        </button>
                      ) : null
                    }
                  />
                </td>
              </tr>
            ) : (
              transactions.map((tx, rowIdx) => {
                const { day, time } = formatDateTime(tx.date || tx.created_at);
                const isDeposit =
                  tx.type === "Setoran" || tx.type === "Deposit" || !tx.type?.includes("Pencairan");
                const isCompleted =
                  tx.status === "Selesai" ||
                  tx.status === "COMPLETED" ||
                  tx.status === "APPROVED" ||
                  tx.raw_status === "COMPLETED";

                const isNeedsApproval =
                  tx.is_manual_payment ||
                  tx.raw_status === "PENDING_VERIFICATION" ||
                  tx.status === "PENDING_VERIFICATION";

                const isWithdrawalPending =
                  (tx.type === "Pencairan" || tx.type === "Pencairan Tabungan") && !isCompleted;

                return (
                  <tr key={tx.id || tx.transaction_id || rowIdx}>
                    {/* 1. Waktu */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="text-neutral-900 font-semibold text-sm">{day}</span>
                        <span className="text-neutral-500 text-xs flex items-center gap-1 mt-1">
                          <Clock size={11} weight="bold" aria-hidden="true" /> {time}
                        </span>
                      </div>
                    </td>

                    {/* 2. Anggota */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="text-neutral-900 font-semibold block text-sm mb-1">
                          {tx.member || tx.full_name || "Anggota"}
                        </span>
                        <span className="text-neutral-500 text-xs">
                          No. Anggota:{" "}
                          <strong className="text-neutral-900">
                            {tx.member_no || tx.member_id?.substring(0, 8) || "-"}
                          </strong>
                        </span>
                      </div>
                    </td>

                    {/* 3. Jenis Simpanan */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col align-items-start gap-1">
                        <span className="text-neutral-900 font-semibold text-sm">
                          {tx.product_name || "Simpanan"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold text-xs ${
                            isDeposit
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-danger/10 text-danger border border-danger/20"
                          }`}
                        >
                          {isDeposit ? (
                            <ArrowDownLeft size={11} weight="bold" aria-hidden="true" />
                          ) : (
                            <ArrowUpRight size={11} weight="bold" aria-hidden="true" />
                          )}
                          {tx.type || (isDeposit ? "Setoran" : "Pencairan")}
                        </span>
                      </div>
                    </td>

                    {/* 4. Nominal */}
                    <td className="py-3 px-4 text-end">
                      <div className="flex flex-col align-items-end">
                        <span
                          className={`font-semibold text-sm ${
                            isDeposit ? "text-emerald-600" : "text-danger"
                          }`}
                        >
                          {isDeposit ? "+" : "-"}
                          {formatRupiah ? formatRupiah(tx.amount) : `Rp ${Number(tx.amount || 0).toLocaleString("id-ID")}`}
                        </span>
                        {tx.balance && tx.balance !== "-" && (
                          <span className="text-neutral-500 text-xs">
                            Saldo: {formatRupiah ? formatRupiah(tx.balance) : tx.balance}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 5. Status */}
                    <td className="py-3 px-4 text-center">
                      {renderStatusBadge(tx)}
                    </td>

                    {/* 6. Aksi */}
                    <td className="py-3 px-3 text-center text-nowrap" style={{ width: "110px", minWidth: "110px" }}>
                      <div className="flex justify-center items-center gap-2">
                        {isNeedsApproval ? (
                          <button
                            type="button"
                            className="rounded-full p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            onClick={() => onApprove && onApprove(tx)}
                            aria-label="Verifikasi Pembayaran Manual"
                          >
                            <CheckCircle size={16} weight="bold" aria-hidden="true" />
                          </button>
                        ) : isWithdrawalPending ? (
                          <button
                            type="button"
                            className="rounded-full p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                            onClick={() => onApprove && onApprove(tx)}
                            aria-label="Proses Persetujuan Pencairan"
                            style={{ minWidth: "44px", minHeight: "44px" }}
                          >
                            <CheckCircle size={16} weight="bold" aria-hidden="true" />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          className="rounded-full p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                          onClick={() => onView && onView(tx)}
                          aria-label="Lihat Detail Transaksi"
                          style={{ minWidth: "44px", minHeight: "44px" }}
                        >
                          <Eye size={16} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex flex-col flex-sm-row flex-wrap justify-between items-center px-4 py-3 border-t border-neutral-200 gap-4 bg-white">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-neutral-500">
              {pagination.total_records > 0 ? (
                <>
                  Menampilkan{" "}
                  <strong className="text-neutral-900 font-semibold">
                    {(pagination.current_page - 1) * (pagination.per_page || 10) + 1}
                  </strong>{" "}
                  -{" "}
                  <strong className="text-neutral-900 font-semibold">
                    {Math.min(
                      pagination.current_page * (pagination.per_page || 10),
                      pagination.total_records
                    )}
                  </strong>{" "}
                  dari{" "}
                  <strong className="text-neutral-900 font-semibold">
                    {pagination.total_records}
                  </strong>{" "}
                  transaksi
                </>
              ) : (
                "0 data"
              )}
            </span>

            {onPageSizeChange && (
              <div className="flex items-center gap-1.5 ml-3">
                <span className="text-xs text-neutral-500">Baris:</span>
                <select
                  className="block w-[70px] text-[0.775rem] border border-neutral-300 rounded-md bg-white py-1.5 px-3 text-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                  value={pageSize || pagination.per_page || 10}
                  onChange={(e) => onPageSizeChange(Number(e.target.value))}
                  aria-label="Pilih jumlah baris per halaman"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            )}
          </div>

          {pagination.total_pages > 1 && (
            <div className="mb-0 custom-pagination flex flex-wrap justify-center gap-1">
              <button
                type="button"
                className={PAGE_LINK}
                disabled={pagination.current_page === 1}
                onClick={() => onPageChange?.(1)}
                aria-label="Halaman pertama"
              >
                <span className="sr-only">Halaman pertama</span>
                «
              </button>
              <button
                type="button"
                className={PAGE_LINK}
                disabled={pagination.current_page === 1}
                onClick={() => onPageChange?.(pagination.current_page - 1)}
                aria-label="Halaman sebelumnya"
              >
                <span className="sr-only">Halaman sebelumnya</span>
                ‹
              </button>
              {getPaginationRange(pagination.current_page, pagination.total_pages).map(
                (p, idx) =>
                  p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="rounded border border-neutral-300 bg-neutral-100 px-1.5 text-xs text-neutral-500">
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={p}
                      className={
                        p === pagination.current_page
                          ? PAGE_LINK_ACTIVE
                          : PAGE_LINK
                      }
                      onClick={() => onPageChange?.(p)}
                      aria-label={`Halaman ${p}`}
                      aria-current={p === pagination.current_page ? "page" : undefined}
                    >
                      {p}
                    </button>
                  )
              )}
              <button
                type="button"
                className={PAGE_LINK}
                disabled={pagination.current_page === pagination.total_pages}
                onClick={() => onPageChange?.(pagination.current_page + 1)}
                aria-label="Halaman berikutnya"
              >
                <span className="sr-only">Halaman berikutnya</span>
                ›
              </button>
              <button
                type="button"
                className={PAGE_LINK}
                disabled={pagination.current_page === pagination.total_pages}
                onClick={() => onPageChange?.(pagination.total_pages)}
                aria-label="Halaman terakhir"
              >
                <span className="sr-only">Halaman terakhir</span>
                »
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default TransactionTable;
