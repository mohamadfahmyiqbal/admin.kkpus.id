export const renderApprovalBadge = (status) => {
  switch (status) {
    case "WAITING_APPROVAL":
      return (
        <span className="badge px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold bg-warning text-black border border-black/10 rounded">
          Menunggu Persetujuan
        </span>
      );
    case "APPROVED":
      return (
        <span className="badge px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold bg-success text-white rounded">
          Disetujui
        </span>
      );
    case "ACTIVE":
      return (
        <span className="badge px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold bg-navy-600 text-white rounded">
          Berjalan
        </span>
      );
    case "COMPLETED":
      return (
        <span className="badge px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold bg-info text-white rounded">
          Selesai
        </span>
      );
    case "REJECTED":
      return (
        <span className="badge px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold bg-danger text-white rounded">
          Ditolak
        </span>
      );
    default:
      return (
        <span className="badge px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold bg-neutral-200 text-neutral-700 rounded">
          {status || "-"}
        </span>
      );
  }
};
