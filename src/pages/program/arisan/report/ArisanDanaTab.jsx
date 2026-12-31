import { useState } from "react";

export const ArisanDanaTab = ({
  loading,
  danaList = [],
  danaTotals = {},
  currentYear,
  formatRupiah,
}) => {
  const [filter, setFilter] = useState({ batch: "", komitmen: "", sisa: "" });

  const handleFilterChange = (e, field) => {
    setFilter({ ...filter, [field]: e.target.value });
  };

  const filteredData = danaList.filter((item) => {
    const mBatch =
      !filter.batch ||
      (item.batch &&
        item.batch.toLowerCase().includes(filter.batch.toLowerCase()));
    const mKomitmen =
      !filter.komitmen ||
      (item.total_komitmen &&
        item.total_komitmen.toString().includes(filter.komitmen));
    const mSisa =
      !filter.sisa ||
      (item.sisa_komitmen &&
        item.sisa_komitmen.toString().includes(filter.sisa));
    return mBatch && mKomitmen && mSisa;
  });

  return (
    <div className="p-3 p-md-4">
      <div className="overflow-x-auto">
        <table
          className="w-full text-left align-middle border-collapse whitespace-nowrap custom-table-admin compact-table"
        >
          <caption className="sr-only">
            Laporan penggunaan dana arisan meliputi batch, total komitmen, sisa komitmen, dan penggunaan dana per tahun
          </caption>
          <thead
            className="bg-neutral-50 text-neutral-500 text-xs uppercase sticky-top z-20 text-center"
            style={{ zIndex: 2 }}
          >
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
                Batch
              </th>
              <th
                rowSpan="2"
                className="align-middle font-medium text-neutral-500 text-xs text-end border-b"
              >
                Total Komitmen
              </th>
              <th
                rowSpan="2"
                className="align-middle font-medium text-neutral-500 text-xs text-end border-b border-r"
              >
                Sisa Komitmen
              </th>
              <th
                colSpan="3"
                className="font-medium text-neutral-500 text-xs border-b"
              >
                Penggunaan Dana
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
                  aria-label="Filter batch"
                  placeholder="Cari Batch..."
                  value={filter.batch}
                  onChange={(e) => handleFilterChange(e, "batch")}
                />
              </th>
              <th>
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter total komitmen"
                  placeholder="Cari..."
                  value={filter.komitmen}
                  onChange={(e) => handleFilterChange(e, "komitmen")}
                />
              </th>
              <th className="border-r">
                <input
                  type="text"
                  className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                  aria-label="Filter sisa komitmen"
                  placeholder="Cari..."
                  value={filter.sisa}
                  onChange={(e) => handleFilterChange(e, "sisa")}
                />
              </th>
              <th colSpan="3" style={{ backgroundColor: "#f8f9fa" }} />
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2" />
                  <div className="mt-2 text-neutral-500 font-medium text-xs">
                    Memuat data laporan...
                  </div>
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center bg-neutral-50 py-12">
                  <div className="flex flex-col items-center justify-center">
                    <h6 className="font-bold text-neutral-900 mb-1">
                      Belum ada data laporan
                    </h6>
                    <p className="small text-neutral-500 mb-0">
                      Data penggunaan dana arisan akan muncul di sini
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
                    {item.batch}
                  </td>
                  <td className="text-end font-bold text-emerald-600">
                    {formatRupiah(item.total_komitmen)}
                  </td>
                  <td className="text-end text-rose-500 font-bold border-r">
                    {formatRupiah(item.sisa_komitmen)}
                  </td>
                  <td className="text-end font-medium text-neutral-900">
                    {formatRupiah(item.penggunaan_ini)}
                  </td>
                  <td className="text-end text-neutral-500">
                    {formatRupiah(item.penggunaan_lalu)}
                  </td>
                  <td className="text-end text-neutral-500">
                    {formatRupiah(item.penggunaan_lalu2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {filteredData.length > 0 && (
            <tfoot className="font-bold bg-neutral-100">
              <tr>
                <td
                  colSpan="2"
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
                <td className="text-end text-emerald-600 text-sm">
                  {formatRupiah(danaTotals.total_komitmen || 0)}
                </td>
                <td className="text-end text-rose-500 text-sm border-r">
                  {formatRupiah(danaTotals.sisa_komitmen || 0)}
                </td>
                <td className="text-end text-neutral-900">
                  {formatRupiah(danaTotals.penggunaan_ini || 0)}
                </td>
                <td className="text-end text-neutral-500">
                  {formatRupiah(danaTotals.penggunaan_lalu || 0)}
                </td>
                <td className="text-end text-neutral-500">
                  {formatRupiah(danaTotals.penggunaan_lalu2 || 0)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default ArisanDanaTab;
