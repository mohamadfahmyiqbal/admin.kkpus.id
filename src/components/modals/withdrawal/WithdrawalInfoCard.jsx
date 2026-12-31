import { FileText, User, Calendar, Bank, Money, Clock } from "phosphor-react";

export const WithdrawalInfoCard = ({
  transaction,
  isApprovedFinal,
  isRejectedFinal,
}) => {
  return (
    <div className="mb-4">
      <h6 className="text-sm font-bold text-neutral-900 mb-3 flex items-center gap-2">
        <FileText size={18} className="text-neutral-500" aria-hidden="true" />
        Informasi Pengajuan Lengkap
      </h6>
      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <User size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Nama Anggota</span>
          </div>
          <div className="text-right">
            <p className="mb-0 font-bold text-neutral-900 text-xs">
              {transaction.member || transaction.member_name || "-"}
            </p>
            <span className="text-xs text-neutral-500">
              ID: {transaction.member_id?.substring(0, 8) || transaction.member_no || "-"}
            </span>
          </div>
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <Calendar size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Tanggal Pengajuan</span>
          </div>
          <span className="font-bold text-neutral-900 text-xs">
            {transaction.date || transaction.created_at || "-"}
          </span>
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <Bank size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Rekening Tujuan</span>
          </div>
          <div className="text-right">
            <p className="mb-0 font-bold text-neutral-900 text-xs uppercase">
              {transaction.bank_name || transaction.destination_bank || "BCA"} •{" "}
              {transaction.account_number || transaction.destination_account_no || "1234567890"}
            </p>
            <span className="text-xs text-neutral-500 block mt-0.5">
              A/N {transaction.account_name || transaction.destination_account_name || transaction.member || "Anggota"}
            </span>
          </div>
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <Money size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Kategori Simpanan</span>
          </div>
          <span
            className="bg-info bg-opacity-10 text-info border border-info border-opacity-25 rounded-full px-3 py-2 text-xs font-bold"
          >
            {transaction.product_name || transaction.item || "Simpanan Sukarela"}
          </span>
        </div>

        <div className="px-4 py-3 flex items-center justify-between bg-transparent border-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <Clock size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Status Permohonan</span>
          </div>
          <span
            className={`px-3 py-2 rounded-full text-xs font-bold ${
              isApprovedFinal
                ? "bg-success text-white"
                : isRejectedFinal
                ? "bg-danger text-white"
                : "bg-warning text-white"
            }`}
          >
            {transaction.final_status || transaction.status || "Menunggu Persetujuan"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default WithdrawalInfoCard;
