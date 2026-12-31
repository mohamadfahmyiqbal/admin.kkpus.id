import { useState, useMemo } from "react";
import TablePagination from "../../../components/ui/TablePagination";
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

const JualBeliReportListTable = ({
  listData = [],
  listTotals,
  loading,
  formatRupiah,
  currentYear,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [colFilters, setColFilters] = useState({
    nama: "",
    // Tahun Ini
    iniTotal: "",
    iniPokok: "",
    iniDp: "",
    iniMargin: "",
    iniCicilan: "",
    // Tahun Lalu
    laluTotal: "",
    laluPokok: "",
    laluDp: "",
    laluMargin: "",
    laluCicilan: "",
    // 2 Tahun Lalu
    lalu2Total: "",
    lalu2Pokok: "",
    lalu2Dp: "",
    lalu2Margin: "",
    lalu2Cicilan: "",
  });

  const handleFilterChange = (field, value) => {
    setColFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setColFilters({
      nama: "",
      iniTotal: "",
      iniPokok: "",
      iniDp: "",
      iniMargin: "",
      iniCicilan: "",
      laluTotal: "",
      laluPokok: "",
      laluDp: "",
      laluMargin: "",
      laluCicilan: "",
      lalu2Total: "",
      lalu2Pokok: "",
      lalu2Dp: "",
      lalu2Margin: "",
      lalu2Cicilan: "",
    });
    setCurrentPage(1);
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
    setCurrentPage(1);
  };

  const renderSortIcon = (key) => sortIcon(sortConfig, key);

  const hasAnyFilter = Object.values(colFilters).some((v) => Boolean(v));

  // 1. Filter
  const filteredList = useMemo(() => {
    return listData.filter((item) => {
      const namaStr = (item.nama || "").toLowerCase();
      if (colFilters.nama && !namaStr.includes(colFilters.nama.toLowerCase().trim())) {
        return false;
      }

      // Helper check numeric filter
      const checkNumeric = (filterVal, numVal) => {
        if (!filterVal) return true;
        const clean = filterVal.replace(/\D/g, "");
        return String(numVal || 0).includes(clean);
      };

      if (!checkNumeric(colFilters.iniTotal, item.tahun_ini?.total)) return false;
      if (!checkNumeric(colFilters.iniPokok, item.tahun_ini?.pokok)) return false;
      if (!checkNumeric(colFilters.iniDp, item.tahun_ini?.dp)) return false;
      if (!checkNumeric(colFilters.iniMargin, item.tahun_ini?.margin)) return false;
      if (!checkNumeric(colFilters.iniCicilan, item.tahun_ini?.cicilan)) return false;

      if (!checkNumeric(colFilters.laluTotal, item.tahun_lalu?.total)) return false;
      if (!checkNumeric(colFilters.laluPokok, item.tahun_lalu?.pokok)) return false;
      if (!checkNumeric(colFilters.laluDp, item.tahun_lalu?.dp)) return false;
      if (!checkNumeric(colFilters.laluMargin, item.tahun_lalu?.margin)) return false;
      if (!checkNumeric(colFilters.laluCicilan, item.tahun_lalu?.cicilan)) return false;

      if (!checkNumeric(colFilters.lalu2Total, item.tahun_lalu2?.total)) return false;
      if (!checkNumeric(colFilters.lalu2Pokok, item.tahun_lalu2?.pokok)) return false;
      if (!checkNumeric(colFilters.lalu2Dp, item.tahun_lalu2?.dp)) return false;
      if (!checkNumeric(colFilters.lalu2Margin, item.tahun_lalu2?.margin)) return false;
      if (!checkNumeric(colFilters.lalu2Cicilan, item.tahun_lalu2?.cicilan)) return false;

      return true;
    });
  }, [listData, colFilters]);

  // 2. Sort
  const sortedList = useMemo(() => {
    if (!sortConfig.key) return filteredList;
    return [...filteredList].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === "nama") {
        aVal = a.nama || "";
        bVal = b.nama || "";
      } else if (sortConfig.key.startsWith("tahun_ini_")) {
        const sub = sortConfig.key.replace("tahun_ini_", "");
        aVal = Number(a.tahun_ini?.[sub] || 0);
        bVal = Number(b.tahun_ini?.[sub] || 0);
      } else if (sortConfig.key.startsWith("tahun_lalu_")) {
        const sub = sortConfig.key.replace("tahun_lalu_", "");
        aVal = Number(a.tahun_lalu?.[sub] || 0);
        bVal = Number(b.tahun_lalu?.[sub] || 0);
      } else if (sortConfig.key.startsWith("tahun_lalu2_")) {
        const sub = sortConfig.key.replace("tahun_lalu2_", "");
        aVal = Number(a.tahun_lalu2?.[sub] || 0);
        bVal = Number(b.tahun_lalu2?.[sub] || 0);
      }

      if (typeof aVal === "string") {
        return sortConfig.direction === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filteredList, sortConfig]);

  // 3. Pagination
  const totalItems = sortedList.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedList = sortedList.slice(startIndex, startIndex + pageSize);

  return (
    <div>
      <div className="border border-neutral-200 dark:border-neutral-700 rounded-lg overflow-hidden">
        <table
          className="min-w-full align-middle text-sm text-nowrap"
          style={{ minWidth: "1700px" }}
        >
          <caption className="sr-only">
            Laporan data pembiayaan jual beli per anggota meliputi total, pokok,
            DP, margin, dan cicilan untuk tiga tahun terakhir
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-700 sticky top-0 z-10">
            {/* Baris 1: Header Grup Tahun */}
            <tr>
              <th
                rowSpan="2"
                className="align-middle px-3 py-2 select-none cursor-pointer text-left sticky left-0 bg-neutral-100 dark:bg-neutral-700 z-20 border-r border-neutral-200 dark:border-neutral-700 w-[50px]"
                style={{ zIndex: 3 }}
              >
                No
              </th>
              <th
                rowSpan="2"
                role="button"
                className="align-middle px-3 py-2 select-none cursor-pointer text-left sticky bg-neutral-100 dark:bg-neutral-700 z-20 border-r-2 border-neutral-300 dark:border-neutral-600"
                style={{
                  left: "50px",
                  zIndex: 3,
                  minWidth: "160px",
                  borderRight: "2px solid #dee2e6",
                }}
                onClick={() => handleSort("nama")}
              >
                Nama {renderSortIcon("nama")}
              </th>
              <th colSpan="5" style={{ borderRight: "2px solid #dee2e6" }}>
                Pembiayaan Tahun Ini ({currentYear})
              </th>
              <th colSpan="5" style={{ borderRight: "2px solid #dee2e6" }}>
                Pembiayaan {currentYear - 1}
              </th>
              <th colSpan="5">Pembiayaan {currentYear - 2}</th>
            </tr>

            {/* Baris 2: Sub-Kolom Komponen Pembiayaan */}
            <tr>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_ini_total")}
              >
                Total {renderSortIcon("tahun_ini_total")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_ini_pokok")}
              >
                Pokok {renderSortIcon("tahun_ini_pokok")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_ini_dp")}
              >
                DP {renderSortIcon("tahun_ini_dp")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_ini_margin")}
              >
                Margin {renderSortIcon("tahun_ini_margin")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                style={{ borderRight: "2px solid #dee2e6" }}
                onClick={() => handleSort("tahun_ini_cicilan")}
              >
                Cicilan {renderSortIcon("tahun_ini_cicilan")}
              </th>

              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu_total")}
              >
                Total {renderSortIcon("tahun_lalu_total")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu_pokok")}
              >
                Pokok {renderSortIcon("tahun_lalu_pokok")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu_dp")}
              >
                DP {renderSortIcon("tahun_lalu_dp")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu_margin")}
              >
                Margin {renderSortIcon("tahun_lalu_margin")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                style={{ borderRight: "2px solid #dee2e6" }}
                onClick={() => handleSort("tahun_lalu_cicilan")}
              >
                Cicilan {renderSortIcon("tahun_lalu_cicilan")}
              </th>

              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu2_total")}
              >
                Total {renderSortIcon("tahun_lalu2_total")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu2_pokok")}
              >
                Pokok {renderSortIcon("tahun_lalu2_pokok")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu2_dp")}
              >
                DP {renderSortIcon("tahun_lalu2_dp")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu2_margin")}
              >
                Margin {renderSortIcon("tahun_lalu2_margin")}
              </th>
              <th
                role="button"
                className="px-2 py-1 select-none cursor-pointer text-right whitespace-nowrap"
                onClick={() => handleSort("tahun_lalu2_cicilan")}
              >
                Cicilan {renderSortIcon("tahun_lalu2_cicilan")}
              </th>
            </tr>

            {/* Baris 3: Input Pencarian di SEMUA Kolom */}
            <tr className="bg-neutral-100 dark:bg-neutral-700">
              <th
                className="px-1 py-2 text-center sticky left-0 bg-neutral-100 dark:bg-neutral-700 z-20 border-r border-neutral-200 dark:border-neutral-700"
                style={{ zIndex: 3 }}
              >
                {hasAnyFilter && (
                  <button
                    onClick={handleResetFilters}
                    title="Reset Semua Filter"
                    className="inline-flex items-center justify-center rounded-md p-0.5 border-transparent text-sm font-medium border border-transparent hover:bg-[#ef4444]/10 text-[#ef4444] focus:outline-none focus:ring-2 focus:ring-[#ef4444] transition-colors"
                  >
                    <X size={14} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </th>
              <th className="px-2 py-2 sticky bg-neutral-100 dark:bg-neutral-700 z-20 border-r-2 border-neutral-300 dark:border-neutral-600" style={{ left: "50px", zIndex: 3 }}>
                <input
                  type="text"
                  aria-label="Filter Cari nama"
                  placeholder="Cari nama..."
                  value={colFilters.nama}
                  onChange={(e) => handleFilterChange("nama", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-3 py-1 text-xs focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[140px]"
                />
              </th>
              {/* Tahun Ini */}
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Total"
                  placeholder="Total..."
                  value={colFilters.iniTotal}
                  onChange={(e) => handleFilterChange("iniTotal", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Pokok"
                  placeholder="Pokok..."
                  value={colFilters.iniPokok}
                  onChange={(e) => handleFilterChange("iniPokok", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter DP"
                  placeholder="DP..."
                  value={colFilters.iniDp}
                  onChange={(e) => handleFilterChange("iniDp", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Margin"
                  placeholder="Margin..."
                  value={colFilters.iniMargin}
                  onChange={(e) => handleFilterChange("iniMargin", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2" style={{ borderRight: "2px solid #dee2e6" }}>
                <input
                  type="text"
                  aria-label="Filter Cicilan"
                  placeholder="Cicilan..."
                  value={colFilters.iniCicilan}
                  onChange={(e) => handleFilterChange("iniCicilan", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              {/* Tahun Lalu */}
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Total"
                  placeholder="Total..."
                  value={colFilters.laluTotal}
                  onChange={(e) => handleFilterChange("laluTotal", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Pokok"
                  placeholder="Pokok..."
                  value={colFilters.laluPokok}
                  onChange={(e) => handleFilterChange("laluPokok", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter DP"
                  placeholder="DP..."
                  value={colFilters.laluDp}
                  onChange={(e) => handleFilterChange("laluDp", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Margin"
                  placeholder="Margin..."
                  value={colFilters.laluMargin}
                  onChange={(e) => handleFilterChange("laluMargin", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2" style={{ borderRight: "2px solid #dee2e6" }}>
                <input
                  type="text"
                  aria-label="Filter Cicilan"
                  placeholder="Cicilan..."
                  value={colFilters.laluCicilan}
                  onChange={(e) => handleFilterChange("laluCicilan", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              {/* 2 Tahun Lalu */}
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Total"
                  placeholder="Total..."
                  value={colFilters.lalu2Total}
                  onChange={(e) => handleFilterChange("lalu2Total", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Pokok"
                  placeholder="Pokok..."
                  value={colFilters.lalu2Pokok}
                  onChange={(e) => handleFilterChange("lalu2Pokok", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter DP"
                  placeholder="DP..."
                  value={colFilters.lalu2Dp}
                  onChange={(e) => handleFilterChange("lalu2Dp", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Margin"
                  placeholder="Margin..."
                  value={colFilters.lalu2Margin}
                  onChange={(e) => handleFilterChange("lalu2Margin", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
              <th className="px-1 py-2">
                <input
                  type="text"
                  aria-label="Filter Cicilan"
                  placeholder="Cicilan..."
                  value={colFilters.lalu2Cicilan}
                  onChange={(e) => handleFilterChange("lalu2Cicilan", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white text-right px-3 py-1 text-xs min-w-[85px]"
                />
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-700">
            {loading ? (
              <tr>
                <td colSpan="17" className="text-center py-10">
                  <div className="relative h-6 w-6 mx-auto mb-2">
                    <div className="animate-spin absolute h-6 w-6 rounded-full border-b-2 border-navy-600"></div>
                  </div>
                  <div className="mt-2 text-neutral-500">Memuat data laporan...</div>
                </td>
              </tr>
            ) : paginatedList.length === 0 ? (
              <tr>
                <td colSpan="17" className="text-center text-neutral-500 py-10">
                  Belum ada data laporan yang cocok dengan pencarian
                </td>
              </tr>
            ) : (
              paginatedList.map((item, idx) => (
                <tr
                  key={item.id || idx}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-700"
                >
                  <td
                    className="text-center px-3 py-2 sticky left-0 bg-white dark:bg-neutral-800 z-20 border-r border-neutral-200 dark:border-neutral-700"
                    style={{ borderRight: "1px solid #dee2e6" }}
                  >
                    {startIndex + idx + 1}
                  </td>
                  <td
                    className="font-medium px-3 py-2 sticky bg-white dark:bg-neutral-800 z-20"
                    style={{
                      left: "50px",
                      borderRight: "2px solid #dee2e6",
                    }}
                  >
                    {item.nama}
                  </td>
                  <td className="text-right text-navy-600 font-medium bg-neutral-50 py-2">
                    {formatRupiah(item.tahun_ini?.total)}
                  </td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_ini?.pokok)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_ini?.dp)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_ini?.margin)}</td>
                  <td
                    className="text-right py-2"
                    style={{ borderRight: "2px solid #dee2e6" }}
                  >
                    {formatRupiah(item.tahun_ini?.cicilan)}
                  </td>
                  <td className="text-right text-navy-600 font-medium bg-neutral-50 py-2">
                    {formatRupiah(item.tahun_lalu?.total)}
                  </td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu?.pokok)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu?.dp)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu?.margin)}</td>
                  <td
                    className="text-right py-2"
                    style={{ borderRight: "2px solid #dee2e6" }}
                  >
                    {formatRupiah(item.tahun_lalu?.cicilan)}
                  </td>
                  <td className="text-right text-navy-600 font-medium bg-neutral-50 py-2">
                    {formatRupiah(item.tahun_lalu2?.total)}
                  </td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu2?.pokok)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu2?.dp)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu2?.margin)}</td>
                  <td className="text-right py-2">{formatRupiah(item.tahun_lalu2?.cicilan)}</td>
                </tr>
              ))
            )}
          </tbody>
          {listData.length > 0 && listTotals && (
            <tfoot className="bg-neutral-100 dark:bg-neutral-700 font-bold sticky bottom-0 z-10">
              <tr>
                <td
                  colSpan="2"
                  className="text-center px-3 py-2 sticky left-0 bg-neutral-100 dark:bg-neutral-700 z-20 border-r-2 border-neutral-300 dark:border-neutral-600"
                  style={{ borderRight: "2px solid #dee2e6" }}
                >
                  Total Keseluruhan
                </td>
                <td className="text-right text-navy-600 py-2">
                  {formatRupiah(listTotals.tahun_ini.total)}
                </td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_ini.pokok)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_ini.dp)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_ini.margin)}</td>
                <td
                  className="text-right py-2"
                  style={{ borderRight: "2px solid #dee2e6" }}
                >
                  {formatRupiah(listTotals.tahun_ini.cicilan)}
                </td>
                <td className="text-right text-navy-600 py-2">
                  {formatRupiah(listTotals.tahun_lalu.total)}
                </td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu.pokok)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu.dp)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu.margin)}</td>
                <td
                  className="text-right py-2"
                  style={{ borderRight: "2px solid #dee2e6" }}
                >
                  {formatRupiah(listTotals.tahun_lalu.cicilan)}
                </td>
                <td className="text-right text-navy-600 py-2">
                  {formatRupiah(listTotals.tahun_lalu2.total)}
                </td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu2.pokok)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu2.dp)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu2.margin)}</td>
                <td className="text-right py-2">{formatRupiah(listTotals.tahun_lalu2.cicilan)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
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
          ariaLabel="Pagination jual beli laporan"
        />
      )}
    </div>
  );
};

export default JualBeliReportListTable;
