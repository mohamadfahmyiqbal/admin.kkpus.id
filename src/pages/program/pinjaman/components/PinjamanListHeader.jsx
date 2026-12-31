import { FileArrowDown, FileXls, ArrowClockwise } from "phosphor-react";
import { FaHandHoldingUsd } from "react-icons/fa";

const PinjamanListHeader = ({
  onRefresh,
  loading,
  onOpenImport,
  onExport,
  hasData,
}) => {
  return (
    <div className="p-3 border-b border-neutral-200 flex flex-wrap justify-between items-center gap-2 bg-neutral-100/50">
      <h6 className="mb-0 font-semibold text-neutral-900 flex items-center gap-2">
        <FaHandHoldingUsd size={18} className="text-navy-600" />
        Daftar Pinjaman Lunak
      </h6>
      <div className="flex flex-wrap gap-2">
        {onRefresh && (
          <button
            type="button"
            className="border shadow-sm inline-flex items-center gap-1 bg-white text-neutral-600 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-navy-600 rounded-md px-3 py-2 text-sm"
            onClick={onRefresh}
            disabled={loading}
            title="Segarkan Data Pinjaman"
          >
            <ArrowClockwise
              size={15}
              weight="bold"
              className={loading ? "animate-spin" : ""} aria-hidden="true" />
            <span className="hidden sm:inline">
              {loading ? "Memuat..." : "Refresh"}
            </span>
          </button>
        )}
        <button
          type="button"
          className="inline-flex items-center gap-1 bg-white border border-emerald-600 text-emerald-600 hover:bg-emerald-50 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/50 rounded-md px-3 py-2 text-sm"
          onClick={onExport}
          disabled={!hasData}
          title="Export Data Pinjaman ke Excel"
        >
          <FileXls
            size={15}
            weight="bold"
            className="text-emerald-600" aria-hidden="true" />
          <span>Export Excel</span>
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1 bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/50 rounded-md px-3 py-2 text-sm"
          onClick={onOpenImport}
          title="Import Data Pinjaman dari Excel"
        >
          <FileArrowDown size={15} weight="bold" aria-hidden="true" />
          <span>Import Excel</span>
        </button>
      </div>
    </div>
  );
};

export default PinjamanListHeader;
