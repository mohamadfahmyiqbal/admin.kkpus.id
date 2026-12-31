import { Users, Confetti, PencilSimple, Trash } from "phosphor-react";

export const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

export const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Ags",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export const getStatusBadge = (status) => {
  switch (status) {
    case "ACTIVE":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-blue-600 text-white">
          ACTIVE
        </span>
      );
    case "OPEN":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
          OPEN
        </span>
      );
    case "COMPLETED":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-neutral-900 text-white">
          COMPLETED
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold bg-neutral-500 text-white">
          {status || "DRAFT"}
        </span>
      );
  }
};

const iconButton = ({ children, onClick, title, color }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`p-1 rounded-full border shadow-sm text-sm ${color}`}
    aria-label={title}
  >
    {children}
  </button>
);

const ArisanBatchRow = ({
  batch,
  onViewParticipant,
  onViewDraw,
  onEdit,
  onDelete,
}) => {
  const startM = batch.period_start_month
    ? monthNames[batch.period_start_month - 1]
    : "";

  return (
    <tr className="border-b" style={{ borderColor: "#f8fafc" }}>
      <td
        className="px-3 py-3 text-center"
        style={{
          position: "sticky",
          left: 0,
          zIndex: 1,
          backgroundColor: "#fff",
          borderRight: "1px solid #e2e8f0",
        }}
      >
        <div className="flex justify-center gap-1">
          <iconButton
            color="text-blue-600 border-blue-600/20 bg-blue-600/5 hover:bg-blue-600/10"
            onClick={() => onViewParticipant(batch.arisan_batch_id)}
            title="Kelola Peserta"
          >
            <Users size={18} aria-hidden="true" />
          </iconButton>
          <iconButton
            color="text-amber-500 border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10"
            onClick={() => onViewDraw(batch)}
            title="Pencairan/Kocokan"
          >
            <Confetti size={18} aria-hidden="true" />
          </iconButton>
          <iconButton
            color="text-blue-600 border-blue-600/20 bg-blue-600/5 hover:bg-blue-600/10"
            onClick={() => onEdit(batch)}
            title="Edit Batch"
          >
            <PencilSimple size={18} aria-hidden="true" />
          </iconButton>
          <iconButton
            color="text-rose-500 border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10"
            onClick={() => onDelete(batch.arisan_batch_id)}
            title="Hapus Batch"
          >
            <Trash size={18} aria-hidden="true" />
          </iconButton>
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="font-medium text-neutral-900">{startM}</div>
        <small className="text-neutral-500">{batch.period_start_year}</small>
      </td>
      <td className="px-4 py-3 text-center">
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-medium bg-neutral-100 text-neutral-900 border-neutral-200">
          {batch.category || "Arisan"}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="font-bold text-neutral-900 mb-1">{batch.program_name}</div>
        <div className="text-neutral-500 text-sm">
          <span className="font-medium">Batch:</span> {batch.batch_name}
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-medium bg-neutral-100 text-neutral-900 border-neutral-200">
          <Users size={14} className="mr-1 text-blue-600" aria-hidden="true" />
          <span className="text-blue-600">
            {batch.participant_count || 0}
          </span>{" "}
          / <span className="text-neutral-500">{batch.participants_quota}</span>
        </span>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="font-bold text-neutral-900">{batch.cooperation_months}</div>
        <small className="text-neutral-500">Bln</small>
      </td>
      <td className="px-4 py-3 text-end">
        <div className="font-medium">{formatCurrency(batch.monthly_installment)}</div>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="font-bold text-neutral-900">
          {batch.jumlah_keberangkatan || "-"}
        </div>
        <small className="text-neutral-500">Orang</small>
      </td>
      <td className="px-4 py-3 text-end">
        <div className="font-bold text-emerald-600">
          {formatCurrency(batch.target_amount)}
        </div>
      </td>
      <td className="px-4 py-3 text-center">{getStatusBadge(batch.status)}</td>
    </tr>
  );
};

export default ArisanBatchRow;
