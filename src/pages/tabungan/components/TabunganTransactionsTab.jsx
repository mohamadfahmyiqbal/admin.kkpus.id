import { useState, useEffect, useCallback } from "react";
import { MagnifyingGlass, ArrowClockwise } from "phosphor-react";
import tabunganService from "../../../utils/api/UTabungan";
import TransactionTable from "../../../components/ui/TransactionTable";
import WithdrawalApprovalModal from "../../../components/modals/WithdrawalApprovalModal";
import TransactionDetailModal from "../../../components/modals/TransactionDetailModal";

const TabunganTransactionsTab = () => {
  const userData = (() => {
    try {
      return JSON.parse(localStorage.getItem("userData") || "{}");
    } catch {
      return {};
    }
  })();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [searchFilters, setSearchFilters] = useState({ member: "" });

  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTx, setSelectedTx] = useState(null);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await tabunganService.getAdminTabunganTransactions({
        page,
        search: searchFilters.member,
      });
      if (res.data?.status) {
        setTransactions(res.data.data.transactions || []);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      /* console.error: "Gagal mengambil transaksi tabungan:", err */
    } finally {
      setLoading(false);
    }
  }, [page, searchFilters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleSearchChange = (field, val) => {
    setSearchFilters((prev) => ({ ...prev, [field]: val }));
    setPage(1);
  };

  const handleApprove = (tx) => {
    setSelectedTx(tx);
    setShowApprovalModal(true);
  };

  const handleView = (tx) => {
    setSelectedTx(tx);
    setShowDetailModal(true);
  };

  const formatRupiah = (val) =>
    val === "-"
      ? "-"
      : new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          minimumFractionDigits: 0,
        }).format(val || 0);

  const isTreasurer = (userData?.role || "")
    .toLowerCase()
    .includes("bendahara");

  return (
    <div className="shadow-sm border border-neutral-200 rounded-xl overflow-hidden border-separate mt-3">
      <div className="table-filter-bar px-3 md:px-4 py-3">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 sm:gap-3">
          <div className="search-input-group flex items-center bg-surface-50 px-3 py-2 rounded-xl flex-grow-1" style={{ maxWidth: "360px" }}>
            <MagnifyingGlass className="search-icon text-neutral-500 mr-2" size={18} aria-hidden="true" />
            <input
              aria-label="Filter Cari anggota"
              type="text"
              placeholder="Cari anggota..."
              className="rounded-xl border-none bg-transparent p-0 px-0 focus:ring-0 outline-none flex-1"
              value={searchFilters.member}
              onChange={(e) => handleSearchChange("member", e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={fetchTransactions}
              className="rounded-xl border border-neutral-200 bg-surface-50 text-neutral-500 font-medium text-xs px-3 py-2 inline-flex items-center gap-1 sm:gap-2 transition-colors hover:bg-neutral-100"
            >
              <ArrowClockwise size={16} aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-0 md:px-4 pt-3">
        <h5 className="mb-3 text-neutral-900 font-bold text-xs text-base">
          Persetujuan & Riwayat Pencairan
        </h5>
        <TransactionTable
          transactions={transactions}
          loading={loading}
          formatRupiah={formatRupiah}
          pagination={pagination}
          onPageChange={setPage}
          onSearchChange={handleSearchChange}
          searchFilters={searchFilters}
          onApprove={handleApprove}
          onView={handleView}
        />
      </div>

      <WithdrawalApprovalModal
        show={showApprovalModal}
        onHide={() => setShowApprovalModal(false)}
        transaction={selectedTx}
        formatRupiah={formatRupiah}
        onSuccess={fetchTransactions}
        isTreasurer={isTreasurer}
        approvalApi={tabunganService.approveWithdrawal}
      />

      <TransactionDetailModal
        show={showDetailModal}
        onHide={() => setShowDetailModal(false)}
        transaction={selectedTx}
        formatRupiah={formatRupiah}
      />
    </div>
  );
};

export default TabunganTransactionsTab;