import { useState } from "react";

const TabulationTitle = ({ loading, onFilterChange, filter }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: "40vh" }}>
        <div
          className="animate-spin rounded-full border-4 border-neutral-200 border-t-blue-600 h-10 w-10"
          role="status"
          aria-label="Memuat..."
        />
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
      <h5 className="font-bold text-neutral-900">Tabulasi Peserta Arisan</h5>
      <div className="flex gap-2 flex-wrap">
        <input
          type="text"
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          placeholder="Cari nama..."
          value={filter.nama}
          onChange={(e) => onFilterChange(e, "nama")}
          style={{ minWidth: "180px" }}
        />
        <input
          type="text"
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          placeholder="Batch..."
          value={filter.batch}
          onChange={(e) => onFilterChange(e, "batch")}
          style={{ minWidth: "100px" }}
        />
        <select
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          value={filter.jenis}
          onChange={(e) => onFilterChange(e, "jenis")}
        >
          <option value="">Semua Jenis</option>
          <option value="Anggota">Anggota</option>
          <option value="Undangan">Undangan</option>
        </select>
        <input
          type="text"
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          placeholder="Term..."
          value={filter.term}
          onChange={(e) => onFilterChange(e, "term")}
          style={{ minWidth: "120px" }}
        />
        <input
          type="text"
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          placeholder="Total..."
          value={filter.total}
          onChange={(e) => onFilterChange(e, "total")}
          style={{ minWidth: "100px" }}
        />
        <input
          type="text"
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          placeholder="Sisa..."
          value={filter.sisa}
          onChange={(e) => onFilterChange(e, "sisa")}
          style={{ minWidth: "100px" }}
        />
        <select
          className="block w-min rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
          value={filter.status}
          onChange={(e) => onFilterChange(e, "status")}
        >
          <option value="">Semua Status</option>
          <option value="Aktif">Aktif</option>
          <option value="Non-Aktif">Non-Aktif</option>
        </select>
      </div>
    </div>
  );
};

export default TabulationTitle;
