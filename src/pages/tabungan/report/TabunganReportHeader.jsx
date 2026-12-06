import React from "react";

const TabunganReportHeader = React.memo(function TabunganReportHeader({
  onExportExcel,
  exportDisabled,
}) {
  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3 animate-fade-in">
      <div>
        <p className="text-muted small mb-0">
          Laporan pendaftaran, saldo, dan jurnal transaksi tabungan anggota.
        </p>
      </div>
      <div>
        <button
          type="button"
          className="btn btn-success d-flex align-items-center"
          onClick={onExportExcel}
          disabled={exportDisabled}
        >
          <i className="bi bi-file-earmark-excel me-2" aria-hidden="true" /> Export Excel
        </button>
      </div>
    </div>
  );
});

export default TabunganReportHeader;