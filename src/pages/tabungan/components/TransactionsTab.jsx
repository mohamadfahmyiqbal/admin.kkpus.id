import { useState, useEffect } from "react";
import { Plus, Trash } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const SpinnerIcon = ({ size = "w-5 h-5", className = "" }) => (
  <svg
    className={`${size} text-current animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);
import NewTransactionForm from "./NewTransactionForm";

const TransactionsTab = ({ onRefresh }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewTransactionModal, setShowNewTransactionModal] = useState(false);
  const [newTransaction, setNewTransaction] = useState("");

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tabungan/transactions");
      if (res.data?.success) {
        setTransactions(res.data.data || []);
      }
    } catch (err) {
      Swal.error("Gagal memuat transaksi", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleAddTransaction = () => {
    setNewTransaction("");
    setShowNewTransactionModal(true);
  };

  const handleNewTransactionSave = () => {
    if (newTransaction.trim()) {
      const newTx = {
        id: Date.now(),
        content: newTransaction,
        created_at: new Date().toISOString(),
        status: "pending",
      };
      setTransactions((prev) => [newTx, ...prev]);
      setNewTransaction("");
      setShowNewTransactionModal(false);
      if (onRefresh) onRefresh();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <SpinnerIcon className="text-primary" />
      </div>
    );
  }

  return (
    <div className="shadow-sm border border-neutral-200 rounded-xl overflow-border border-separate">
      <div className="p-4 px-4 pb-4">
        <div className="grid gap-3">
          <div>
            <h3 className="font-bold text-neutral-900 mb-2">Transaksi Tabungan</h3>
            <p className="text-neutral-500 text-sm">
              Kelola transaksi tabungan
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
              {transactions.length}
            </span>
            <button
              type="button"
              onClick={handleAddTransaction}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 text-white font-medium text-sm shadow-sm transition-colors hover:bg-emerald-600"
            >
              <Plus size={14} weight="bold" aria-hidden="true" />
              <span>Transaksi Baru</span>
            </button>
          </div>

          <NewTransactionForm
            onSave={handleNewTransactionSave}
            isOpen={showNewTransactionModal}
            onClose={() => setShowNewTransactionModal(false)}
            transaction={newTransaction}
          />

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Daftar transaksi tabungan</caption>
              <thead className="bg-surface-50">
                <tr>
                  <th className="px-4 py-3 text-left text-neutral-500 text-xs font-medium">No</th>
                  <th className="px-4 py-3 text-left text-neutral-500 text-xs font-medium">Transaksi</th>
                  <th className="px-4 py-3 text-center text-neutral-500 text-xs font-medium">Waktu</th>
                  <th className="px-4 py-3 text-center text-neutral-500 text-xs font-medium">Status</th>
                  <th className="px-4 py-3 text-center text-neutral-500 text-xs font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {transactions.length > 0 ? (
                  transactions.map((tx, idx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 text-neutral-500 text-sm">{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-neutral-900">{tx.content}</td>
                      <td className="px-4 py-3 text-center text-neutral-500 text-sm">
                        {new Date(tx.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                          tx.status === "completed" ? "bg-neutral-100 text-neutral-600" : "bg-warning hover:bg-yellow-400 text-neutral-800"}
                        `}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            Swal.fire({
                              title: "Hapus Transaksi",
                              text: "Yakin ingin menghapus transaksi ini?",
                              icon: "warning",
                              confirmButtonText: "Ya",
                              cancelButtonText: "Tidak",
                            }).then((result) => {
                              if (result.isConfirmed) {
                                api.delete(`/tabungan/transactions/${tx.id}`).then(() => {
                                  setTransactions((prev) => prev.filter((t) => t.id !== tx.id));
                                  if (onRefresh) onRefresh();
                                });
                              }
                            });
                          }}
                          className="inline-flex items-center justify-center p-1.5 rounded-full border border-neutral-200 text-neutral-500 hover:bg-danger hover:text-white transition-colors"
                          aria-label={`Hapus transaksi ${tx.content}`}
                        >
                          <Trash size={14} weight="bold" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-neutral-500">
                      Belum ada transaksi tabungan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionsTab;