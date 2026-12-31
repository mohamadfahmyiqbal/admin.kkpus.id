import React from "react";
import { UploadSimple, DownloadSimple, Trash } from "phosphor-react";

const MembersHeader = ({
  onImport,
  onExport,
  disableExport,
  selectedCount = 0,
  onDeleteBatch,
}) => {
  const batchButtonAriaLabel = `Hapus permanen ${selectedCount} anggota yang dipilih`;

  return (
    <div className="flex flex-col lg:flex-row items-center gap-4 mb-4">
      <div className="w-full lg:w-1/2">
        <h2 className="font-bold mb-1 text-neutral-900">Daftar Anggota Koperasi</h2>
        <p className="text-neutral-500 mb-0 text-sm">
          Kelola data akun seluruh anggota terdaftar di Paguyuban Usaha Sukses.
        </p>
      </div>
      <div className="w-full lg:w-1/2 mt-3 lg:mt-0 flex flex-wrap gap-2 justify-end items-center">
        {selectedCount > 0 && (
          <button
            type="button"
            className="bg-red-500 text-white hover:bg-red-600 px-3 py-2 rounded-lg font-semibold shadow-sm flex items-center gap-2 transition-colors"
            onClick={onDeleteBatch}
            aria-label={batchButtonAriaLabel}
          >
            <Trash size={18} weight="bold" aria-hidden="true" />
            Hapus ({selectedCount}) Anggota
          </button>
        )}
        <button
          type="button"
          className="border border-navy-500 text-navy-500 hover:bg-navy-50 hover:text-navy-700 px-3 py-2 rounded-lg font-semibold shadow-sm flex items-center gap-2 transition-colors"
          onClick={onImport}
          aria-label="Impor data anggota dari Excel"
        >
          <UploadSimple size={18} weight="bold" aria-hidden="true" />
          Import Excel
        </button>
        <button
          type="button"
          disabled={disableExport}
          className="bg-emerald-500 text-white hover:bg-emerald-600 px-3 py-2 rounded-lg font-semibold shadow-sm flex items-center gap-2 transition-colors disabled:opacity-50 disabled:pointer-events-none"
          onClick={onExport}
          aria-label="Ekspor data anggota ke Excel"
        >
          <DownloadSimple size={18} weight="bold" aria-hidden="true" />
          Export Excel
        </button>
      </div>
    </div>
  );
};

export default React.memo(MembersHeader);