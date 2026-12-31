import { Spinner } from "phosphor-react";

const TabunganListReportTab = ({
  filteredData = [],
  reportData = [],
  summaryData = {},
  loading,
  searchFilters = [],
  handleSearchChange,
  formatRupiah,
  tableCaption,
}) => {
  const currentYear = new Date().getFullYear();
  const searchPlaceholders = [
    "",
    "Cari No Transaksi",
    "Cari Bulan Pencairan",
    "Cari Nama",
    "Cari Termin",
    "Cari Value/Bulan",
    "Cari Value Akhir",
    `Cari ${currentYear}`,
    `Cari ${currentYear - 1}`,
    `Cari ${currentYear - 2}`,
    "Cari Sisa Termin",
    `Cari ${currentYear}`,
    `Cari ${currentYear - 1}`,
    `Cari ${currentYear - 2}`,
    "Cari Sisa Pembayaran",
    "Cari Piutang",
  ];

  return (
    <div className="p-2 p-md-3">
      <div className="border border-neutral-200 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full align-middle mb-0 text-nowrap" aria-label={tableCaption}>
          <caption className="sr-only">{tableCaption}</caption>
          <thead className="sticky top-0 z-20 bg-surface-50">
            <tr className="text-center">
              <th
                rowSpan="2"
                className="align-middle position-sticky sticky-col-no thead-sticky border-r border-neutral-200 text-neutral-500 text-xs font-medium"
                style={{ width: "50px" }}
                scope="col"
              >
                No
              </th>
              <th rowSpan="2" className="align-middle text-start text-neutral-500 text-xs font-medium" scope="col">
                No Transaksi
              </th>
              <th rowSpan="2" className="align-middle text-start text-neutral-500 text-xs font-medium" scope="col">
                Bulan Pencairan
              </th>
              <th
                rowSpan="2"
                className="align-middle text-start position-sticky sticky-col-nama thead-sticky sticky-border text-neutral-500 text-xs font-medium"
                style={{ minWidth: "200px" }}
                scope="col"
              >
                Nama Anggota
              </th>
              <th rowSpan="2" className="align-middle text-center text-neutral-500 text-xs font-medium" scope="col">
                Termin
              </th>
              <th rowSpan="2" className="align-middle text-end text-neutral-500 text-xs font-medium" scope="col">
                Value Per Bulan
              </th>
              <th colSpan="1" className="align-middle text-center text-neutral-500 text-xs font-medium" scope="colgroup">
                Komitmen
              </th>
              <th colSpan="4" className="align-middle text-center text-neutral-500 text-xs font-medium" scope="colgroup">
                Balance Termin
              </th>
              <th colSpan="5" className="align-middle text-center text-neutral-500 text-xs font-medium" scope="colgroup">
                Aktual Pembayaran
              </th>
            </tr>
            <tr>
              <th className="align-middle text-end text-neutral-500 text-xs font-medium">Value Akhir</th>
              <th className="align-middle text-center text-neutral-500 text-xs font-medium">{currentYear}</th>
              <th className="align-middle text-center text-neutral-500 text-xs font-medium">{currentYear - 1}</th>
              <th className="align-middle text-center text-neutral-500 text-xs font-medium">{currentYear - 2}</th>
              <th className="align-middle text-center text-neutral-500 text-xs font-medium">Sisa</th>
              <th className="align-middle text-end text-neutral-500 text-xs font-medium">{currentYear}</th>
              <th className="align-middle text-end text-neutral-500 text-xs font-medium">{currentYear - 1}</th>
              <th className="align-middle text-end text-neutral-500 text-xs font-medium">{currentYear - 2}</th>
              <th className="align-middle text-end text-neutral-500 text-xs font-medium">Sisa Pembayaran</th>
              <th className="align-middle text-end text-neutral-500 text-xs font-medium">Piutang</th>
            </tr>
            <tr className="bg-surface-50">
              {searchPlaceholders.map((ph, idx) => (
                <th
                  key={idx}
                  className="p-1 text-neutral-500 text-xs"
                  style={{
                    fontWeight: "normal",
                    borderRight: idx === 3 ? "2px solid #e2e8f0" : undefined,
                  }}
                >
                  {ph && (
                    <input
                      type="text"
                      className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none filter-touch-target"
                      placeholder={ph}
                      aria-label={`Filter by column ${idx + 1}: ${ph}`}
                      value={searchFilters[idx] || ""}
                      onChange={(e) => handleSearchChange(idx, e.target.value)}
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {loading ? (
              <tr>
                <td colSpan={16} className="text-center py-8">
                  <Spinner size="w-4 h-4 text-info" className="animate-spin" />
                  <div className="mt-1 text-neutral-500">Memuat data...</div>
                </td>
              </tr>
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={16} className="text-center text-neutral-500 py-8">
                  {searchFilters.some((f) => f && f.trim() !== "")
                    ? "Data tidak ditemukan dengan filter yang diberikan"
                    : "Belum ada data laporan tabungan"}
                </td>
              </tr>
            ) : (
              filteredData.map((item) => (
                <tr key={item.id}>
                  <td className="text-center position-sticky sticky-col-no bg-sticky col-separator text-sm">
                    {item.no}
                  </td>
                  <td className="text-neutral-500 text-sm">{item.no_transaksi || "-"}</td>
                  <td className="text-neutral-500 text-sm">{item.bulan_pencairan || "-"}</td>
                  <td className="font-medium position-sticky sticky-col-nama bg-sticky sticky-border text-neutral-900 text-sm">
                    {item.nama}
                  </td>
                  <td className="text-center text-neutral-500 text-sm">{item.termin || "0"} Bln</td>
                  <td className="text-end text-neutral-500 text-sm">{formatRupiah(item.value_per_bulan)}</td>
                  <td className="text-end font-medium text-neutral-900 text-sm">
                    {formatRupiah(item.target)}
                  </td>
                  <td className="text-center text-neutral-500 text-sm">{item.term_now || "0"}</td>
                  <td className="text-center text-neutral-500 text-sm">{item.term_1 || "0"}</td>
                  <td className="text-center text-neutral-500 text-sm">{item.term_2 || "0"}</td>
                  <td className="text-center font-medium text-emerald-600 text-sm">
                    {item.term_sisa || "0"}
                  </td>
                  <td className="text-end text-emerald-600 text-sm">
                    {formatRupiah(item.aktual_now)}
                  </td>
                  <td className="text-end text-emerald-600 text-sm">
                    {formatRupiah(item.aktual_1)}
                  </td>
                  <td className="text-end text-emerald-600 text-sm">
                    {formatRupiah(item.aktual_2)}
                  </td>
                  <td className="text-end font-bold text-primary text-sm">
                    {formatRupiah(item.kekurangan)}
                  </td>
                  <td className="text-end font-medium text-neutral-600 text-sm">
                    {formatRupiah(item.piutang)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {reportData.length > 0 && (
            <tfoot className="table-light font-bold sticky bottom-0 z-20 bg-surface-50">
              <tr>
                <td
                  colSpan="5"
                  className="text-center position-sticky sticky-col-no thead-sticky sticky-border text-neutral-900 px-4 py-3"
                >
                  Total Keseluruhan
                </td>
                <td className="text-end px-4 py-3">
                  {formatRupiah(summaryData.total_value_per_bulan || 0)}
                </td>
                <td className="text-end px-4 py-3">
                  {formatRupiah(summaryData.total_target || 0)}
                </td>
                <td className="text-center px-4 py-3">{summaryData.total_term_now || 0}</td>
                <td className="text-center px-4 py-3">{summaryData.total_term_1 || 0}</td>
                <td className="text-center px-4 py-3">{summaryData.total_term_2 || 0}</td>
                <td className="text-center px-4 py-3">{summaryData.total_term_sisa || 0}</td>
                <td className="text-end text-emerald-600 px-4 py-3">
                  {formatRupiah(summaryData.total_aktual_now || 0)}
                </td>
                <td className="text-end text-emerald-600 px-4 py-3">
                  {formatRupiah(summaryData.total_aktual_1 || 0)}
                </td>
                <td className="text-end text-emerald-600 px-4 py-3">
                  {formatRupiah(summaryData.total_aktual_2 || 0)}
                </td>
                <td className="text-end text-emerald-600 px-4 py-3">
                  {formatRupiah(summaryData.total_kekurangan || 0)}
                </td>
                <td className="text-end text-neutral-600 px-4 py-3">
                  {formatRupiah(summaryData.total_piutang || 0)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default TabunganListReportTab;