import { useState, useMemo } from "react";
import TablePagination from "../../../components/ui/TablePagination";
import EmptyState from "../../../components/ui/EmptyState";
import { ArrowsDownUp, CaretUp, CaretDown, X, Eye, Coins, CheckCircle, Trash } from "phosphor-react";

const sortIcon = (sortConfig, key) => {
  if (sortConfig.key !== key) {
    return <ArrowsDownUp size={13} className="text-neutral-500 ms-1 opacity-50" aria-hidden="true" />;
  }
  return sortConfig.direction === "asc" ? (
    <CaretUp size={13} className="text-navy-600 ms-1" weight="bold" aria-hidden="true" />
  ) : (
    <CaretDown size={13} className="text-navy-600 ms-1" weight="bold" aria-hidden="true" />
  );
};

const actionBtn = (icon, label, onClick, variant = "primary") => {
  const base =
    "inline-flex items-center justify-center rounded-md text-sm font-medium shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
  const variants = {
    primary: `${base} bg-navy-600 text-white hover:bg-navy-700 focus:ring-navy-600`,
    success: `${base} bg-emerald-500 text-white hover:bg-emerald-600 focus:ring-emerald-600`,
    warning: `${base} bg-[#f59e0b] text-white hover:bg-[#d97706] focus:ring-[#f59e0b]`,
    danger: `${base} bg-[#ef4444] text-white hover:bg-[#dc2626] focus:ring-[#ef4444]`,
    light: `${base} bg-neutral-100 text-neutral-700 hover:bg-neutral-200 focus:ring-neutral-300`,
  };
  return (
    <button
      className={variants[variant]}
      onClick={onClick}
      title={label}
      aria-label={label}
    >
      {icon}
    </button>
  );
};

