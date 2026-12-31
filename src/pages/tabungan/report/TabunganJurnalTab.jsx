import { Spinner } from "phosphor-react";

const TabunganJurnalTab = ({ summaryData = {}, loading, formatRupiah, tableCaption }) => (
  <div className="p-2 md:p-3">
    <div className="border border-neutral-200 rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full align-middle text-nowrap">
        <caption className="sr-only">{tableCaption}</caption>
        <thead className="bg-surface-50 sticky top-0 z-10">
          <tr>
            <th className="text-left text-neutral-500 text-xs font-medium px-4 py-2">Deskripsi</th>
            <th className="text-right text-neutral-500 text-xs font-medium px-4 py-2" style={{ width: "200px" }}>
              Debet
            </th>
            <th className="text-right text-neutral-500 text-xs font-medium px-4 py-2" style={{ width: "200px" }}>
              Kredit
            </th>
            <th className="text-center text-neutral-500 text-xs font-medium px-4 py-2" style={{ width: "150px" }}>
              Akun
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {loading ? (
            <tr>
              <td colSpan="4" className="text-center py-8">
                <Spinner size="w-4 h-4 text-info" className="animate-spin" />
                <span className="text-neutral-500 ml-1">Memuat data...</span>
              </td>
            </tr>
          ) : (
            <>
              <tr className="bg-surface-50">
                <td colSpan="4" className="font-bold text-emerald-600 px-4 py-3">
                  a. Pembayaran cicilan tabungan
                </td>
              </tr>
              <tr>
                <td className="ps-4 pl-4 py-3 font-medium">Kas/Bank Tabungan</td>
                <td className="text-end font-semibold px-4 py-3">
                  {formatRupiah(summaryData.total_saldo || 0)}
                </td>
                <td className="text-end px-4 py-3">-</td>
                <td className="text-center px-4 py-3">110-02</td>
              </tr>
              {summaryData.categories &&
                Object.keys(summaryData.categories).map((cat) => (
                  <tr key={`a-${cat}`}>
                    <td className="pl-5 pl-4 py-3 text-neutral-500 text-sm">Tabungan {cat} (Kewajiban)</td>
                    <td className="text-end px-4 py-3">-</td>
                    <td className="text-end font-semibold px-4 py-3">
                      {formatRupiah(summaryData.categories[cat])}
                    </td>
                    <td className="text-center px-4 py-3">320-01</td>
                  </tr>
                ))}

              <tr className="bg-surface-50">
                <td colSpan="4" className="font-bold text-emerald-600 px-4 py-3">
                  b. Jatuh tempo pencairan/penutupan tabungan
                </td>
              </tr>
              {summaryData.categories &&
                Object.keys(summaryData.categories).map((cat) => (
                  <tr key={`b-${cat}`}>
                    <td className="pl-5 pl-4 py-3 text-neutral-500 text-sm">Tabungan {cat} (Kewajiban)</td>
                    <td className="text-end font-semibold px-4 py-3">{formatRupiah(0)}</td>
                    <td className="text-end px-4 py-3">-</td>
                    <td className="text-center px-4 py-3">320-01</td>
                  </tr>
                ))}
              <tr>
                <td className="pl-5 pl-4 py-3 text-neutral-500 text-sm">Kas/Bank Tabungan</td>
                <td className="text-end px-4 py-3">-</td>
                <td className="text-end font-semibold px-4 py-3">{formatRupiah(0)}</td>
                <td className="text-center px-4 py-3">110-02</td>
              </tr>

              <tr className="font-bold bg-neutral-800 text-white">
                <td className="text-center px-4 py-3 font-bold text-neutral-900">Total Saldo (Balance)</td>
                <td className="text-end px-4 py-3 font-bold text-neutral-900">{formatRupiah(summaryData.total_saldo || 0)}</td>
                <td className="text-end px-4 py-3 font-bold text-neutral-900">{formatRupiah(summaryData.total_saldo || 0)}</td>
                <td className="text-center px-4 py-3">-</td>
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default TabunganJurnalTab;