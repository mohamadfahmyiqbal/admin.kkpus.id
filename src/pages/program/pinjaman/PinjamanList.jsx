/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import dashboardService from "../../../utils/api/UDashboard";
import jualBeliService from "../../../utils/api/UJualBeli";
import JualBeliSetoranModal from "../../../components/modals/JualBeliSetoranModal";
import ProgramApprovalModal from "../../../components/modals/ProgramApprovalModal";
import TransactionDetailModal from "../../../components/modals/TransactionDetailModal";
import ManualPaymentApprovalModal from "../../../components/modals/ManualPaymentApprovalModal";
import ImportPinjamanModal from "./components/ImportPinjamanModal";
import PinjamanListHeader from "./components/PinjamanListHeader";
import PinjamanTable from "./components/PinjamanTable";
import PinjamanApprovalTable from "./components/PinjamanApprovalTable";
import exportToExcel from "../../../utils/helpers/exportToExcel";
import { maxZero, subtractAmounts, toDecimal, toNumber } from "../../../utils/money";

const PinjamanList = () => {
  const [activeTab, setActiveTab] = useState("list");
  const [filters, setFilters] = useState({
    anggota: "",
    jenis_pinjaman: "",
    jumlah_pinjaman: "",
    tenor: "",
    cicilan: "",
    piutang: "",
    status_cicilan: "",
    status_approval: "",
  });
  const [transactions, setTransactions] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modals state
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedApprovalTx, setSelectedApprovalTx] = useState(null);

  const [showManualModal, setShowManualModal] = useState(false);
  const [selectedManualTx, setSelectedManualTx] = useState(null);

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedDetailTx, setSelectedDetailTx] = useState(null);

  const [showSetoranModal, setShowSetoranModal] = useState(false);
  const [selectedSetoranTx, setSelectedSetoranTx] = useState(null);

  const [showImportModal, setShowImportModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [historyRes, dashRes] = await Promise.all([
        jualBeliService.getFinancingHistory({ type: "pinjaman", all: true }),
        dashboardService.getAdminDashboardData(),
      ]);

      if (historyRes.data?.status) {
        setTransactions(
          historyRes.data.data.transactions || historyRes.data.data || []
        );
      }

      if (dashRes.data?.success) {
        const programPending = (
          dashRes.data.data.pendingCategorized?.program || []
        ).filter((item) => !(item.item || "").toLowerCase().includes("arisan"));
        setPendingApprovals(programPending);
      }
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: "Gagal memuat data pinjaman" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const totalRequired = toDecimal(item.amount_requested)
        .plus(item.margin_amount)
        .minus(item.down_payment);
      const paidAmount = toDecimal(item.paid_amount);
      const remainingDebt = toNumber(
        maxZero(subtractAmounts(totalRequired, paidAmount))
      );
      const isPaidOff =
        paidAmount.gte(totalRequired) && totalRequired.gt(0)
          ? "Lunas"
          : "Belum Lunas";

      const memberQuery = (filters.anggota || "").toLowerCase().trim();
      const memberName = (item.member_name || "").toLowerCase();
      const financingId = (item.financing_id || "").toLowerCase();

      if (
        memberQuery &&
        !memberName.includes(memberQuery) &&
        !financingId.includes(memberQuery)
      ) {
        return false;
      }

      const jenis = (
        item.category ||
        item.purpose ||
        "Pinjaman Lunak"
      ).toLowerCase();
      if (
        filters.jenis_pinjaman &&
        !jenis.includes(filters.jenis_pinjaman.toLowerCase().trim())
      ) {
        return false;
      }

      const checkNumeric = (filterVal, numVal) => {
        if (!filterVal) return true;
        const clean = filterVal.replace(/\D/g, "");
        const formatted = formatCurrency(numVal).toLowerCase();
        return (
          String(numVal || 0).includes(clean) ||
          formatted.includes(filterVal.toLowerCase().trim())
        );
      };

      if (!checkNumeric(filters.jumlah_pinjaman, item.amount_requested)) {
        return false;
      }

      const tenorVal = String(
        item.cooperation_months || item.tenure || item.tenor_months || "-"
      );
      if (
        filters.tenor &&
        !tenorVal.toLowerCase().includes(filters.tenor.toLowerCase().trim())
      ) {
        return false;
      }

      const cicilanVal =
        item.monthly_installment || item.installment_amount || 0;
      if (!checkNumeric(filters.cicilan, cicilanVal)) {
        return false;
      }

      if (!checkNumeric(filters.piutang, remainingDebt)) {
        return false;
      }

      if (
        filters.status_cicilan &&
        isPaidOff.toLowerCase() !== filters.status_cicilan.toLowerCase()
      ) {
        return false;
      }

      if (
        filters.status_approval &&
        (item.status || "").toUpperCase() !==
          filters.status_approval.toUpperCase()
      ) {
        return false;
      }

      return true;
    });
  }, [transactions, filters, formatCurrency]);

  const handleViewInvoice = (tx) => {
    setSelectedDetailTx({
      id: tx.financing_id || tx.id,
      transaction_id: tx.financing_id || tx.id,
      member: tx.member_name || tx.name || "Anggota",
      full_name: tx.member_name || tx.name || "Anggota",
      member_id: tx.member_id || "-",
      date: tx.created_at || new Date().toISOString(),
      amount: tx.amount_requested,
      product_name: tx.category || tx.purpose || "Pinjaman Lunak",
      type: "Pinjaman Lunak",
      status: tx.status,
    });
    setShowDetailModal(true);
  };

  const handleViewTransaksi = (tx) => {
    setSelectedSetoranTx(tx);
    setShowSetoranModal(true);
  };

  const handleProcessApproval = (item) => {
    if (item.is_manual_payment) {
      setSelectedManualTx(item);
      setShowManualModal(true);
      return;
    }
    setSelectedApprovalTx(item);
    setShowApprovalModal(true);
  };

  const handleExportPinjaman = () => {
    if (!transactions || transactions.length === 0) {
      Swal.fire("Info", "Tidak ada data pinjaman untuk diexport.", "info");
      return;
    }

    const hasActiveFilter = Object.values(filters).some((v) => Boolean(v));
    const targetData = hasActiveFilter ? filteredTransactions : transactions;

    if (!targetData || targetData.length === 0) {
      Swal.fire(
        "Info",
        "Tidak ada data pinjaman yang cocok dengan filter untuk diexport.",
        "info"
      );
      return;
    }

    const exportRows = targetData.map((item, idx) => {
      const totalRequired = toDecimal(item.amount_requested)
        .plus(item.margin_amount)
        .minus(item.down_payment);
      const paidAmount = toDecimal(item.paid_amount);
      const remainingDebt = toNumber(
        maxZero(subtractAmounts(totalRequired, paidAmount))
      );
      const isPaidOff =
        paidAmount.gte(totalRequired) && totalRequired.gt(0)
          ? "Lunas"
          : "Belum Lunas";

      return {
        No: idx + 1,
        "No Transaksi": item.financing_id || item.id || "-",
        Anggota: item.member_name || item.name || "-",
        "Jenis Pinjaman": item.category || item.purpose || "Pinjaman Lunak",
        "Jumlah Pinjaman": Number(item.amount_requested || 0),
        "Tenor (Bulan)":
          item.cooperation_months || item.tenure || item.tenor_months || "-",
        "Cicilan / Bulan": Number(
          item.monthly_installment || item.installment_amount || 0
        ),
        "Total Tagihan": toNumber(totalRequired),
        "Total Terbayar": Number(item.paid_amount || 0),
        "Sisa Piutang": remainingDebt,
        "Status Cicilan": isPaidOff,
        "Status Approval": item.status || "-",
        "Tanggal Pengajuan": item.created_at
          ? new Date(item.created_at).toLocaleDateString("id-ID")
          : "-",
      };
    });

    const today = new Date().toISOString().split("T")[0];
    exportToExcel(exportRows, `Data_Pinjaman_Lunak_${today}`);
  };

  return (
    <div className="simpanan-dashboard py-4 px-3 md:px-4">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-3 animate-fade-in">
        <div>
          <p className="text-neutral-500 text-xs mb-0">
            Kelola dan pantau transaksi pinjaman lunak anggota.
          </p>
        </div>
      </div>

      <div className="border shadow-sm rounded-xl overflow-hidden animate-fade-in h-full" aria-busy={loading}>
        <div className="p-0">
          <div role="tablist" aria-label="Tab Pinjaman" className="global-tabs border-0 flex-nowrap overflow-x-auto mb-3 px-4 pt-3">
            <button
              role="tab"
              aria-selected={activeTab === "list"}
              onClick={() => setActiveTab("list")}
              className={`font-medium inline-flex items-center px-3 py-2 rounded-lg transition-colors ${activeTab === "list" ? "bg-navy-600 text-white shadow-sm" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}
            >
              Daftar Pinjaman
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "approval"}
              onClick={() => setActiveTab("approval")}
              className={`font-medium inline-flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${activeTab === "approval" ? "bg-navy-600 text-white shadow-sm" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}
            >
              <span>Approval</span>
              {pendingApprovals.length > 0 && (
                <span
                  className="badge rounded-full bg-danger text-white text-[10px] px-2 py-0.5"
                  aria-label={`${pendingApprovals.length} persetujuan menunggu`}
                >
                  {pendingApprovals.length}
                </span>
              )}
            </button>
          </div>

          {/* Tab panels */}
          {activeTab === "list" && (
            <>
              <PinjamanListHeader
                onRefresh={fetchData}
                loading={loading}
                onOpenImport={() => setShowImportModal(true)}
                onExport={handleExportPinjaman}
                hasData={transactions && transactions.length > 0}
              />
              <PinjamanTable
                loading={loading}
                filteredTransactions={transactions}
                filters={filters}
                setFilters={setFilters}
                formatCurrency={formatCurrency}
                onViewInvoice={handleViewInvoice}
                onViewTransaksi={handleViewTransaksi}
              />
            </>
          )}
          {activeTab === "approval" && (
            <PinjamanApprovalTable
              loading={loading}
              pendingApprovals={pendingApprovals}
              onProcessApproval={handleProcessApproval}
            />
          )}
        </div>
      </div>

      {/* Program Approval Modal */}
      <ProgramApprovalModal
        show={showApprovalModal}
        onHide={() => {
          setShowApprovalModal(false);
          fetchData();
        }}
        transaction={
          selectedApprovalTx
            ? {
                id: selectedApprovalTx.id,
                member: selectedApprovalTx.name,
                member_name: selectedApprovalTx.name,
                member_id: selectedApprovalTx.member_id,
                date: selectedApprovalTx.date,
                amount_requested:
                  selectedApprovalTx.principal_amount ||
                  selectedApprovalTx.amount_requested,
                principal_amount:
                  selectedApprovalTx.amount ||
                  selectedApprovalTx.principal_amount,
                item: selectedApprovalTx.item,
                item_name: selectedApprovalTx.item,
                down_payment: selectedApprovalTx.down_payment,
                tenure:
                  selectedApprovalTx.tenure || selectedApprovalTx.term_count,
                monthly_installment: selectedApprovalTx.monthly_installment,
                disbursement_method:
                  selectedApprovalTx.disbursement_method ||
                  selectedApprovalTx.metode_pencairan,
                metode_pencairan:
                  selectedApprovalTx.metode_pencairan ||
                  selectedApprovalTx.disbursement_method,
                bank_name:
                  selectedApprovalTx.bank_name || selectedApprovalTx.bank_tujuan,
                bank_tujuan:
                  selectedApprovalTx.bank_tujuan || selectedApprovalTx.bank_name,
                bank_account_no:
                  selectedApprovalTx.bank_account_no ||
                  selectedApprovalTx.no_rekening,
                no_rekening:
                  selectedApprovalTx.no_rekening ||
                  selectedApprovalTx.bank_account_no,
                lokasi_pencairan: selectedApprovalTx.lokasi_pencairan,
                flow: selectedApprovalTx.flow,
                currentStep: selectedApprovalTx.currentStep,
                final_status: selectedApprovalTx.final_status,
                approvals: selectedApprovalTx.approvals,
                approvalChain: selectedApprovalTx.approvalChain,
              }
            : null
        }
        formatRp={formatCurrency}
      />

      {/* Manual Payment Approval Modal (Setoran Pinjaman) */}
      <ManualPaymentApprovalModal
        show={showManualModal}
        onHide={() => {
          setShowManualModal(false);
          setSelectedManualTx(null);
        }}
        transaction={selectedManualTx}
        onSuccess={() => fetchData()}
      />

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        transaction={selectedDetailTx}
        formatRupiah={formatCurrency}
      />

      {/* Jual Beli / Pinjaman Setoran Modal */}
      <JualBeliSetoranModal
        show={showSetoranModal}
        onHide={() => {
          setShowSetoranModal(false);
          fetchData();
        }}
        onVerificationSuccess={() => fetchData()}
        transaction={selectedSetoranTx}
        formatRp={formatCurrency}
      />

      {/* Import Pinjaman Modal */}
      <ImportPinjamanModal
        show={showImportModal}
        onHide={() => setShowImportModal(false)}
        onSuccess={() => fetchData()}
      />
    </div>
  );
};

export default PinjamanList;