const JualBeliTable = ({
  list = [],
  isApprovalTab = false,
  formatRp,
  onViewDetail,
  onViewSetoran,
  onApprove,
  onDelete,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "asc" });
  const [colFilters, setColFilters] = useState({
    anggota: "",
    type: "",
    namaBarang: "",
    totalJualBeli: "",
    dp: "",
    tenor: "",
    sisaTenor: "",
    cicilan: "",
    piutang: "",
    diskon: "",
    sisaCicilan: "",
    status: "",
  });

  const handleFilterChange = (field, value) => {
    setColFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setColFilters({
      anggota: "",
      type: "",
      namaBarang: "",
      totalJualBeli: "",
      dp: "",
      tenor: "",
      sisaTenor: "",
      cicilan: "",
      piutang: "",
      diskon: "",
      sisaCicilan: "",
      status: "",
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

  // 1. Filter data per kolom
  const filteredList = useMemo(() => {
    return list.filter((tx) => {
      // Hanya kontrak yang memang ditutup eksplisit (COMPLETED/LUNAS) yang boleh
      // memiliki sisa sebagai diskon pelunasan. Status PAID hasil kalkulasi
      // backend tidak boleh dianggap diskon.
      const isCompleted =
        tx.status === "LUNAS" || tx.status === "COMPLETED";
      const totalReq =
        Number(tx.item_price || tx.amount_requested || 0) +
        Number(tx.operational_cost || 0);
      const margin = Number(tx.margin_amount || 0);
      const dp = Number(tx.down_payment || 0);
      const totalJualBeli = totalReq + margin;
      const piutang = totalJualBeli - dp;
      const paidAmount = Number(tx.paid_amount || 0);
      const installment = Number(tx.monthly_installment || 1);
      let discount = Number(tx.discount || 0);
      let sisaCicilan = totalJualBeli - paidAmount - discount;

      if (isCompleted && sisaCicilan > 0) {
        discount += sisaCicilan;
        sisaCicilan = 0;
      }

      const sisaTenor =
        tx.sisa_tenor === undefined
          ? Math.max(
              0,
              tx.cooperation_months -
                Math.floor(Math.max(0, paidAmount - dp) / installment)
            )
          : tx.sisa_tenor;

      const anggotaStr = (
        tx.nama_nasabah ||
        tx.member_name ||
        tx.user_id ||
        ""
      ).toLowerCase();
      const typeStr = (tx.category || "").toLowerCase();
      const barangStr = (tx.item_name || tx.purpose || "").toLowerCase();
      const statusStr = (tx.status || "").toLowerCase();

      // Check text filters
      if (
        colFilters.anggota &&
        !anggotaStr.includes(colFilters.anggota.toLowerCase().trim())
      ) {
        return false;
      }
      if (
        colFilters.type &&
        !typeStr.includes(colFilters.type.toLowerCase().trim())
      ) {
        return false;
      }
      if (
        colFilters.namaBarang &&
        !barangStr.includes(colFilters.namaBarang.toLowerCase().trim())
      ) {
        return false;
      }
      if (
        colFilters.status &&
        !statusStr.includes(colFilters.status.toLowerCase().trim())
      ) {
        return false;
      }

      // Check numeric/string values for remaining columns
      if (
        colFilters.totalJualBeli &&
        !String(totalJualBeli).includes(colFilters.totalJualBeli.replace(/\D/g, ""))
      ) {
        return false;
      }
      if (
        colFilters.dp &&
        !String(dp).includes(colFilters.dp.replace(/\D/g, ""))
      ) {
        return false;
      }
      if (
        colFilters.tenor &&
        !String(tx.cooperation_months || "").includes(colFilters.tenor.trim())
      ) {
        return false;
      }
      if (
        colFilters.sisaTenor &&
        !String(sisaTenor).includes(colFilters.sisaTenor.trim())
      ) {
        return false;
      }
      if (
        colFilters.cicilan &&
        !String(installment).includes(colFilters.cicilan.replace(/\D/g, ""))
      ) {
        return false;
      }
      if (
        colFilters.piutang &&
        !String(piutang).includes(colFilters.piutang.replace(/\D/g, ""))
      ) {
        return false;
      }
      if (
        colFilters.diskon &&
        !String(discount).includes(colFilters.diskon.replace(/\D/g, ""))
      ) {
        return false;
      }
      if (
        colFilters.sisaCicilan &&
        !String(sisaCicilan).includes(colFilters.sisaCicilan.replace(/\D/g, ""))
      ) {
        return false;
      }

      return true;
    });
  }, [list, colFilters]);

  // 2. Sort data
  const sortedList = useMemo(() => {
    if (!sortConfig.key) return filteredList;
    return [...filteredList].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (sortConfig.key === "anggota") {
        aVal = a.nama_nasabah || a.member_name || "";
        bVal = b.nama_nasabah || b.member_name || "";
      } else if (sortConfig.key === "namaBarang") {
        aVal = a.item_name || a.purpose || "";
        bVal = b.item_name || b.purpose || "";
      } else if (sortConfig.key === "totalJualBeli") {
        aVal =
          Number(a.item_price || a.amount_requested || 0) +
          Number(a.margin_amount || 0);
        bVal =
          Number(b.item_price || b.amount_requested || 0) +
          Number(b.margin_amount || 0);
      } else if (sortConfig.key === "dp") {
        aVal = Number(a.down_payment || 0);
        bVal = Number(b.down_payment || 0);
      } else if (sortConfig.key === "cicilan") {
        aVal = Number(a.monthly_installment || 0);
        bVal = Number(b.monthly_installment || 0);
      }

      if (typeof aVal === "string") {
        return sortConfig.direction === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [filteredList, sortConfig]);

  // 3. Paginate data
  const totalItems = sortedList.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedList = sortedList.slice(startIndex, startIndex + pageSize);

  return (
    <div>
      <div
        className="overflow-x-auto mt-3 border border-neutral-200 dark:border-neutral-700 rounded-lg"
        style={{ width: "100%", overflowX: "auto" }}
      >
        <table
          className="w-full text-sm text-nowrap align-middle"
          style={{ whiteSpace: "nowrap", minWidth: "1480px" }}
        >
          <caption className="sr-only">
            Daftar transaksi jual beli meliputi anggota, type, nama barang,
            total, DP, tenor, cicilan, piutang, diskon, sisa cicilan, dan
            status
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-700">
            {/* Baris 1: Header Nama Kolom & Sort */}
            <tr>
              <th className="px-2 py-2 text-center" style={{ width: "45px" }}>
                <input
                  type="checkbox"
                  checked={
                    paginatedList.length > 0 &&
                    paginatedList.every(
                      (tx) =>
                        selectedIds.includes(tx.id || tx.financing_id)
                    )
                  }
                  onChange={() =>
                    onToggleSelectAll &&
                    onToggleSelectAll(
                      paginatedList.map((tx) => tx.id || tx.financing_id)
                    )
                  }
                  title="Pilih Semua di Halaman Ini"
                  className="rounded border-neutral-300 text-navy-600 focus:ring-navy-600 hover:bg-neutral-50"
                />
              </th>
              <th className="px-2 py-2 text-neutral-500 font-bold text-center" style={{ width: "150px" }}>
                Action
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-center"
                onClick={() => handleSort("anggota")}
              >
                Anggota {renderSortIcon("anggota")}
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-center"
                onClick={() => handleSort("category")}
              >
                Type {renderSortIcon("category")}
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-center"
                onClick={() => handleSort("namaBarang")}
              >
                Nama Barang {renderSortIcon("namaBarang")}
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-right"
                onClick={() => handleSort("totalJualBeli")}
              >
                Total Jual Beli {renderSortIcon("totalJualBeli")}
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-right"
                onClick={() => handleSort("dp")}
              >
                DP {renderSortIcon("dp")}
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-center"
                onClick={() => handleSort("cooperation_months")}
              >
                Tenor {renderSortIcon("cooperation_months")}
              </th>
              <th className="px-2 py-2 text-neutral-500 font-bold text-center">
                Sisa Tenor
              </th>
              <th
                role="button"
                className="px-2 py-2 text-neutral-500 font-bold select-none text-right"
                onClick={() => handleSort("cicilan")}
              >
                Cicilan {renderSortIcon("cicilan")}
              </th>
              <th className="px-2 py-2 text-neutral-500 font-bold text-right">
                Piutang
              </th>
              <th className="px-2 py-2 text-neutral-500 font-bold text-right">
                Diskon Pelunasan
              </th>
              <th className="px-2 py-2 text-neutral-500 font-bold text-right">
                Sisa Cicilan
              </th>
              <th
                role="button"
                className="px-4 py-2 text-neutral-500 font-bold select-none text-center"
                onClick={() => handleSort("status")}
              >
                Status Cicilan {renderSortIcon("status")}
              </th>
            </tr>

            {/* Baris 2: Input Pencarian di SEMUA kolom kecuali Action */}
            <tr className="bg-neutral-100 dark:bg-neutral-700">
              <th className="py-1 px-2 text-center"></th>
              <th className="py-1 px-2 text-center">
                {hasAnyFilter ? (
                  <button
                    onClick={handleResetFilters}
                    title="Reset Semua Pencarian Kolom"
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 border border-transparent text-xs font-semibold border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444]/10 focus:outline-none focus:ring-2 focus:ring-[#ef4444] transition-colors"
                  >
                    <X size={15} weight="bold" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                ) : (
                  <span className="text-neutral-500 text-xs opacity-50">
                    Filter:
                  </span>
                )}
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari anggota"
                  placeholder="Cari anggota..."
                  value={colFilters.anggota}
                  onChange={(e) => handleFilterChange("anggota", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900 shadow-none focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[140px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari type"
                  placeholder="Cari type..."
                  value={colFilters.type}
                  onChange={(e) => handleFilterChange("type", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900 focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[110px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Cari barang"
                  placeholder="Cari barang..."
                  value={colFilters.namaBarang}
                  onChange={(e) => handleFilterChange("namaBarang", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900 focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[140px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Total"
                  placeholder="Total..."
                  value={colFilters.totalJualBeli}
                  onChange={(e) => handleFilterChange("totalJualBeli", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[110px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter DP"
                  placeholder="DP..."
                  value={colFilters.dp}
                  onChange={(e) => handleFilterChange("dp", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[90px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Tenor"
                  placeholder="Tenor..."
                  value={colFilters.tenor}
                  onChange={(e) => handleFilterChange("tenor", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-center focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[75px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Sisa"
                  placeholder="Sisa..."
                  value={colFilters.sisaTenor}
                  onChange={(e) => handleFilterChange("sisaTenor", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-center focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[75px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Cicilan"
                  placeholder="Cicilan..."
                  value={colFilters.cicilan}
                  onChange={(e) => handleFilterChange("cicilan", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[100px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Piutang"
                  placeholder="Piutang..."
                  value={colFilters.piutang}
                  onChange={(e) => handleFilterChange("piutang", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[100px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Diskon"
                  placeholder="Diskon..."
                  value={colFilters.diskon}
                  onChange={(e) => handleFilterChange("diskon", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[90px]"
                />
              </th>
              <th className="py-1 px-2">
                <input
                  type="text"
                  aria-label="Filter Sisa"
                  placeholder="Sisa..."
                  value={colFilters.sisaCicilan}
                  onChange={(e) => handleFilterChange("sisaCicilan", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs text-right focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[100px]"
                />
              </th>
              <th className="py-1 px-2">
                <select
                  aria-label="Filter status transaksi"
                  value={colFilters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="block w-full rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs focus:border-navy-600 focus:ring-1 focus:ring-navy-600 min-w-[115px]"
                >
                  <option value="">Semua Status</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="PAID">PAID</option>
                  <option value="LUNAS">LUNAS</option>
                  <option value="PENDING">PENDING</option>
                </select>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-neutral-800 divide-y divide-neutral-200 dark:divide-neutral-700">
            {paginatedList.length === 0 ? (
              <tr>
                <td colSpan="14" className="p-0 border-none">
                  <EmptyState
                    title="Tidak ada transaksi"
                    message="Belum ada data transaksi yang cocok dengan kriteria pencarian."
                  />
                </td>
              </tr>
            ) : (
              paginatedList.map((tx) => {
                const isCompleted =
                  tx.status === "LUNAS" || tx.status === "COMPLETED";
                const totalReq =
                  Number(tx.item_price || tx.amount_requested || 0) +
                  Number(tx.operational_cost || 0);
                const margin = Number(tx.margin_amount || 0);
                const dp = Number(tx.down_payment || 0);
                const totalJualBeli = totalReq + margin;
                const piutang = totalJualBeli - dp;
                const paidAmount = Number(tx.paid_amount || 0);
                const installment = Number(tx.monthly_installment || 1);
                let discount = Number(tx.discount || 0);
                let sisaCicilan = totalJualBeli - paidAmount - discount;

                if (isCompleted && sisaCicilan > 0) {
                  discount += sisaCicilan;
                  sisaCicilan = 0;
                }

                const sisaTenor =
                  tx.sisa_tenor === undefined
                    ? Math.max(
                        0,
                        tx.cooperation_months -
                          Math.floor(
                            Math.max(0, paidAmount - dp) / installment
                          )
                      )
                    : tx.sisa_tenor;

                const isTxApproved =
                  tx.status === "APPROVED" ||
                  tx.status === "PAID" ||
                  tx.status === "COMPLETED" ||
                  tx.status === "LUNAS" ||
                  tx.status === "ACTIVE";

                const statusVariant = isTxApproved
                  ? "success"
                  : tx.status === "PENDING"
                  ? "warning"
                  : "secondary";

                return (
                  <tr
                    key={tx.id || tx.financing_id}
                    className={`hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors ${
                      selectedIds.includes(tx.id || tx.financing_id)
                        ? "bg-navy-600/10"
                        : ""
                    }`}
                  >
                    <td className="px-2 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(tx.id || tx.financing_id)}
                        onChange={() =>
                          onToggleSelect &&
                          onToggleSelect(tx.id || tx.financing_id)
                        }
                        className="rounded border-neutral-300 text-navy-600 focus:ring-navy-600 hover:bg-neutral-50"
                      />
                    </td>
                    {/* Action Buttons */}
                    <td className="px-2 py-2 text-center">
                      <div className="flex justify-center gap-1">
                        {actionBtn(
                          <Eye size={16} weight="bold" aria-hidden="true" />,
                          "Lihat Detail",
                          () => onViewDetail(tx)
                        )}
                        {actionBtn(
                          <Coins size={16} weight="bold" aria-hidden="true" />,
                          "Kartu Setoran",
                          () => onViewSetoran(tx),
                          "success"
                        )}

                        {isApprovalTab && tx.status === "PENDING" && (
                          actionBtn(
                            <CheckCircle size={16} weight="bold" aria-hidden="true" />,
                            "Approval",
                            () => onApprove(tx),
                            "warning"
                          )
                        )}

                        {onDelete && (
                          actionBtn(
                            <Trash size={16} weight="bold" aria-hidden="true" />,
                            "Hapus Transaksi",
                            () => onDelete(tx),
                            "danger"
                          )
                        )}
                      </div>
                    </td>
                    <td className="px-2 py-2">
                      <div>
                        <span className="font-bold text-neutral-900">
                          {tx.nama_nasabah ||
                            tx.member_name ||
                            tx.user_id ||
                            "-"}
                        </span>
                        {tx.member_no && (
                          <span className="text-neutral-500 text-xs">
                            No: {tx.member_no}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-2 py-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border bg-neutral-100 text-neutral-600 border-neutral-200">
                        {tx.category || "-"}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      <span className="font-semibold text-neutral-900">
                        {tx.item_name || tx.purpose || "-"}
                      </span>
                    </td>
                    <td className="text-right px-2 py-2">
                      <span className="font-bold text-neutral-900">
                        {formatRp(totalJualBeli)}
                      </span>
                    </td>
                    <td className="text-right px-2 py-2">
                      <span className="font-semibold text-neutral-500">
                        {formatRp(dp)}
                      </span>
                    </td>
                    <td className="text-center px-2 py-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border bg-neutral-100 text-neutral-600 border-neutral-200">
                        {tx.cooperation_months} Bln
                      </span>
                    </td>
                    <td className="text-center px-2 py-2">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${sisaTenor === 0 ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-neutral-100 text-neutral-600 border-neutral-200"}`}
                      >
                        {sisaTenor} Bln
                      </span>
                    </td>
                    <td className="text-right px-2 py-2">
                      <span className="font-semibold text-neutral-900">
                        {formatRp(installment)}
                      </span>
                    </td>
                    <td className="text-right px-2 py-2">
                      <span className="font-bold text-neutral-900">
                        {formatRp(piutang)}
                      </span>
                    </td>
                    <td className="text-right px-2 py-2">
                      <span className={`font-semibold ${discount > 0 ? "text-emerald-600" : "text-neutral-500"}`}>
                        {formatRp(discount)}
                      </span>
                    </td>
                    <td className="text-right px-2 py-2">
                      <span className={`font-bold ${sisaCicilan === 0 ? "text-emerald-600" : "text-[#ef4444]"}`}>
                        {formatRp(sisaCicilan)}
                      </span>
                    </td>
                    <td className="px-4 text-center py-2">
                      <span
                        className={`inline-flex items-center px-3 py-2 rounded-full text-xs font-medium border bg-opacity-10 border-opacity-25 border ${
                          statusVariant === "success"
                            ? "border-emerald-200 text-emerald-600 bg-emerald-50"
                            : statusVariant === "warning"
                            ? "border-[#f59e0b]/25 text-[#f59e0b] bg-[#f59e0b]/10"
                            : "border-neutral-200 text-neutral-600 bg-neutral-100"
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          entityLabel="data"
          ariaLabel="Pagination jual beli"
        />
      )}
    </div>
  );
};

export default JualBeliTable;
