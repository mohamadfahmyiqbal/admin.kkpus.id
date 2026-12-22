import React from 'react';
import { useState, useEffect } from "react";
import { Card, Table, Button, Spinner, Badge } from "react-bootstrap";
import { Plus, Trash } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";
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
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "40vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title className="fw-bold mb-4">Transaksi Tabungan</Card.Title>
        <Card.Text className="text-muted">Kelola transaksi tabungan</Card.Text>
        
        <div className="d-flex justify-content-between align-items-center mb-3">
          <Badge bg="primary" className="me-2">
            {transactions.length}
          </Badge>
          <Button
            variant="primary"
            onClick={handleAddTransaction}
            className="btn-sm d-flex align-items-center gap-1"
          >
            <Plus size={14} weight="bold" aria-hidden="true" />
            <span>Transaksi Baru</span>
          </Button>
        </div>

        <NewTransactionForm
          onSave={handleNewTransactionSave}
          isOpen={showNewTransactionModal}
          onClose={() => setShowNewTransactionModal(false)}
          transaction={newTransaction}
        />

        <Table responsive className="align-middle">
          <thead className="table-light">
            <tr>
              <th className="text-center">No</th>
              <th className="text-center">Transaksi</th>
              <th className="text-center">Waktu</th>
              <th className="text-center">Status</th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length > 0 ? (
              transactions.map((tx, idx) => (
                <tr key={tx.id} className="align-middle">
                  <td className="text-center">{idx + 1}</td>
                  <td className="fw-medium text-dark">{tx.content}</td>
                  <td className="text-center text-muted">
                    {new Date(tx.created_at).toLocaleString()}
                  </td>
                  <td className="text-center">
                    <Badge
                      className={`fw-bold ${tx.status === "completed" ? "text-success" : "text-warning"}`}
                    >
                      {tx.status}
                    </Badge>
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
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
                      aria-label={`Hapus transaksi ${tx.content}`}
                    >
                      <Trash size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-4 text-muted">
                  Belum ada transaksi tabungan.
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};

export default TransactionsTab;