import React from 'react';
import { useState, useEffect } from "react";
import { Button, Card, Table, Spinner, Badge } from "react-bootstrap";
import { Plus, Trash } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const MessagesTab = ({ onRefresh }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState("");
  const [, setShowNewMessageModal] = useState(false);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tabungan/messages");
      if (res.data?.success) {
        setMessages(res.data.data || []);
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Gagal memuat pesan tabungan",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleAddMessage = () => {
    setNewMessage("");
    setShowNewMessageModal(true);
  };

  const handleDeleteMessage = (id) => {
    Swal.fire({
      title: "Hapus Pesan",
      text: "Yakin ingin menghapus pesan ini?",
      icon: "warning",
      confirmButtonText: "Ya",
      cancelButtonText: "Tidak",
    }).then((result) => {
      if (result.isConfirmed) {
        api.delete(`/tabungan/messages/${id}`).then(() => {
          setMessages((prev) => prev.filter((msg) => msg.id !== id));
          Swal.fire("Berhasil", "Pesan telah dihapus", "success");
          if (onRefresh) onRefresh();
        });
      }
    });
  };

  const handleNewMessageSave = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: Date.now(),
        content: newMessage,
        created_at: new Date().toISOString(),
        read: false,
      };
      setMessages((prev) => [newMsg, ...prev]);
      setNewMessage("");
      setShowNewMessageModal(false);
      if (onRefresh) onRefresh();
    }
  };

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "40vh" }}
      >
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <Card.Title className="fw-bold mb-4">Pesan Tabungan</Card.Title>
        <Card.Text className="text-muted">
          Kelola pesan untuk anggota tabungan
        </Card.Text>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <Badge bg="primary" className="me-2">
            {messages.length}
          </Badge>
          <Button
            variant="primary"
            onClick={handleAddMessage}
            className="btn-sm d-flex align-items-center gap-1"
          >
            <Plus size={14} weight="bold" aria-hidden="true" />
            <span>Pesan Baru</span>
          </Button>
        </div>

        <Table responsive className="align-middle">
          <thead className="table-light">
            <tr>
              <th className="text-center">Pesan</th>
              <th className="text-center">Waktu</th>
              <th className="text-center">Status</th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {messages.length > 0 ? (
              messages.map((msg) => (
                <tr key={msg.id} className="align-middle">
                  <td className="fw-medium text-dark">{msg.content}</td>
                  <td className="text-center text-muted">
                    {new Date(msg.created_at).toLocaleString()}
                  </td>
                  <td className="text-center">
                    <Badge
                      className={`fw-bold ${msg.read ? "text-secondary" : "text-success"}`}
                    >
                      {msg.read ? "Sudah" : "Baru"}
                    </Badge>
                  </td>
                  <td className="text-center">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDeleteMessage(msg.id)}
                      aria-label={`Hapus pesan ${msg.content}`}
                    >
                      <Trash size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="text-center py-4 text-muted">
                  Belum ada pesan tabungan.
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        {messages.length > 0 && (
          <div className="mt-3">
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title className="fw-bold mb-3">Tambah Pesan</Card.Title>
                <Card.Text className="text-muted">
                  Isi pesan untuk dikirim ke anggota tabungan. Pesan ini akan
                  terlihat di dashboard anggota.
                </Card.Text>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Isi pesan..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    maxLength="200"
                  />
                  <Button
                    variant="primary"
                    onClick={handleNewMessageSave}
                    className="btn-sm"
                  >
                    Simpan
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default MessagesTab;
