import { FunnelSimple, MagnifyingGlass, SmileyMeh } from "phosphor-react";
import InvestasiStatusBadge from "./InvestasiStatusBadge";

const InvestasiListReportTab = ({
  filteredData,
  reportData,
  loading,
  searchFilters,
  handleSearchChange,
  formatRupiah,
}) => (
  <div className="tabungan-list-wrapper mt-3 animate-fade-in">
    <div className="flex justify-between items-center mb-3">
      <h6 className="font-bold text-neutral-900 mb-0 flex items-center gap-2">
        <div className="bg-navy-600/10 text-navy-600 p-2 rounded-full">
          <FunnelSimple size={18} aria-hidden="true" />
        </div>
        Filter Data Laporan
      </h6>
      <div className="text-neutral-500 text-sm">
        Menampilkan{" "}
        <span className="font-bold text-navy-600">{filteredData.length}</span> dari{" "}
        {reportData.length} data
      </div>
    </div>

    <div className="overflow-x-auto rounded-xl border border-neutral-200 shadow-sm bg-white" style={{ maxHeight: "65vh" }}>
      <table className="min-w-full align-middle">
        <caption className="sr-only">Daftar laporan investasi — nama anggota, produk, nominal, dan status</caption>
        <thead className="bg-neutral-100 sticky top-0 z-20 shadow-sm">
          <tr className="text-neutral-600 uppercase" style={{ letterSpacing: "0.5px" }}>
            <th className="border-b border-neutral-200">No</th>
            <th className="border-b border-neutral-200">Nama Anggota</th>
            <th className="border-b border-neutral-200">No Anggota</th>
            <th className="border-b border-neutral-200">Produk Sukuk</th>
            <th className="border-b border-neutral-200 text-center">Lembar</th>
            <th className="border-b border-neutral-200 text-end">Investasi Pokok</th>
            <th className="border-b border-neutral-200 text-end">Estimasi Imbal Hasil</th>
            <th className="border-b border-neutral-200 text-end">Total Pengembalian</th>
            <th className="border-b border-neutral-200 text-center">Status</th>
          </tr>
          <tr className="bg-white border-b border-neutral-200">
            <th className="p-2 border-b-0" />
            <th className="p-2 border-b-0">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[1]}
                  onChange={(e) => handleSearchChange(1, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[2]}
                  onChange={(e) => handleSearchChange(2, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[3]}
                  onChange={(e) => handleSearchChange(3, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[4]}
                  onChange={(e) => handleSearchChange(4, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0 text-center">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[5]}
                  onChange={(e) => handleSearchChange(5, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 text-end border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0 text-end">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[6]}
                  onChange={(e) => handleSearchChange(6, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 text-end border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0 text-end">
              <div className="flex items-center gap-1">
                <span className="bg-neutral-100 border border-neutral-300 text-neutral-500 px-3 py-1 rounded-l-md">
                  <MagnifyingGlass size={14} aria-hidden="true" />
                </span>
                <input
                  type="text"
                  placeholder="Cari..."
                  aria-label="Filter Cari"
                  value={searchFilters[7]}
                  onChange={(e) => handleSearchChange(7, e.target.value)}
                  className="block w-full px-2 py-1 text-xs text-neutral-900 text-end border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none rounded-r-md bg-neutral-50"
                />
              </div>
            </th>
            <th className="p-2 border-b-0 text-center">
              <select
                className="block w-full px-2 py-1 text-xs text-neutral-900 border-b border-neutral-300 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none bg-neutral-50 rounded-r-md"
                aria-label="Filter status investasi"
                value={searchFilters[8]}
                onChange={(e) => handleSearchChange(8, e.target.value)}
              >
                <option value="">Semua Status</option>
                <option value="PAID">Lunas</option>
                <option value="APPROVED">Disetujui</option>
                <option value="PENDING">Pending</option>
                <option value="REJECTED">Ditolak</option>
              </select>
            </th>
          </tr>
        </thead>
        <tbody className="border-t border-neutral-200 divide-y divide-neutral-200">
          {loading ? (
            <tr>
              <td colSpan="9" className="text-center py-5">
                <span className="inline-block h-4 w-4 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin mr-2" role="status" aria-hidden="true" />
                <div className="mt-2 text-neutral-500 font-medium">
                  Memuat data report...
                </div>
              </td>
            </tr>
          ) : filteredData.length === 0 ? (
            <tr>
              <td colSpan="9" className="text-center py-5">
                <div className="bg-neutral-100 rounded-full inline-flex p-4 mb-3 shadow-sm">
                  <SmileyMeh size={40} className="text-neutral-400" aria-hidden="true" />
                </div>
                <h6 className="font-bold text-neutral-900 text-sm">Data Kosong</h6>
                <p className="text-neutral-500 mb-0 text-sm">
                  Belum ada transaksi investasi yang tercatat atau sesuai dengan filter.
                </p>
              </td>
            </tr>
          ) : (
            filteredData.map((item) => (
              <tr
                key={item.id}
                className="border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
              >
                <td className="text-neutral-500 text-xs">{item.no}</td>
                <td className="font-bold text-neutral-900">{item.member_name}</td>
                <td className="text-neutral-500 text-xs">{item.member_no}</td>
                <td className="font-medium text-neutral-900">{item.issue_name}</td>
                <td className="text-center font-medium text-neutral-600">
                  {item.lembar} lb
                </td>
                <td className="text-end font-bold text-navy-600">
                  {formatRupiah(item.amount)}
                </td>
                <td className="text-end font-bold text-sky-600">
                  {formatRupiah(item.imbal_hasil)}
                </td>
                <td className="text-end font-bold text-emerald-600">
                  {formatRupiah(item.pengembalian)}
                </td>
                <td className="text-center">
                  <InvestasiStatusBadge status={item.status} />
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot className="bg-neutral-100 sticky-bottom shadow-sm" style={{ zIndex: 1 }}>
          <tr>
            <td colSpan="5" className="text-end font-bold uppercase tracking-wider py-3 px-4">
              Total (Terkumpul):
            </td>
            <td className="text-end font-bold text-navy-600 fs-6 py-3 px-4">
              {formatRupiah(
                filteredData
                  .filter((i) => i.status === "APPROVED" || i.status === "PAID")
                  .reduce((acc, curr) => acc + curr.amount, 0)
              )}
            </td>
            <td className="text-end font-bold text-sky-600 fs-6 py-3 px-4">
              {formatRupiah(
                filteredData
                  .filter((i) => i.status === "APPROVED" || i.status === "PAID")
                  .reduce((acc, curr) => acc + curr.imbal_hasil, 0)
              )}
            </td>
            <td className="text-end font-bold text-emerald-600 fs-6 py-3 px-4">
              {formatRupiah(
                filteredData
                  .filter((i) => i.status === "APPROVED" || i.status === "PAID")
                  .reduce((acc, curr) => acc + curr.pengembalian, 0)
              )}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
);

export default InvestasiListReportTab;