import { Handshake, TrendUp, Bank, Clock } from "phosphor-react";

const JualBeliSummaryCards = ({ summary, formatRp }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mb-4">
      {/* 1. Total Pembiayaan */}
      <div>
        <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm h-full overflow-hidden transition-all duration-150 summary-card">
          <div className="p-4 flex flex-col justify-between">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-neutral-500 font-bold uppercase text-[11px] tracking-wider">
                Total Pembiayaan
              </span>
              <div className="flex items-center justify-center rounded-lg bg-navy-600/10 text-navy-600" style={{ width: "36px", height: "36px" }}>
                <Handshake size={20} weight="fill" aria-hidden="true" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 mb-1 font-inter" style={{ letterSpacing: "-0.5px" }}>
                {formatRp(summary.pembiayaanAktif)}
              </h3>
              <span className="text-neutral-500 text-xs" style={{ fontSize: "11px" }}>
                Akumulasi pembiayaan aktif & lunas
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Laba Berjalan */}
      <div>
        <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm h-full overflow-hidden transition-all duration-150 summary-card">
          <div className="p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-neutral-500 font-bold uppercase text-[11px] tracking-wider">
                Laba Berjalan
              </span>
              <div className="flex items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600" style={{ width: "36px", height: "36px" }}>
                <TrendUp size={20} weight="bold" aria-hidden="true" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-emerald-600 mb-1 font-inter" style={{ letterSpacing: "-0.5px" }}>
                {formatRp(summary.labaBerjalan)}
              </h3>
              <span className="text-neutral-500 text-xs" style={{ fontSize: "11px" }}>
                Total keuntungan margin
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Total DP */}
      <div>
        <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm h-full overflow-hidden transition-all duration-150 summary-card">
          <div className="p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-neutral-500 font-bold uppercase text-[11px] tracking-wider">
                Total DP Diterima
              </span>
              <div className="flex items-center justify-center rounded-lg bg-[#0ea5e9]/10 text-[#0ea5e9]" style={{ width: "36px", height: "36px" }}>
                <Bank size={20} weight="fill" aria-hidden="true" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-[#0ea5e9] mb-1 font-inter" style={{ letterSpacing: "-0.5px" }}>
                {formatRp(summary.dpDiterima)}
              </h3>
              <span className="text-neutral-500 text-xs" style={{ fontSize: "11px" }}>
                Uang muka masuk terverifikasi
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Menunggu Persetujuan */}
      <div>
        <div
          className={`bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm h-full overflow-hidden transition-all duration-150 summary-card ${
            summary.pendingCount > 0
              ? "bg-[#f59e0b]/10 border border-[#f59e0b]/25"
              : ""
          }`}
        >
          <div className="p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span
                className={`font-bold uppercase text-[11px] tracking-wider ${
                  summary.pendingCount > 0 ? "text-[#f59e0b]" : "text-neutral-500"
                }`}
              >
                Menunggu Persetujuan
              </span>
              <div className="flex items-center justify-center rounded-lg bg-[#f59e0b]/20 text-[#f59e0b]" style={{ width: "36px", height: "36px" }}>
                <Clock size={20} weight="bold" aria-hidden="true" />
              </div>
            </div>
            <div>
              <h3 className="font-bold text-[#f59e0b] mb-1 font-inter" style={{ letterSpacing: "-0.5px" }}>
                {summary.pendingCount} <span className="text-sm font-normal text-neutral-500">Pengajuan</span>
              </h3>
              <span className="text-neutral-500 text-xs" style={{ fontSize: "11px" }}>
                {summary.pendingCount > 0 ? "Perlu ditinjau segera" : "Semua pengajuan telah diproses"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JualBeliSummaryCards;
