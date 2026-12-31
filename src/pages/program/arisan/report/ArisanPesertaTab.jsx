import { useState } from "react";

export const ArisanPesertaTab = ({
  loading,
  listData = [],
  listTotals = {},
  currentYear,
  formatRupiah,
}) => {
  const [filter, setFilter] = useState({
    nama: "",
    batch: "",
    jenis: "",
    term: "",
    total: "",
    sisa: "",
    status: "",
  });

  const handleFilterChange = (e, field) => {
    setFilter({ ...filter, [field]: e.target.value });
  };

  const filteredData = listData.filter((item) => {
    const mNama =
      !filter.nama ||
      (item.nama && item.nama.toLowerCase().includes(filter.nama.toLowerCase()));
    const mBatch =
      !filter.batch ||
      (item.batch &&
        item.batch.toLowerCase().includes(filter.batch.toLowerCase()));
    const mJenis =
      !filter.jenis ||
      (item.jenis &&
        item.jenis.toLowerCase().includes(filter.jenis.toLowerCase()));
    const mTerm =
      !filter.term ||
      (item.term &&
        item.term.toString().toLowerCase().includes(filter.term.toLowerCase()));
    const mTotal =
      !filter.total ||
      (item.total_pembayaran &&
        item.total_pembayaran.toString().includes(filter.total));
    const mSisa =
      !filter.sisa ||
      (item.sisa_cicilan &&
        item.sisa_cicilan.toString().includes(filter.sisa));
    const mStatus =
      !filter.status ||
      (item.status_cicilan &&
        item.status_cicilan
          .toLowerCase()
          .includes(filter.status.toLowerCase()));

    return mNama && mBatch && mJenis && mTerm && mTotal && mSisa && mStatus;
  });

  const statusBadge = (status) => {
    const isCompleted = status === "COMPLETED";
    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-normal tracking-widest small ${
          isCompleted
            ? "bg-emerald-100 text-emerald-700"
            : "bg-blue-100 text-blue-700"
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="p-3 p-md-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left align-middle border-collapse whitespace-nowrap custom-table-admin compact-table">
          <caption className="sr-only">
            Laporan peserta arisan meliputi nama, batch, jenis, term, total pembayaran, sisa cicilan, status, dan riwayat pembayaran
          </caption>
          <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase sticky-top z-20 text-center" style={{ zIndex: 2 }}>
            <tr>
              <th
                rowSpan="2"
                className="align-middle font-medium text-neutral-500 text-xs text-center border-b border-r w-16"
                style={{ width: "60px" }}
              >
                No
              </th>
              <th
                rowSpan="2"
                className="align-middle font-medium text-neutral-500 text-xs text-start border-b border-r sticky left-0 z-30 bg-neutral-50"
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 3,
                  backgroundColor: "#f8f9fa",
                  minWidth: "250px",
                  width: "250px",
                  maxWidth: "250px",
                }}
              >
                Nama
              </th>
              <th rowSpan="2" className="align-middle font-medium text-neutral-500 text-xs border-b">
                Batch
              </th>
              <th rowSpan="2" className="align-middle font-medium text-neutral-500 text-xs border-b">
                Jenis
              </th>
              <th rowSpan="2" className="align-middle font-medium text-neutral-500 text-xs border-b">
                Term
              </th>
              <th
                rowSpan="2"
                className="align-middle font-medium text-neutral-500 text-xs text-end border-b sticky"
                style={{
                  position: "sticky",
                  left: "250px",
                  zIndex: 3,
                  backgroundColor: "#f8f9fa",
                }}
              >
                Total Pembayaran
              </th>
              <th rowSpan="2" className="align-middle font-medium text-neutral-500 text-xs text-end border-b">
                Sisa Cicilan
              </th>
              <th
                rowSpan="2"
                className="align-middle font-medium text-neutral-500 text-xs text-center border-b border-r"
              >
                Status
              </th>
              <th colSpan="3" className="font-medium text-neutral-500 text-xs border-b">
                Riwayat Pembayaran
              </th>
            </tr>
            <tr>
              <th className="text-end font-medium text-neutral-500 text-xs border-b">
                {currentYear}
              </th>
              <th className="text-end font-medium text-neutral-500 text-xs border-b">
                {currentYear - 1}
              </th>
              <th className="text-end font-medium text-neutral-500 text-xs border-b">
                {currentYear - 2}
              </th>
            </tr>
            <tr className="bg-neutral-100 border-b">
              <th className="border-r" style={{ backgroundColor: "#f8f9fa" }} />
              <th
                className="border-r sticky left-0 z-30 bg-neutral-50"
                style={{
                  position: "sticky",
                  left: 0,
                  zIndex: 3,
                  backgroundColor: "#f8f9fa",
                }}
              >
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter nama"
                  placeholder="Cari..."
                  value={filter.nama}
                  onChange={(e) => handleFilterChange(e, "nama")}
                />
              </th>
              <th>
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter batch"
                  placeholder="Cari..."
                  value={filter.batch}
                  onChange={(e) => handleFilterChange(e, "batch")}
                />
              </th>
              <th>
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter jenis"
                  placeholder="Cari..."
                  value={filter.jenis}
                  onChange={(e) => handleFilterChange(e, "jenis")}
                />
              </th>
              <th>
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter term"
                  placeholder="Cari..."
                  value={filter.term}
                  onChange={(e) => handleFilterChange(e, "term")}
                />
              </th>
              <th
                style={{
                  position: "sticky",
                  left: "250px",
                  zIndex: 3,
                  backgroundColor: "#f8f9fa",
                }}
              >
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter total pembayaran"
                  placeholder="Cari..."
                  value={filter.total}
                  onChange={(e) => handleFilterChange(e, "total")}
                />
              </th>
              <th>
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter sisa cicilan"
                  placeholder="Cari..."
                  value={filter.sisa}
                  onChange={(e) => handleFilterChange(e, "sisa")}
                />
              </th>
              <th className="border-r">
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter status"
                  placeholder="Cari..."
                  value={filter.status}
                  onChange={(e) => handleFilterChange(e, "status")}
                />
              </th>
              <th colSpan="3" style={{ backgroundColor: "#f8f9fa" }} />
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {loading ? (
              <tr>
                <td colSpan="11" className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2" />
                  <div className="mt-2 text-neutral-500 font-medium text-xs">
                    Memuat data laporan...
                  </div>
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan="11" className="text-center bg-neutral-50 py-12">
                  <div className="flex flex-col items-center justify-center">
                    <h6 className="font-bold text-neutral-900 mb-1">
                      Belum ada data laporan
                    </h6>
                    <p className="small text-neutral-500 mb-0">
                      Data laporan arisan akan muncul di sini
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredData.map((item, idx) => (
                <tr
                  key={item.id || idx}
                  className="align-middle border-b"
                  style={{ borderColor: "#f8fafc" }}
                >
                  <td
                    className="text-center text-neutral-500 border-r"
                    style={{ backgroundColor: "#fff" }}
                  >
                    {idx + 1}
                  </td>
                  <td
                    className="font-bold text-neutral-900 border-r text-truncate sticky left-0 z-10 bg-white"
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 1,
                      backgroundColor: "#fff",
                      maxWidth: "250px",
                    }}
                  >
                    {item.nama}
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[10px] font-medium bg-neutral-100 text-neutral-900 border-neutral-200">
                      {item.batch}
                    </span>
                  </td>
                  <td className="text-neutral-500 font-medium">
                    {item.jenis}
                  </td>
                  <td className="text-neutral-500 text-xs">
                    {item.term} Bln
                  </td>
                  <td
                    className="text-end font-bold text-emerald-600 shadow-sm sticky"
                    style={{
                      position: "sticky",
                      left: "250px",
                      zIndex: 1,
                      backgroundColor: "#fff",
                      borderRight: "1px solid #e2e8f0",
                    }}
                  >
                    {formatRupiah(item.total_pembayaran)}
                  </td>
                  <td className="text-end text-rose-500 font-bold">
                    {formatRupiah(item.sisa_cicilan)}
                  </td>
                  <td
                    className="text-center border-r sticky left-0 z-10 bg-white"
                    style={{ backgroundColor: "#fff" }}
                  >
                    {statusBadge(item.status_cicilan)}
                  </td>
                  <td className="text-end font-medium text-neutral-900">
                    {formatRupiah(item.pembayaran_ini)}
                  </td>
                  <td className="text-end text-neutral-500">
                    {formatRupiah(item.pembayaran_lalu)}
                  </td>
                  <td className="text-end text-neutral-500">
                    {formatRupiah(item.pembayaran_lalu2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {filteredData.length > 0 && (
            <tfoot className="font-bold bg-neutral-100">
              <tr>
                <td
                  colSpan="5"
                  className="text-end text-uppercase text-xs text-neutral-500 tracking-widest border-r sticky left-0 z-10 bg-neutral-100"
                  style={{
                    position: "sticky",
                    left: 0,
                    zIndex: 1,
                    backgroundColor: "#f1f5f9",
                    width: "100%",
                  }}
                >
                  Total Keseluruhan
                </td>
                <td
                  className="text-end text-emerald-600 text-sm shadow-sm sticky"
                  style={{
                    position: "sticky",
                    left: "250px",
                    zIndex: 1,
                    backgroundColor: "#f1f5f9",
                    borderRight: "1px solid #e2e8f0",
                  }}
                >
                  {formatRupiah(listTotals.total_pembayaran || 0)}
                </td>
                <td className="text-end text-rose-500 text-sm">
                  {formatRupiah(listTotals.sisa_cicilan || 0)}
                </td>
                <td className="border-r" />
                <td className="text-end text-neutral-900">
                  {formatRupiah(listTotals.pembayaran_ini || 0)}
                </td>
                <td className="text-end text-neutral-500">
                  {formatRupiah(listTotals.pembayaran_lalu || 0)}
                </td>
                <td className="text-end text-neutral-500">
                  {formatRupiah(listTotals.pembayaran_lalu2 || 0)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default ArisanPesertaTab;
