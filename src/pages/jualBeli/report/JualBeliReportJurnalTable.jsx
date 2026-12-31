import { useState, useMemo } from "react";
import { X, ArrowsDownUp, CaretUp, CaretDown } from "phosphor-react";

const sortIcon = (sortConfig, key) => {
  if (sortConfig.key !== key) {
    return <ArrowsDownUp size={12} className="text-neutral-500 ms-1 opacity-50" aria-hidden="true" />;
  }
  return sortConfig.direction === "asc" ? (
    <CaretUp size={12} className="text-navy-600 ms-1" weight="bold" aria-hidden="true" />
  ) : (
    <CaretDown size={12} className="text-navy-600 ms-1" weight="bold" aria-hidden="true" />
  );
};

const JualBeliReportJurnalTable = ({
  jurnal = {},
  loading,
  hasData,
  formatRupiah,
}) => {
  const [colFilters, setColFilters] = useState({
    akun: "",
    deskripsi: "",
    debet: "",
    kredit: "",
  });

  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });

  const rawRows = useMemo(() => {
    return [
      {
        id: 1,
        akun: "110-01",
        deskripsi: "Kas",
        isIndent: false,
        debet: jurnal.kas || 0,
        kredit: 0,
      },
      {
        id: 2,
        akun: "112-01",
        deskripsi: "Piutang Usaha",
        isIndent: false,
        debet: jurnal.piutangJualBeli || 0,
        kredit: 0,
      },
      {
        id: 3,
        akun: "112-02",
        deskripsi: "HPP (Harga Pokok Penjualan)",
        isIndent: true,
        debet: 0,
        kredit: jurnal.piutangPokok || 0,
      },
    ];
  }, [jurnal]);

  const handleFilterChange = (field, value) => {
    setColFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setColFilters({
      akun: "",
      deskripsi: "",
      debet: "",
      kredit: "",
    });
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const renderSortIcon = (key) => sortIcon(sortConfig, key);

  const hasAnyFilter = Object.values(colFilters).some((v) => Boolean(v));

  // Filter
  const filteredRows = useMemo(() => {
    return rawRows.filter((row) => {
      if (
        colFilters.akun &&
        !row.akun.toLowerCase().includes(colFilters.akun.toLowerCase().trim())
      ) {
        return false;
      }
      if (
        colFilters.deskripsi &&
        !row.deskripsi
          .toLowerCase()
          .includes(colFilters.deskripsi.toLowerCase().trim())
      ) {
        return false;
      }
      if (colFilters.debet) {
        const clean = colFilters.debet.replace(/\D/g, "");
        const formatted = formatRupiah(row.debet).toLowerCase();
        if (
          !String(row.debet).includes(clean) &&
          !formatted.includes(colFilters.debet.toLowerCase())
        ) {
          return false;
        }
      }
      if (colFilters.kredit) {
        const clean = colFilters.kredit.replace(/\D/g, "");
        const formatted = formatRupiah(row.kredit).toLowerCase();
        if (
          !String(row.kredit).includes(clean) &&
          !formatted.includes(colFilters.kredit.toLowerCase())
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rawRows, colFilters, formatRupiah]);

  // Sort
  const sortedRows = useMemo(() => {
    if (!sortConfig.key) return filteredRows;
    return [...filteredRows].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (typeof aVal === "string") {
        return sortConfig.direction === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filteredRows, sortConfig]);

  return (
    <div className="overflow-x-auto">
      <div className="border border-neutral-200 dark:border-neutral-700 rounded-lg overflow-hidden">
        <table className="w-full text-left min-w-[640px] text-sm">
          <caption className="sr-only">
            Jurnal akuntansi jual beli meliputi akun, deskripsi, debet, dan
            kredit
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-700 sticky top-0 z-10">
            <tr>
              <th
                role="button"
                className="px-4 py-2 select-none cursor-pointer whitespace-nowrap"
                style={{ width: "160px" }}
                onClick={() => handleSort("akun")}
              >
                Akun {renderSortIcon("akun")}
              </th>
              <th
                role="button"
                className="px-4 py-2 select-none cursor-pointer whitespace-nowrap"
                onClick={() => handleSort("deskripsi")}
              >
                Deskripsi {renderSortIcon("deskripsi")}
              </th>
              <th
                role="button"
                className="px-4 py-2 select-none cursor-pointer whitespace-nowrap text-right"
                style={{ width: "200px" }}
                onClick={() => handleSort("debet")}
              >
                Debet {renderSortIcon("debet")}
              </th>
              <th
                role="button"
                className="px-4 py-2 select-none cursor-pointer whitespace-nowrap text-right"
                style={{ width: "200px" }}
                onClick={() => handleSort("kredit")}
              >
                Kredit {renderSortIcon("kredit")}
              </th>
            </tr>

            {/* Baris Input Filter */}
            <tr className="bg-neutral-100 dark:bg-neutral-700">
              <th className="py-2 px-2">
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    aria-label="Filter Cari akun"
                    placeholder="Cari akun..."
                    value={colFilters.akun}
                    onChange={(e) => handleFilterChange("akun", e.target.value)}
                    className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs shadow-none border-neutral-300 focus:border-navy-600 focus:ring-1 focus:ring-navy-600"
                  />
                  {hasAnyFilter && (
                    <button
                      onClick={handleResetFilters}
                      title="Reset Semua Filter"
                      className="inline-flex items-center justify-center rounded-md text-sm font-medium shadow-sm border border-transparent bg-transparent hover:bg-[#ef4444]/10 text-[#ef4444] focus:outline-none focus:ring-2 focus:ring-[#ef4444] transition-colors"
                    >
                      <X size={14} weight="bold" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </th>
              <th className="py-2 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari deskripsi"
                  placeholder="Cari deskripsi..."
                  value={colFilters.deskripsi}
                  onChange={(e) => handleFilterChange("deskripsi", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs focus:border-navy-600 focus:ring-1 focus:ring-navy-600"
                />
              </th>
              <th className="py-2 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari debet"
                  placeholder="Cari debet..."
                  value={colFilters.debet}
                  onChange={(e) => handleFilterChange("debet", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600"
                />
              </th>
              <th className="py-2 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari kredit"
                  placeholder="Cari kredit..."
                  value={colFilters.kredit}
                  onChange={(e) => handleFilterChange("kredit", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600"
                />
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-700">
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-10">
                  <div className="relative h-6 w-6 mx-auto mb-2">
                    <div className="animate-spin absolute h-6 w-6 rounded-full border-b-2 border-navy-600"></div>
                  </div>
                  <span className="text-neutral-500">Memuat data jurnal...</span>
                </td>
              </tr>
            ) : !hasData ? (
              <tr>
                <td colSpan="4" className="text-center text-neutral-500 py-10">
                  Belum ada data laporan
                </td>
              </tr>
            ) : sortedRows.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center text-neutral-500 py-10">
                  Tidak ada baris jurnal yang sesuai dengan pencarian
                </td>
              </tr>
            ) : (
              sortedRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-700"
                >
                  <td className="px-4 py-2 font-medium">{row.akun}</td>
                  <td className={`px-4 py-2 ${row.isIndent ? "ps-6" : ""}`}>
                    {row.deskripsi}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {row.debet > 0 ? formatRupiah(row.debet) : "-"}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {row.kredit > 0 ? formatRupiah(row.kredit) : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          {hasData && (
            <tfoot className="font-bold bg-neutral-100 dark:bg-neutral-700 sticky bottom-0 z-10">
              <tr>
                <td colSpan="2" className="text-center">
                  Total
                </td>
                <td className="px-4 py-2 text-right text-navy-600">
                  {formatRupiah(jurnal.totalDebit)}
                </td>
                <td className="px-4 py-2 text-right text-navy-600">
                  {formatRupiah(jurnal.totalKredit)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default JualBeliReportJurnalTable;
