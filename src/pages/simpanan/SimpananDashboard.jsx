import React from "react";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Swal from "sweetalert2";
import {
  Wallet,
  Money,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowClockwise,
  UploadSimple,
  FileXls,
} from "phosphor-react";
import savingsService from "../../utils/api/USavings";
import { exportToExcel } from "../../utils/helpers/exportToExcel";
import TransactionTable from "../../components/ui/TransactionTable";
import { formatRupiah } from "../../utils/helpers";

const TransactionDetailModal = React.lazy(() =>
  import("../../components/modals/TransactionDetailModal")
);
const WithdrawalApprovalModal = React.lazy(() =>
  import("../../components/modals/WithdrawalApprovalModal")
);
const ManualPaymentApprovalModal = React.lazy(() =>
  import("../../components/modals/ManualPaymentApprovalModal")
);
const GenericImportModal = React.lazy(() =>
  import("../../components/modals/GenericImportModal")
);

const SummaryCard = ({ summary = {} }) => {
  const cards = [
    { title: "Total Semua Simpanan", value: summary.total_semua, icon: Wallet, color: "primary" },
    { title: "Total Simpanan Pokok", value: summary.total_pokok, icon: Money, color: "success" },
    { title: "Total Simpanan Wajib", value: summary.total_wajib, icon: ArrowDownLeft, color: "warning" },
    { title: "Total Simpanan Sukarela", value: summary.total_sukarela, icon: ArrowUpRight, color: "info" },
  ];

  const bgMap = {
    primary: "bg-navy-50 text-navy",
    success: "bg-emerald-100 text-emerald-600",
    warning: "bg-amber-100 text-amber-600",
    info: "bg-sky-100 text-sky-600",
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
      {cards.map((c) => (
        <div
          key={c.title}
          role="article"
          aria-label={`${c.title}: ${formatRupiah(c.value || 0)}`}
          className="bg-white rounded-xl shadow-sm p-4 flex flex-col h-[160px] justify-center"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-8 h-8 rounded-md flex-shrink-0 ${bgMap[c.color] || bgMap.primary}`}>
              <c.icon size={20} className={bgMap[c.color] || bgMap.primary} weight="bold" aria-hidden="true" />
            </div>
            <div>
              <p className="text-gray-500 font-semibold truncate text-xs uppercase">{c.title}</p>
              <h5 className="font-bold text-gray-900">{formatRupiah(c.value || 0)}</h5>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const SimpananDashboard = () => {
  const [activeType, setActiveType] = useState("POKOK");
  const [activeSukarelaCategory, setActiveSukarelaCategory] = useState("SETORAN");
  const [summary, setSummary] = useState({
    total_semua: 0,
    total_pokok: 0,
    total_wajib: 0,
    total_sukarela: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Column filter state for inputs in thead
  const [columnFilters, setColumnFilters] = useState({
    date: "",
    member: "",
    type: "",
    amount: "",
    status: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "date", direction: "desc" });

  const [selectedTx, setSelectedTx] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showManualApprovalModal, setShowManualApprovalModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [exporting, setExporting] = useState(false);

  const tabsWrapperRef = useRef(null);

  // Enable smooth horizontal scrolling on mouse wheel
  useEffect(() => {
    const el = tabsWrapperRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      if (e.deltaY !== 0 && el.scrollWidth > el.clientWidth) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  // Debounce search input for member query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSearchChange = (field, value) => {
    setColumnFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
    if (field === "member") {
      setSearchTerm(value);
    } else if (field === "status") {
      setStatusFilter(value);
    }
  };

  const handleResetFilters = () => {
    setColumnFilters({
      date: "",
      member: "",
      type: "",
      amount: "",
      status: "",
    });
    setSearchTerm("");
    setStatusFilter("");
    setPage(1);
  };

  const fetchSummary = async () => {
    try {
      const res = await savingsService.getAdminSavingsSummary(undefined);
      if (res.data?.status) {
        const data = res.data.data;
        if (data.bills && Array.isArray(data.bills)) {
          const pokok = data.bills.find((b) => b.item && b.item.toLowerCase().includes("pokok"));
          const wajib = data.bills.find((b) => b.item && b.item.toLowerCase().includes("wajib"));
          if (pokok) data.total_pokok = parseFloat(pokok.amount) || 0;
          if (wajib) data.total_wajib = parseFloat(wajib.amount) || 0;
        }
        setSummary(data);
      }
    } catch (err) {
      Swal.fire("Error", "Gagal mengambil ringkasan simpanan.", "error");
    }
  };

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        type: activeType,
        tx_category: activeType === "SUKARELA" ? activeSukarelaCategory : "SETORAN",
        page,
        limit,
        search: debouncedSearch,
        status: statusFilter || undefined,
      };
      const res = await savingsService.getAdminSavingsTransactions(params, undefined);
      if (res.data?.status) {
        setTransactions(res.data.data.transactions || []);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      Swal.fire("Error", "Gagal mengambil transaksi simpanan.", "error");
    } finally {
      setLoading(false);
    }
  }, [activeType, activeSukarelaCategory, page, limit, debouncedSearch, statusFilter]);

  useEffect(() => {
    fetchSummary();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleTypeSelect = (k) => {
    setActiveType(k);
    setPage(1);
    handleResetFilters();
    if (k !== "SUKARELA") setActiveSukarelaCategory("SETORAN");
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
  };

  // Filtering & sorting on the current page transactions
  const processedTransactions = useMemo(() => {
    let list = [...transactions];

    if (columnFilters.date) {
      const q = columnFilters.date.toLowerCase();
      list = list.filter((t) => {
        const d = (t.date || t.created_at || "").toLowerCase();
        return d.includes(q);
      });
    }
    if (columnFilters.type) {
      const q = columnFilters.type.toLowerCase();
      list = list.filter((t) => {
        const p = (t.product_name || t.type || "").toLowerCase();
        return p.includes(q);
      });
    }
    if (columnFilters.amount) {
      const q = columnFilters.amount.replace(/[^0-9]/g, "");
      list = list.filter((t) => {
        const amt = String(t.amount || "");
        return amt.includes(q);
      });
    }

    if (sortConfig.key) {
      list.sort((a, b) => {
        let valA = a[sortConfig.key];
        let valB = b[sortConfig.key];

        if (sortConfig.key === "date") {
          valA = new Date(a.date || a.created_at || 0).getTime();
          valB = new Date(b.date || b.created_at || 0).getTime();
        } else if (sortConfig.key === "amount") {
          valA = parseFloat(a.amount) || 0;
          valB = parseFloat(b.amount) || 0;
        } else if (sortConfig.key === "member") {
          valA = (a.member || a.full_name || "").toLowerCase();
          valB = (b.member || b.full_name || "").toLowerCase();
        } else if (sortConfig.key === "status") {
          valA = (a.status || "").toLowerCase();
          valB = (b.status || "").toLowerCase();
        }

        if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
        if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return list;
  }, [transactions, columnFilters, sortConfig]);

  const handleExportTransactions = async () => {
    setExporting(true);
    try {
      const params = {
        type: activeType,
        tx_category: activeType === "SUKARELA" ? activeSukarelaCategory : "SETORAN",
        limit: 5000,
        search: debouncedSearch || "",
        status: statusFilter || undefined,
      };

      const res = await savingsService.getAdminSavingsTransactions(params, undefined);
      const dataToProcess =
        res.data?.data?.transactions && res.data.data.transactions.length > 0
          ? res.data.data.transactions
          : transactions;

      if (!dataToProcess || dataToProcess.length === 0) {
        Swal.fire("Info", "Tidak ada data transaksi simpanan untuk diexport.", "info");
        return;
      }
      if (dataToProcess.length >= 5000) {
        Swal.fire("Info", "Data transaksi melebihi 5000 baris. Export dibatasi maksimal 5000 baris pertama.", "info");
      }

      const formattedData = dataToProcess.map((tx, idx) => {
        const dateObj = tx.date || tx.created_at ? new Date(tx.date || tx.created_at) : null;
        const dateStr = dateObj
          ? dateObj.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }) +
            " " +
            dateObj.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) +
            " WIB"
          : "-";

        const isCompleted =
          tx.status === "Selesai" ||
          tx.status === "COMPLETED" ||
          tx.status === "APPROVED" ||
          tx.raw_status === "COMPLETED";

        return {
          No: idx + 1,
          "Waktu Transaksi": dateStr,
          "No. Anggota": tx.member_no || tx.member_id || "-",
          "Nama Anggota": tx.member || tx.full_name || "-",
          "Jenis Simpanan": tx.product_name || activeType,
          "Tipe Transaksi":
            tx.type || (activeSukarelaCategory === "PENCAIRAN" ? "Pencairan" : "Setoran"),
          Nominal: parseFloat(tx.amount) || 0,
          Status: isCompleted ? "Selesai" : tx.status || "Pending",
        };
      });

      const typeLabel =
        activeType === "SUKARELA" ? `Sukarela_${activeSukarelaCategory}` : activeType;
      const today = new Date().toISOString().split("T")[0];
      exportToExcel(formattedData, `Transaksi_Simpanan_${typeLabel}_${today}`);
    } catch (err) {
      Swal.fire("Error", "Terjadi kesalahan saat mengekspor data simpanan.", "error");
    } finally {
      setExporting(false);
    }
  };

  const handleViewDetail = (tx) => {
    setSelectedTx(tx);
    if (
      tx.type === "Pencairan" ||
      tx.type === "Pencairan Tabungan" ||
      activeSukarelaCategory === "PENCAIRAN"
    ) {
      setShowApprovalModal(true);
    } else {
      setShowDetailModal(true);
    }
  };

  const handleApprove = (tx) => {
    setSelectedTx(tx);
    if (
      tx.is_manual_payment ||
      tx.raw_status === "PENDING_VERIFICATION" ||
      tx.status === "PENDING_VERIFICATION"
    ) {
      setShowManualApprovalModal(true);
    } else {
      setShowApprovalModal(true);
    }
  };

  return (
    <div className="pb-5">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-center md:items-center mb-4 gap-3" role="toolbar" aria-label="Aksi Dashboard Simpanan">
        <div>
          <p className="text-gray-500 text-xs mb-0">
            Pantau dan kelola seluruh transaksi simpanan anggota koperasi secara terstruktur.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-sm px-3 shadow-sm bg-white text-gray-500 border border-gray-300 disabled:opacity-50 disabled:pointer-events-none min-w-[44px] min-h-[44px] inline-flex items-center gap-2 transition-colors"
            onClick={() => {
              fetchSummary();
              fetchTransactions();
            }}
            disabled={loading}
            title="Refresh Data Transaksi"
            aria-label="Refresh data transaksi simpanan"
          >
            <ArrowClockwise size={16} weight="bold" className={loading ? "animate-spin" : ""} aria-hidden="true" />
            <span>{loading ? "Memuat..." : "Refresh"}</span>
          </button>

          <button
            type="button"
            className="flex items-center gap-2 rounded-sm px-3 shadow-sm bg-white text-success border border-gray-300 disabled:opacity-50 disabled:pointer-events-none min-w-[44px] min-h-[44px] inline-flex items-center gap-2 transition-colors"
            onClick={handleExportTransactions}
            disabled={exporting || loading}
            title="Export Data Transaksi Simpanan ke Excel"
            aria-label="Export data transaksi simpanan ke Excel"
          >
            <FileXls size={16} weight="bold" className="text-success" aria-hidden="true" />
            <span>{exporting ? "Mengekspor..." : "Export Excel"}</span>
          </button>

          <button
            type="button"
            className="flex items-center gap-2 rounded-sm px-3 shadow-sm bg-success text-white disabled:opacity-50 disabled:pointer-events-none min-w-[44px] min-h-[44px] inline-flex items-center gap-2 transition-colors"
            onClick={() => setShowImportModal(true)}
            title="Import Data Simpanan Excel"
            aria-label="Import data simpanan dari Excel"
          >
            <UploadSimple size={16} weight="bold" aria-hidden="true" />
            <span>Import Excel</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCard summary={summary} />

      {/* Main Table Card */}
      <div className="rounded-xl shadow-sm overflow-hidden">
        {/* Navigation Tabs (Pokok, Wajib, Sukarela) */}
        <div className="px-3 px-md-4 pt-3 pb-2 border-b bg-white">
          <div
            ref={tabsWrapperRef}
            className="tabs-scrollable-container mb-0 flex-grow-1"
            style={{
              overflowX: "auto",
              WebkitOverflowScrolling: "touch",
              maxWidth: "100%",
              minWidth: 0,
            }}
          >
            <div className="global-tabs border-0 flex-nowrap" role="tablist" aria-label="Kategori Simpanan" style={{
              display: "inline-flex",
              width: "max-content",
              minWidth: "max-content",
            }}>
              <div role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-controls="pane-simpanan-pokok"
                  aria-current={activeType === "POKOK" ? "true" : undefined}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 bg-white hover:bg-navy-50 ${activeType === "POKOK" ? "bg-navy-50 text-navy" : "text-gray-600"}`}
                  onClick={() => handleTypeSelect("POKOK")}
                >
                  Simpanan Pokok
                </button>
              </div>
              <div role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-controls="pane-simpanan-wajib"
                  aria-current={activeType === "WAJIB" ? "true" : undefined}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 bg-white hover:bg-navy-50 ${activeType === "WAJIB" ? "bg-navy-50 text-navy" : "text-gray-600"}`}
                  onClick={() => handleTypeSelect("WAJIB")}
                >
                  Simpanan Wajib
                </button>
              </div>
              <div role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-controls="pane-simpanan-sukarela"
                  aria-current={activeType === "SUKARELA" ? "true" : undefined}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 bg-white hover:bg-navy-50 ${activeType === "SUKARELA" ? "bg-navy-50 text-navy" : "text-gray-600"}`}
                  onClick={() => handleTypeSelect("SUKARELA")}
                >
                  Simpanan Sukarela
                </button>
              </div>
            </div>
          </div>

          {/* Sub-tabs for Sukarela (Setoran vs Pencairan) & Total Badge */}
          <div className="flex flex-wrap items-center justify-between justify-lg-end gap-2 gap-md-3 flex-shrink-0">
            {activeType === "SUKARELA" && (
              <div className="flex items-center gap-2">
                <span className="text-gray-500 font-bold uppercase text-[0.7rem]">Kategori:</span>
                <div className="flex items-center gap-1 rounded-full border p-1">
                  <button
                    type="button"
                    className={`rounded-full py-1 px-3 text-xs font-medium transition-colors ${activeSukarelaCategory === "SETORAN" ? "bg-white text-navy shadow-sm" : "text-gray-500"}`}
                    onClick={() => {
                      setActiveSukarelaCategory("SETORAN");
                      setPage(1);
                    }}
                    aria-label="Tampilkan transaksi setoran simpanan"
                    aria-pressed={activeSukarelaCategory === "SETORAN"}
                    style={{ minWidth: "44px", minHeight: "44px", padding: "8px 1rem" }}
                  >
                    <ArrowDownLeft size={14} className="text-success" weight="bold" aria-hidden="true" />
                    Setoran
                  </button>
                  <button
                    type="button"
                    className={`rounded-full py-1 px-3 text-xs font-medium transition-colors ${activeSukarelaCategory === "PENCAIRAN" ? "bg-white text-danger shadow-sm" : "text-gray-500"}`}
                    onClick={() => {
                      setActiveSukarelaCategory("PENCAIRAN");
                      setPage(1);
                    }}
                    aria-label="Tampilkan pencairan sukarela"
                    aria-pressed={activeSukarelaCategory === "PENCAIRAN"}
                    style={{ minWidth: "44px", minHeight: "44px", padding: "8px 1rem" }}
                  >
                    <ArrowUpRight size={14} className="text-danger" weight="bold" aria-hidden="true" />
                    Pencairan
                  </button>
                </div>
              </div>
            )}
            <span className="rounded-2xl px-3 py-1.5 text-xs font-medium bg-navy-50 text-navy">
              Total: {pagination?.total_records || transactions.length} Transaksi
            </span>
          </div>
        </div>

        {/* Table Body with In-Header Search Rows */}
        <div className="rounded-xl overflow-hidden">
          <TransactionTable
            transactions={processedTransactions}
            loading={loading}
            formatRupiah={formatRupiah}
            pagination={pagination}
            onPageChange={(p) => setPage(p)}
            onApprove={handleApprove}
            onView={handleViewDetail}
            sortConfig={sortConfig}
            onSort={handleSort}
            pageSize={limit}
            onPageSizeChange={(newSize) => {
              setLimit(newSize);
              setPage(1);
            }}
            showSearchRow={true}
            searchFilters={columnFilters}
            onSearchChange={handleSearchChange}
            onResetFilter={handleResetFilters}
          />
        </div>
      </div>

      {/* Lazy Loaded Modals with React.Suspense */}
      <React.Suspense fallback={<div className="flex items-center justify-center py-4"><svg className="animate-spin h-4 w-4 text-navy inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span className="ml-2 text-gray-500">Memuat...</span></div>}>
        {showDetailModal && (
          <TransactionDetailModal
            show={showDetailModal}
            onHide={() => setShowDetailModal(false)}
            transaction={selectedTx}
            formatRupiah={formatRupiah}
          />
        )}

        {showApprovalModal && (
          <WithdrawalApprovalModal
            show={showApprovalModal}
            onHide={() => setShowApprovalModal(false)}
            transaction={selectedTx}
            formatRupiah={formatRupiah}
            onSuccess={() => {
              fetchSummary();
              fetchTransactions();
            }}
          />
        )}

        {showManualApprovalModal && (
          <ManualPaymentApprovalModal
            show={showManualApprovalModal}
            onHide={() => setShowManualApprovalModal(false)}
            transaction={selectedTx}
            onSuccess={() => {
              fetchSummary();
              fetchTransactions();
            }}
          />
        )}

        {showImportModal && (
          <GenericImportModal
            show={showImportModal}
            onHide={() => setShowImportModal(false)}
            onSuccess={() => {
              fetchSummary();
              fetchTransactions();
            }}
            title="Import Data Transaksi Simpanan Anggota"
            templateEndpoint="/savings/template-import"
            importEndpoint="/savings/import"
            templateFileName="Template_Import_Simpanan.xlsx"
            instructionNotes={[
              "Pastikan kolom 'No. Anggota' sesuai dengan nomor anggota yang terdaftar di sistem.",
              "Nominal diisi nominal transaksi tanpa titik/koma (contoh: 100000). Baris dengan nominal kosong atau 0 akan otomatis dilewati.",
              "Format Tanggal Transaksi: YYYY-MM-DD (contoh: 2026-10-29).",
            ]}
          />
        )}
      </React.Suspense>
    </div>
  );
};

export default SimpananDashboard;