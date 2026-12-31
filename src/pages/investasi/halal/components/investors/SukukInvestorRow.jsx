import { Coins, CalendarBlank, UploadSimple, FileText } from "phosphor-react";
import { SukukInvestorStatusBadge, formatCurrency } from "./SukukInvestorStatusBadge";

const SukukInvestorRow = ({
  item,
  onOpenSchedule,
  onTriggerUpload,
  uploadingId,
}) => {
  const isUploading = uploadingId === (item.order_id || item.id);

  return (
    <tr
      className="border-b border-neutral-200 transition-colors duration-200"
    >
      <td className="text-center px-4">
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => onOpenSchedule(item, "pengembalian")}
            className="inline-flex items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-all duration-200 w-9 h-9 text-emerald-600"
            title="Jadwal Pengembalian Pokok"
            aria-label="Jadwal Pengembalian Pokok"
          >
            <Coins size={18} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenSchedule(item, "imbal_hasil")}
            className="inline-flex items-center justify-center rounded-full bg-sky-50 border border-sky-200 hover:bg-sky-100 transition-all duration-200 w-9 h-9 text-sky-600"
            title="Jadwal Imbal Hasil"
            aria-label="Jadwal Imbal Hasil"
          >
            <CalendarBlank size={18} aria-hidden="true" />
          </button>

          {item.status === "WITHDRAWAL_REQUESTED" && (
            <button
              type="button"
              disabled={isUploading}
              onClick={() => onTriggerUpload(item.order_id || item.id)}
              className={`inline-flex items-center justify-center rounded-full bg-navy-50 border border-navy-200 hover:bg-navy-100 transition-all duration-200 w-9 h-9 text-navy-600 ${isUploading ? "opacity-60 cursor-not-allowed" : ""}`}
              title="Upload Bukti Transfer Pencairan"
              aria-label="Upload Bukti Transfer Pencairan"
            >
              {isUploading ? (
                <span className="inline-block h-4 w-4 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin" role="status" aria-hidden="true" />
              ) : (
                <UploadSimple size={16} aria-hidden="true" />
              )}
            </button>
          )}

          {item.status === "WITHDRAWN" && item.transfer_proof && (
            <button
              type="button"
              onClick={() =>
                window.open(
                  `https://api.kkpus.id/api/${item.transfer_proof}`,
                  "_blank"
                )
              }
              className="inline-flex items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-all duration-200 w-9 h-9 text-emerald-600"
              title="Lihat Bukti Transfer"
              aria-label="Lihat Bukti Transfer"
            >
              <FileText size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </td>
      <td className="text-neutral-900">
        <div className="font-bold">{item.member_name}</div>
        <div className="text-neutral-500 text-xs font-medium mt-1">
          ID: {item.member_no}
        </div>
      </td>
      <td className="text-center font-medium text-neutral-900">
        {item.lembar} lb
      </td>
      <td className="font-bold text-end text-neutral-900">
        {formatCurrency(item.amount)}
      </td>
      <td className="font-bold text-end text-emerald-600">
        {formatCurrency(item.pengembalian)}
      </td>
      <td className="font-bold text-end text-sky-600">
        {formatCurrency(item.imbal_hasil)}
      </td>
      <td className="text-center px-4">
        <SukukInvestorStatusBadge status={item.status} />
      </td>
    </tr>
  );
};

export default SukukInvestorRow;