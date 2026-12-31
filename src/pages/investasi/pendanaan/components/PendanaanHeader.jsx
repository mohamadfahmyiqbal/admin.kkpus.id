import { FunnelSimple, UploadSimple, ArrowClockwise, FileXls } from "phosphor-react";

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded border px-3 py-1.5 text-sm font-semibold transition disabled:opacity-70 disabled:cursor-not-allowed";
const btnVariant = (variant) => {
  switch (variant) {
    case "outline-neutral":
      return "border-neutral-300 text-neutral-700 hover:bg-neutral-50";
    case "outline-success":
      return "border-emerald-200 text-emerald-700 hover:bg-emerald-50";
    case "success":
      return "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700";
    case "white":
      return "bg-white border-neutral-300 shadow-sm text-neutral-600 hover:bg-neutral-50";
    default:
      return "border-neutral-300 text-neutral-700";
  }
};

const Btn = ({ variant, className, onClick, disabled, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`${btnBase} ${btnVariant(variant || "")} ${className || ""}`}
  >
    {children}
  </button>
);

const PendanaanHeader = ({ onImport, onExport, onRefresh, loading, hasData }) => (
  <div className="flex flex-col flex-md-row justify-between items-center md:items-center gap-3 mb-4 animate-fade-in">
    <div>
      <p className="text-xs text-neutral-500 mb-0">
        Pantau dan kelola seluruh pengajuan Pendanaan Syariah anggota.
      </p>
    </div>
    <div className="flex gap-2">
      <Btn variant="outline-neutral" size="sm" className="flex items-center gap-2">
        <FunnelSimple size={14} aria-hidden="true" /> Filter
      </Btn>
      {onExport && (
        <Btn
          variant="outline-success"
          size="sm"
          className="flex items-center gap-2"
          onClick={onExport}
          disabled={!hasData}
        >
          <FileXls size={16} className="text-emerald-600" aria-hidden="true" /> Export Excel
        </Btn>
      )}
      <Btn
        variant="success"
        size="sm"
        className="flex items-center gap-2 text-white"
        onClick={onImport}
      >
        <UploadSimple size={14} aria-hidden="true" /> Import Excel
      </Btn>
      <Btn
        variant="white"
        className="shadow-sm flex items-center gap-2 font-medium text-neutral-600"
        onClick={onRefresh}
        disabled={loading}
      >
        <ArrowClockwise
          size={18}
          className={loading ? "animate-spin" : ""} aria-hidden="true" />
        {loading ? "Refreshing..." : "Refresh"}
      </Btn>
    </div>
  </div>
);

export default PendanaanHeader;
