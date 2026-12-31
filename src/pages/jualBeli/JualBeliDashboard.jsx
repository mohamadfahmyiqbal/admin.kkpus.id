import { useState, useEffect, useMemo } from "react";
import { MagnifyingGlass } from "phosphor-react";
import * as XLSX from "xlsx";
import jualBeliService from "../../utils/api/UJualBeli";
import JualBeliApprovalModal from "../../components/modals/JualBeliApprovalModal";
import JualBeliSetoranModal from "../../components/modals/JualBeliSetoranModal";
import Swal from "sweetalert2";

import JualBeliHeader from "./components/JualBeliHeader";
import JualBeliSummaryCards from "./components/JualBeliSummaryCards";
import JualBeliTable from "./components/JualBeliTable";
import ImportExcelModal from "./components/ImportExcelModal";

const tabBtn = (active) =>
  `rounded-full px-3 px-md-4 py-2 font-medium text-nowrap transition-colors ${
    active
      ? "bg-white border border-navy-600 text-navy-600 shadow-sm"
      : "border border-transparent text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
  }`;

const JualBeliDashboard = () => {
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [showApproval, setShowApproval] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showSetoran, setShowSetoran] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState("transaksi");

  const fetchTransactions = async (signal) => {
    setLoading(true);
    try {
      const res = await jualBeliService.getFinancingHistory({
        type: "jualbeli",
        all: true,
      });
      if (signal?.aborted) return;
      if (res.data?.status) {
        const data = res.data.data.transactions || res.data.data || [];
        setTransactions(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (signal?.aborted) return;
      Swal.fire({ icon: "error", title: "Error", text: "Gagal memuat data transaksi" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const abort = new AbortController();
    fetchTransactions(abort.signal);
    return () => abort.abort();
  }, []);

  const formatRp = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const handleExport = () => {
    try {
      const exportData = transactions.map((item, idx) => {
        const total =
          Number(item.item_price || item.amount_requested || 0) +
          Number(item.operational_cost || 0) +
          Number(item.margin_amount || 0);
        return {
          No: idx + 1,
          Anggota:
            item.nama_nasabah || item.member_name || item.user_id || "-",
          Type: item.category || "-",
          "Nama Barang": item.item_name || "-",
          "Total Jual Beli": total,
          DP: Number(item.down_payment || 0),
          "Tenor (Bulan)": item.cooperation_months,
          "Cicilan/Bulan": Number(item.monthly_installment || 0),
          Status: item.status,
        };
      });
      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Data Jual Beli");
      XLSX.writeFile(wb, "Laporan_Jual_Beli.xlsx");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: "Gagal export data" });
    }
  };

  const summary = useMemo(() => {
    let pembiayaanAktif = 0;
    let labaBerjalan = 0;
    let dpDiterima = 0;
    let pendingCount = 0;

    transactions.forEach((tx) => {
      if (tx.status === "PENDING") pendingCount++;
      if (
        tx.status === "APPROVED" ||
        tx.status === "ACTIVE" ||
        tx.status === "COMPLETED" ||
        tx.status === "PAID" ||
        tx.status === "LUNAS"
      ) {
        const totalReq =
          Number(tx.item_price || tx.amount_requested || 0) +
          Number(tx.operational_cost || 0);
        pembiayaanAktif += totalReq - Number(tx.down_payment || 0);
        labaBerjalan += Number(tx.margin_amount || 0);
        dpDiterima += Number(tx.down_payment || 0);
      }
    });

    return { pembiayaanAktif, labaBerjalan, dpDiterima, pendingCount };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    if (!searchTerm) return transactions;
    const term = searchTerm.toLowerCase();
    return transactions.filter(
      (tx) =>
        (tx.nama_nasabah || tx.member_name || tx.user_id || "")
          .toString()
          .toLowerCase()
          .includes(term) ||
        (tx.item_name || "").toLowerCase().includes(term)
    );
  }, [transactions, searchTerm]);

  const handleViewDetail = (tx) => {
    setSelectedTx(tx);
    setShowDetail(true);
  };

  const handleViewSetoran = (tx) => {
    setSelectedTx(tx);
    setShowSetoran(true);
  };

  const handleApprove = (tx) => {
    setSelectedTx(tx);
    setShowApproval(true);
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = (pageIds) => {
    setSelectedIds((prev) => {
      const allSelected = pageIds.every((id) => prev.includes(id));
      if (allSelected) {
        return prev.filter((id) => !pageIds.includes(id));
      } else {
        return [...new Set([...prev, ...pageIds])];
      }
    });
  };

  const handleDeleteSingle = async (tx) => {
    const id = tx.id || tx.financing_id;
    const name = tx.item_name || tx.purpose || "transaksi ini";
    const confirm = await Swal.fire({
      title: "Hapus Transaksi?",
      text: `Apakah Anda yakin ingin menghapus data ${name}? Semua riwayat cicilan terkait juga akan terhapus.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await jualBeliService.deleteJualBeli(id);
        if (res.data?.success) {
          Swal.fire("Berhasil", "Data transaksi berhasil dihapus.", "success");
          setSelectedIds((prev) => prev.filter((item) => item !== id));
          fetchTransactions();
        }
      } catch (err) {
        Swal.fire(
          "Gagal",
          err.response?.data?.message || "Gagal menghapus transaksi",
          "error"
        );
      }
    }
  };

  const handleDeleteBatch = async () => {
    if (selectedIds.length === 0) return;

    const confirm = await Swal.fire({
      title: "Hapus Data Terpilih?",
      text: `Apakah Anda yakin ingin menghapus ${selectedIds.length} data transaksi yang dipilih? Data yang sudah dihapus tidak dapat dikembalikan.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: `Ya, Hapus ${selectedIds.length} Data!`,
      cancelButtonText: "Batal",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await jualBeliService.deleteBatchJualBeli(selectedIds);
        if (res.data?.success) {
          Swal.fire(
            "Berhasil",
            res.data.message || "Data transaksi berhasil dihapus.",
            "success"
          );
          setSelectedIds([]);
          fetchTransactions();
        }
      } catch (err) {
        Swal.fire(
          "Gagal",
          err.response?.data?.message || "Gagal menghapus data transaksi",
          "error"
        );
      }
    }
  };

  return (
    <div className="simpanan-dashboard py-4 px-3 px-md-4">
      {/* Header Dashboard & Tombol Aksi */}
      <JualBeliHeader
        loading={loading}
        onRefresh={fetchTransactions}
        onExport={handleExport}
        onOpenImport={() => setShowImport(true)}
        selectedCount={selectedIds.length}
        onDeleteSelected={handleDeleteBatch}
      />

      {loading ? (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-neutral-200 mt-3 text-center py-10">
          <div className="relative h-8 w-8 mx-auto mb-2">
            <div className="animate-spin absolute h-8 w-8 rounded-full border-b-2 border-navy-600"></div>
          </div>
          <div className="text-neutral-500">Memuat data...</div>
        </div>
      ) : (
        <div className="animate-fade-in">
          {/* Ringkasan Kartu Statistik */}
          <JualBeliSummaryCards summary={summary} formatRp={formatRp} />

          {/* Daftar Tab Transaksi & Approval */}
          <div
            className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm overflow-hidden"
            style={{ minWidth: 0 }}
          >
            <div className="p-0">
              <div className="flex flex-col sm:flex-row justify-between items-center sm:items-center px-3 px-md-4 pt-3 mb-3 border-b border-neutral-200 gap-3">
                <div
                  className="global-tabs-wrapper mb-0 w-full sm:w-auto"
                  style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}
                >
                  <div
                    role="tablist"
                    aria-label="Kategori Transaksi Jual Beli"
                    className="inline-flex border-0 min-w-[max-content]"
                  >
                    <div role="presentation">
                      <button
                        onClick={() => setActiveTab("transaksi")}
                        role="tab"
                        aria-selected={activeTab === "transaksi"}
                        aria-controls="pane-transaksi"
                        className={tabBtn(activeTab === "transaksi")}
                      >
                        Daftar Transaksi
                      </button>
                    </div>
                    <div role="presentation">
                      <button
                        onClick={() => setActiveTab("approval")}
                        role="tab"
                        aria-selected={activeTab === "approval"}
                        aria-controls="pane-approval"
                        className={tabBtn(activeTab === "approval")}
                      >
                        Approval Pengajuan
                      </button>
                    </div>
                  </div>
                </div>
                <div
                  className="relative w-full"
                  style={{ maxWidth: "300px" }}
                >
                  <MagnifyingGlass
                    size={18}
                    className="absolute top-1/2 -translate-y-1/2 left-3 text-neutral-500"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    className="block w-full pl-9 py-2 rounded-full bg-neutral-100 border-none text-neutral-900 placeholder-neutral-400 focus:ring-1 focus:ring-navy-600 sm:text-sm"
                    placeholder="Cari anggota atau barang..."
                    aria-label="Filter cari anggota atau barang"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="tab-panels">
                {activeTab === "transaksi" && (
                  <JualBeliTable
                    list={filteredTransactions.filter(
                      (t) => t.status !== "PENDING"
                    )}
                    isApprovalTab={false}
                    formatRp={formatRp}
                    onViewDetail={handleViewDetail}
                    onViewSetoran={handleViewSetoran}
                    onApprove={handleApprove}
                    onDelete={handleDeleteSingle}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onToggleSelectAll={handleToggleSelectAll}
                  />
                )}
                {activeTab === "approval" && (
                  <JualBeliTable
                    list={filteredTransactions.filter(
                      (t) => t.status === "PENDING"
                    )}
                    isApprovalTab={true}
                    formatRp={formatRp}
                    onViewDetail={handleViewDetail}
                    onViewSetoran={handleViewSetoran}
                    onApprove={handleApprove}
                    onDelete={handleDeleteSingle}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onToggleSelectAll={handleToggleSelectAll}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <JualBeliApprovalModal
        show={showApproval}
        onHide={() => {
          setShowApproval(false);
          setSelectedTx(null);
        }}
        transaction={selectedTx}
        formatRp={formatRp}
      />
      <JualBeliApprovalModal
        show={showDetail}
        onHide={() => {
          setShowDetail(false);
          setSelectedTx(null);
        }}
        transaction={selectedTx}
        formatRp={formatRp}
        viewOnly={true}
      />
      <JualBeliSetoranModal
        show={showSetoran}
        onHide={() => {
          setShowSetoran(false);
          setSelectedTx(null);
        }}
        transaction={selectedTx}
        formatRp={formatRp}
      />
      <ImportExcelModal
        show={showImport}
        onHide={() => setShowImport(false)}
        onSuccess={() => fetchTransactions()}
      />
    </div>
  );
};

export default JualBeliDashboard;
