import { Users } from "phosphor-react";

export const SukukInvestorsModalHeader = ({ issueName }) => (
  <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4 px-md-4 bg-neutral-50 rounded-t-xl">
    <div className="flex items-center gap-3">
      <div className="bg-navy-600 text-white p-2 rounded-lg shadow-sm flex">
        <Users size={24} aria-hidden="true" />
      </div>
      <div>
        <div className="text-neutral-900 text-sm font-semibold">Investor Sukuk</div>
        <div className="text-neutral-500 text-xs">{issueName}</div>
      </div>
    </div>
    <button
      type="button"
      className="text-neutral-400 hover:text-neutral-600 transition-colors"
      aria-label="Tutup"
    >
      &times;
    </button>
  </div>
);

export const SukukInvestorsModalFooter = ({ totalCount, onHide }) => (
  <div className="border-t border-neutral-200 px-4 pb-4 pt-2 flex justify-between items-center w-full">
    <div className="bg-navy-50 text-navy-700 px-3 py-2 rounded-full text-xs font-semibold shadow-sm inline-flex items-center gap-1">
      Menampilkan <span className="font-bold">{totalCount}</span> investor
    </div>
    <button
      type="button"
      onClick={onHide}
      className="bg-neutral-100 text-neutral-800 border border-neutral-300 rounded-full px-5 py-2 font-bold shadow-sm hover:bg-neutral-200 transition-all"
      style={{ transition: "all 0.2s" }}
    >
      Tutup
    </button>
  </div>
);