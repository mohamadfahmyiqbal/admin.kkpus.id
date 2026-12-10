import { useState } from "react";
import { Spinner } from "react-bootstrap";

const TabulationTitle = ({ loading, listData, onFilterChange, filter }) => {
  const filteredData = loading ? [] : listData.filter((item) => {
    const mNama = !filter.nama || 
      (item.nama && item.nama.toLowerCase().includes(filter.nama.toLowerCase()));
    const mBatch = !filter.batch || 
      (item.batch && item.batch.toLowerCase().includes(filter.batch.toLowerCase()));
    const mJenis = !filter.jenis || 
      (item.jenis && item.jenis.toLowerCase().includes(filter.jenis.toLowerCase()));
    const mTerm = !filter.term || 
      (item.term && item.term.toString().toLowerCase().includes(filter.term.toLowerCase()));
    const mTotal = !filter.total || 
      (item.total_pembayaran && item.total_pembayaran.toString().includes(filter.total));
    const mSisa = !filter.sisa || 
      (item.sisa_cicilan && item.sisa_cicilan.toString().includes(filter.sisa));
    const mStatus = !filter.status || 
      (item.status_cicilan && 
        item.status_cicilan.toLowerCase().includes(filter.status.toLowerCase()));
    
    return mNama && mBatch && mJenis && mTerm && mTotal && mSisa && mStatus;
  });

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "40vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h5 className="fw-bold">Tabulasi Peserta Arisan</h5>
      <div className="d-flex gap-2 flex-wrap">
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Cari nama..."
          value={filter.nama}
          onChange={(e) => onFilterChange(e, "nama")}
          style={{ minWidth: "180px" }}
        />
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Batch..."
          value={filter.batch}
          onChange={(e) => onFilterChange(e, "batch")}
          style={{ minWidth: "100px" }}
        />
        <select className="form-select form-select-sm" value={filter.jenis} onChange={(e) => onFilterChange(e, "jenis")}>
          <option value="">Semua Jenis</option>
          <option value="Anggota">Anggota</option>
          <option value="Undangan">Undangan</option>
        </select>
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Term..."
          value={filter.term}
          onChange={(e) => onFilterChange(e, "term")}
          style={{ minWidth: "120px" }}
        />
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Total..."
          value={filter.total}
          onChange={(e) => onFilterChange(e, "total")}
          style={{ minWidth: "100px" }}
        />
        <input
          type="text"
          className="form-control form-control-sm"
          placeholder="Sisa..."
          value={filter.sisa}
          onChange={(e) => onFilterChange(e, "sisa")}
          style={{ minWidth: "100px" }}
        />
        <select className="form-select form-select-sm" value={filter.status} onChange={(e) => onFilterChange(e, "status")}>
          <option value="">Semua Status</option>
          <option value="Aktif">Aktif</option>
          <option value="Non-Aktif">Non-Aktif</option>
        </select>
      </div>
    </div>
  );
};

export default TabulationTitle;