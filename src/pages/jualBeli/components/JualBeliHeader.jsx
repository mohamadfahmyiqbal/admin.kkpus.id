import { ArrowClockwise, FileArrowDown, UploadSimple, Trash } from "phosphor-react";

const btnBase =
  "inline-flex items-center gap-1 gap-sm-2 font-medium shadow-sm rounded-md px-2 px-sm-3 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

const JualBeliHeader = ({
  loading,
  onRefresh,
  onExport,
  onOpenImport,
  selectedCount = 0,
  onDeleteSelected,
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center md:items-center mb-4 gap-3 animate-fade-in">
      <div>
        <p className="text-neutral-500 text-xs mb-0">
          Pantau dan kelola seluruh transaksi jual beli anggota koperasi.
        </p>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        {selectedCount > 0 && (
          <button
            className={`${btnBase} bg-[#ef4444] text-white hover:bg-[#dc2626] focus:ring-[#ef4444]`}
            onClick={onDeleteSelected}
            title="Hapus Transaksi Terpilih"
          >
            <Trash size={16} weight="bold" aria-hidden="true" />
            <span>Hapus ({selectedCount})</span>
          </button>
        )}
        <button
          className={`${btnBase} border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 focus:ring-neutral-300`}
          onClick={onRefresh}
          disabled={loading}
          title="Refresh Data"
        >
          <ArrowClockwise size={16} weight="bold" className={loading ? "animate-spin" : ""} aria-hidden="true" />
          <span className="hidden sm:inline">{loading ? "Refreshing..." : "Refresh"}</span>
        </button>
        <button
          className={`${btnBase} bg-navy-600 text-white hover:bg-navy-700 focus:ring-navy-600`}
          onClick={onExport}
          title="Export Laporan Excel"
        >
          <FileArrowDown size={16} weight="bold" aria-hidden="true" />
          <span>Export<span className="hidden sm:inline"> Laporan</span></span>
        </button>
        <button
          className={`${btnBase} bg-emerald-500 text-white hover:bg-emerald-600 focus:ring-emerald-600`}
          onClick={onOpenImport}
          title="Import Data Excel"
        >
          <UploadSimple size={16} weight="bold" aria-hidden="true" />
          <span>Import<span className="hidden sm:inline"> Excel</span></span>
        </button>
      </div>
    </div>
  );
};

export default JualBeliHeader;
