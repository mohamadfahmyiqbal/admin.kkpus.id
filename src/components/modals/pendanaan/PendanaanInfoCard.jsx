
import { ClockCounterClockwise } from "phosphor-react";
import ProtectedDocViewer from "./ProtectedDocViewer";

const PendanaanInfoCard = ({
  transaction,
  formatCurrency,
  getEvidenceUrl,
}) => {
  return (
    <div className="mb-4">
      <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
        <ClockCounterClockwise size={18} className="text-muted" aria-hidden="true" />
        Informasi Pendanaan
      </h6>
      <div className="border rounded-2xl overflow-hidden bg-white shadow-sm" style={{ borderColor: "#f1f5f9" }}>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Nama Usaha</span>
          <span className="font-semibold text-neutral-900 text-right">
            {transaction.business_name ||
              transaction.business_profile?.business_name ||
              "-"}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Nama Pemilik Usaha</span>
          <span className="font-semibold text-neutral-900 text-right">
            {transaction.member ||
              transaction.owner_name ||
              transaction.member_name ||
              transaction.name ||
              "-"}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Sektor Bisnis Utama</span>
          <span className="font-semibold text-neutral-900 text-right">
            {transaction.business_sector ||
              transaction.business_profile?.business_sector ||
              "-"}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-start border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Alamat Lengkap Tempat Usaha</span>
          <span
            className="font-semibold text-neutral-900 text-right"
            style={{ maxWidth: "60%" }}
          >
            {transaction.business_address ||
              transaction.business_profile?.business_address ||
              "-"}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Estimasi Omset Tahunan Saat Ini</span>
          <span className="font-semibold text-neutral-900 text-right">
            Rp{" "}
            {(
              transaction.estimated_yearly_turnover ||
              (transaction.business_profile?.monthly_revenue || 0) * 12 ||
              0
            ).toLocaleString("id-ID")}
          </span>
        </div>

        {/* Rencana Pendanaan Section */}
        <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50">
          <span className="text-neutral-500 text-xs font-bold">Rencana Pendanaan</span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Tujuan Penggunaan Dana</span>
          <span className="font-bold text-neutral-900 text-sm text-right truncate w-[60%]">
            {transaction.purpose || transaction.funding_purpose || "-"}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Target Dana yang Dibutuhkan</span>
          <span className="font-bold text-blue-600 text-xs text-right">
            {formatCurrency(
              transaction.amount_requested || transaction.target_amount || 0
            )}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Periode Pengembalian Modal</span>
          <span className="font-bold text-neutral-900 text-xs text-right">
            {transaction.tenure || transaction.return_period || "-"} Bulan
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium text-wrap" style={{ maxWidth: "50%" }}>
            Estimasi Omset Selama Periode Pendanaan (Bulanan)
          </span>
          <span className="font-semibold text-neutral-900 text-right">
            Rp{" "}
            {(
              transaction.estimated_monthly_turnover ||
              transaction.business_profile?.monthly_revenue ||
              0
            ).toLocaleString("id-ID")}
          </span>
        </div>
        <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium">Tawaran Bagi Hasil Investor (%)</span>
          <span className="font-semibold text-neutral-900 text-right">
            {transaction.investor_profit_share ||
              transaction.profit_share ||
              0}
            %
          </span>
        </div>

        {/* Dokumen Section */}
        <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50">
          <span className="text-neutral-500 text-xs font-bold">
            Dokumen Legalitas & Pendukung
          </span>
        </div>
        <div className="px-4 py-3 flex flex-col border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium mb-2">
            Bukti Kepemilikan Usaha
          </span>
          {transaction.file_evidence ? (
            <div
              className="border rounded overflow-hidden"
              style={{ height: "300px" }}
            >
              <ProtectedDocViewer
                url={getEvidenceUrl(transaction, "evidence")}
                title="Bukti Kepemilikan"
              />
            </div>
          ) : (
            <span className="text-neutral-500 text-xs">-</span>
          )}
        </div>
        <div className="px-4 py-3 flex flex-col border-b border-neutral-200 bg-transparent">
          <span className="text-neutral-500 text-xs font-medium mb-2">
            Bukti Kerjasama / Kontrak (Opsional)
          </span>
          {transaction.contract_proof ? (
            <div
              className="border rounded overflow-hidden"
              style={{ height: "300px" }}
            >
              <ProtectedDocViewer
                url={getEvidenceUrl(transaction, "contract_proof")}
                title="Bukti Kerjasama"
              />
            </div>
          ) : (
            <span className="text-neutral-500 text-xs">-</span>
          )}
        </div>
        <div className="px-4 py-3 flex flex-col bg-transparent border-0">
          <span className="text-neutral-500 text-xs font-medium mb-2">
            Dokumen Pendukung Tambahan
          </span>
          {transaction.additional_documents ? (
            <div
              className="border rounded overflow-hidden"
              style={{ height: "300px" }}
            >
              <ProtectedDocViewer
                url={getEvidenceUrl(transaction, "additional_documents")}
                title="Dokumen Pendukung"
              />
            </div>
          ) : (
            <span className="text-neutral-500 text-xs">-</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default PendanaanInfoCard;
