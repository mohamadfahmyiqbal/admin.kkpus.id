const PendanaanSummaryCards = ({ summary, formatCurrency }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
    <div className="bg-white border border-neutral-200 shadow-sm rounded-xl p-4 h-full">
      <h6 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
        TOTAL PEMBIAYAAN AKTIF
      </h6>
      <h3 className="text-xl font-bold text-emerald-600 mb-0">
        {formatCurrency(summary.pembiayaanAktif)}
      </h3>
    </div>
    <div className="bg-white border border-neutral-200 shadow-sm rounded-xl p-4 h-full">
      <h6 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
        BAGI HASIL / MARGIN
      </h6>
      <h3 className="text-xl font-bold text-emerald-500 mb-0">
        {formatCurrency(summary.labaBerjalan)}
      </h3>
    </div>
    <div className="bg-yellow-50 border border-yellow-200 shadow-sm rounded-xl p-4 h-full">
      <h6 className="text-xs font-bold uppercase tracking-wider text-yellow-700 mb-2">
        MENUNGGU PERSETUJUAN
      </h6>
      <h3 className="text-xl font-bold text-yellow-700 mb-0">
        {summary.pendingCount} Pengajuan
      </h3>
    </div>
  </div>
);

export default PendanaanSummaryCards;
