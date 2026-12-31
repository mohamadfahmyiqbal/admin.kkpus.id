import { DownloadSimple } from "phosphor-react";

const JualBeliReportHeader = ({ onExport, loading, hasData }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center md:items-center mb-4 gap-3 animate-fade-in">
      <div>
        <p className="text-neutral-500 text-xs mb-0">
          Laporan neraca dan jurnal transaksi jual beli anggota.
        </p>
      </div>
      <div>
        <button
          onClick={onExport}
          disabled={loading || !hasData}
          className="inline-flex items-center gap-2 bg-emerald-500 text-white rounded-md shadow-sm font-medium px-4 py-2 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none transition-colors"
        >
          <DownloadSimple size={16} weight="bold" aria-hidden="true" />
          Export Excel
        </button>
      </div>
    </div>
  );
};

export default JualBeliReportHeader;
