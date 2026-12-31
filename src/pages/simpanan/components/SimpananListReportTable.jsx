import { useState, useMemo, useEffect } from "react";
import TablePagination from "../../../components/ui/TablePagination";
import { formatRupiah, REPORT_SEARCH_PLACEHOLDERS } from "./reportConstants";

const SimpananListReportTable = ({
  loading,
  filteredList,
  reportList,
  summary,
  searchFilters,
  onFilterChange,
  currentYear,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const totalItems = filteredList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // Reset ke halaman 1 jika filter berubah atau halaman saat ini melebihi total pages
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const startIndex = (currentPage - 1) * pageSize;
  const currentItems = useMemo(() => {
    return filteredList.slice(startIndex, startIndex + pageSize);
  }, [filteredList, startIndex, pageSize]);

  const stickyHeaderStyle = { position: "sticky", top: 0, zIndex: 2 };
  const stickyColNoStyle = { position: "sticky", left: 0, zIndex: 3, backgroundColor: "#f8fafc" };
  const stickyColNamaStyle = { position: "sticky", left: "40px", zIndex: 3, backgroundColor: "#f8fafc" };
  const stickyBgStyle = { backgroundColor: "#ffffff" };

  return (
    <div>
      <div className="overflow-x-auto border border-gray-300 rounded-lg">
        <table className="min-w-full divide-y divide-gray-300 bg-white" style={{ minWidth: "1200px" }}>
          <caption className="sr-only">Laporan list simpanan per anggota per tahun</caption>
          <thead style={stickyHeaderStyle}>
            <tr>
              <th
                rowSpan="3"
                className="align-middle border-r border-gray-300 w-[40px]"
                style={stickyColNoStyle}
              >
                No
              </th>
              <th
                rowSpan="3"
                className="align-middle text-left border-r border-gray-300"
                style={stickyColNamaStyle}
              >
                Nama
              </th>
              <th colSpan="4" className="border-r border-gray-300 text-center">
                Simpanan Tahun Ini
              </th>
              <th colSpan="4" className="border-r border-gray-300 text-center">
                Simpanan {currentYear - 1}
              </th>
              <th colSpan="2" className="text-center">
                Simpanan {currentYear - 2}
              </th>
            </tr>
            <tr>
              <th className="text-right">Total</th>
              <th className="text-right">Pokok</th>
              <th className="text-right">Wajib</th>
              <th className="text-right border-r border-gray-300">Sukarela</th>
              <th className="text-right">Total</th>
              <th className="text-right">Pokok</th>
              <th className="text-right">Wajib</th>
              <th className="text-right border-r border-gray-300">Sukarela</th>
              <th className="text-right">Total</th>
              <th className="text-right">Pokok</th>
            </tr>
            <tr>
              {REPORT_SEARCH_PLACEHOLDERS.map((ph, idx) => (
                <th
                  key={idx}
                  className="p-1"
                  style={{
                    fontWeight: "normal",
                    borderRight:
                      idx === 1
                        ? "2px solid #e2e8f0"
                        : idx === 5 || idx === 9
                        ? "1px solid #e2e8f0"
                        : undefined,
                  }}
                >
                  <input
                    type="text"
                    className={`w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-navy focus:border-navy outline-none bg-transparent ${idx === 0 ? "text-center" : ""}`}
                    placeholder={ph}
                    value={searchFilters[idx] || ""}
                    aria-label={`Filter year ${currentYear - idx || "search"}`}
                    aria-describedby={`filter-${idx}`}
                    onChange={(e) => {
                      onFilterChange(idx, e.target.value);
                      setCurrentPage(1);
                    }}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-300">
            {loading ? (
              <tr>
                <td colSpan={12} className="px-4 py-4 text-center">
                  <svg className="animate-spin h-4 w-4 text-navy inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <div className="mt-1 text-gray-500">Memuat data...</div>
                </td>
              </tr>
            ) : filteredList.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-4 text-center text-gray-500">
                  {searchFilters.some((f) => f.trim() !== "")
                    ? "Data tidak ditemukan dengan filter yang diberikan"
                    : "Belum ada data laporan"}
                </td>
              </tr>
            ) : (
              currentItems.map((item, idx) => {
                const rowNo = startIndex + idx + 1;
                return (
                  <tr key={item.id || idx}>
                    <td className="text-center border-r border-gray-300 bg-white" style={stickyBgStyle}>
                      {rowNo}
                    </td>
                    <td className="font-medium border-r border-gray-300 bg-white" style={stickyBgStyle}>
                      {item.nama}
                    </td>
                    <td className="text-right text-navy-500 font-medium total-highlight">
                      {formatRupiah(item.tahun_ini?.total)}
                    </td>
                    <td className="text-right">
                      {formatRupiah(item.tahun_ini?.pokok)}
                    </td>
                    <td className="text-right">
                      {formatRupiah(item.tahun_ini?.wajib)}
                    </td>
                    <td className="text-right border-r border-gray-300">
                      {formatRupiah(item.tahun_ini?.sukarela)}
                    </td>
                    <td className="text-right text-navy-500 font-medium total-highlight">
                      {formatRupiah(item.tahun_lalu?.total)}
                    </td>
                    <td className="text-right">
                      {formatRupiah(item.tahun_lalu?.pokok)}
                    </td>
                    <td className="text-right">
                      {formatRupiah(item.tahun_lalu?.wajib)}
                    </td>
                    <td className="text-right border-r border-gray-300">
                      {formatRupiah(item.tahun_lalu?.sukarela)}
                    </td>
                    <td className="text-right text-navy-500 font-medium total-highlight">
                      {formatRupiah(item.tahun_lalu2?.total)}
                    </td>
                    <td className="text-right">
                      {formatRupiah(item.tahun_lalu2?.pokok)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {reportList.length > 0 && (
            <tfoot
              className="font-bold"
              style={{ position: "sticky", bottom: 0, zIndex: 2 }}
            >
              <tr>
                <td
                  colSpan="2"
                  className="text-center border-r border-gray-300"
                  style={stickyColNoStyle}
                >
                  Total Keseluruhan
                </td>
                <td className="text-right text-navy-500">
                  {formatRupiah(summary.total_all)}
                </td>
                <td className="text-right">
                  {formatRupiah(summary.total_pokok)}
                </td>
                <td className="text-right">
                  {formatRupiah(summary.total_wajib)}
                </td>
                <td
                  className="text-right border-r border-gray-300"
                  style={{ borderRight: "2px solid #e2e8f0" }}
                >
                  {formatRupiah(summary.total_sukarela)}
                </td>
                <td className="text-right text-navy-500">{formatRupiah(0)}</td>
                <td className="text-right">{formatRupiah(0)}</td>
                <td className="text-right">{formatRupiah(0)}</td>
                <td className="text-right border-r border-gray-300">{formatRupiah(0)}</td>
                <td className="text-right text-navy-500">{formatRupiah(0)}</td>
                <td className="text-right">{formatRupiah(0)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {!loading && totalItems > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          entityLabel="data anggota"
          ariaLabel="Pagination simpanan laporan"
        />
      )}
    </div>
  );
};

export default SimpananListReportTable;