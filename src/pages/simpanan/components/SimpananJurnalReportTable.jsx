import { useState, useMemo } from "react";
import { formatRupiah } from "./reportConstants";

const SimpananJurnalReportTable = ({ loading, summary }) => {
  const [searchAkun, setSearchAkun] = useState("");
  const [searchDeskripsi, setSearchDeskripsi] = useState("");
  const [searchDebet, setSearchDebet] = useState("");
  const [searchKredit, setSearchKredit] = useState("");

  const rows = useMemo(() => [
    { akun: "110-01", deskripsi: "Kas/Bank Simpanan", isSub: false, debet: summary.total_all, kredit: null },
    { akun: "310-01", deskripsi: "Simpanan Pokok", isSub: true, debet: null, kredit: summary.total_pokok },
    { akun: "310-02", deskripsi: "Simpanan Wajib", isSub: true, debet: null, kredit: summary.total_wajib },
    { akun: "210-01", deskripsi: "Simpanan Sukarela", isSub: true, debet: null, kredit: summary.total_sukarela },
  ], [summary]);

  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const matchAkun = !searchAkun.trim() || r.akun.toLowerCase().includes(searchAkun.toLowerCase());
      const matchDeskripsi = !searchDeskripsi.trim() || r.deskripsi.toLowerCase().includes(searchDeskripsi.toLowerCase());
      const debetStr = r.debet != null ? formatRupiah(r.debet).toLowerCase() : "";
      const matchDebet = !searchDebet.trim() || debetStr.includes(searchDebet.toLowerCase()) || String(r.debet || "").includes(searchDebet);
      const kreditStr = r.kredit != null ? formatRupiah(r.kredit).toLowerCase() : "";
      const matchKredit = !searchKredit.trim() || kreditStr.includes(searchKredit.toLowerCase()) || String(r.kredit || "").includes(searchKredit);
      return matchAkun && matchDeskripsi && matchDebet && matchKredit;
    });
  }, [rows, searchAkun, searchDeskripsi, searchDebet, searchKredit]);

  const totalDebet = filteredRows.reduce((sum, r) => sum + (Number(r.debet) || 0), 0);
  const totalKredit = filteredRows.reduce((sum, r) => sum + (Number(r.kredit) || 0), 0);

  return (
    <div className="overflow-x-auto border border-gray-300 rounded-lg">
      <table className="min-w-full divide-y divide-gray-300 bg-white">
        <caption className="sr-only">Laporan jurnal akuntansi simpanan (Debet/Kredit)</caption>
        <thead className="bg-gray-50 sticky top-0 z-10">
          <tr className="text-xs uppercase text-gray-600">
            <th className="px-4 py-3 text-left w-[120px] font-normal">Akun</th>
            <th className="px-4 py-3 text-left font-normal">Deskripsi</th>
            <th className="px-4 py-3 text-right w-[200px] font-normal">Debet</th>
            <th className="px-4 py-3 text-right w-[200px] font-normal">Kredit</th>
          </tr>
          <tr className="text-xs uppercase text-gray-600">
            <th className="p-1 text-left font-normal">
              <input
                type="text"
                className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-navy focus:border-navy outline-none bg-transparent"
                placeholder="Cari Akun"
                value={searchAkun}
                aria-label="Filter by account name"
                onChange={(e) => setSearchAkun(e.target.value)}
              />
            </th>
            <th className="p-1 text-left font-normal">
              <input
                type="text"
                className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-navy focus:border-navy outline-none bg-transparent"
                placeholder="Cari Deskripsi"
                value={searchDeskripsi}
                aria-label="Filter by description"
                onChange={(e) => setSearchDeskripsi(e.target.value)}
              />
            </th>
            <th className="p-1 text-right font-normal">
              <input
                type="text"
                className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-navy focus:border-navy outline-none bg-transparent text-right"
                placeholder="Cari Debet"
                value={searchDebet}
                aria-label="Filter by debit amount"
                onChange={(e) => setSearchDebet(e.target.value)}
              />
            </th>
            <th className="p-1 text-right font-normal">
              <input
                type="text"
                className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-2 focus:ring-navy focus:border-navy outline-none bg-transparent text-right"
                placeholder="Cari Kredit"
                value={searchKredit}
                aria-label="Filter by credit amount"
                onChange={(e) => setSearchKredit(e.target.value)}
              />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-300">
          {loading ? (
            <tr>
              <td colSpan="4" className="px-4 py-4 text-center">
                <svg className="animate-spin h-4 w-4 text-navy inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>{" "}
                <span className="text-gray-500 ml-2">Memuat data...</span>
              </td>
            </tr>
          ) : filteredRows.length === 0 ? (
            <tr>
              <td colSpan="4" className="px-4 py-4 text-center text-gray-500">
                Tidak ada data jurnal yang sesuai dengan pencarian
              </td>
            </tr>
          ) : (
            <>
              {filteredRows.map((row) => (
                <tr key={row.akun}>
                  <td className="px-4 py-3 text-sm text-gray-900">{row.akun}</td>
                  <td className={`px-4 py-3 text-sm ${row.isSub ? "pl-4" : ""}`}>{row.deskripsi}</td>
                  <td className="px-4 py-3 text-sm text-right font-mono text-gray-900">{row.debet != null ? formatRupiah(row.debet) : "-"}</td>
                  <td className="px-4 py-3 text-sm text-right font-mono text-gray-900">{row.kredit != null ? formatRupiah(row.kredit) : "-"}</td>
                </tr>
              ))}
              <tr className="font-bold sticky top-[2rem] z-10 bg-white">
                <td colSpan="2" className="px-4 py-3 text-center font-normal">
                  Total
                </td>
                <td className="px-4 py-3 text-sm text-right font-mono text-gray-900">{formatRupiah(totalDebet)}</td>
                <td className="px-4 py-3 text-sm text-right font-mono text-gray-900">{formatRupiah(totalKredit)}</td>
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SimpananJurnalReportTable;