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

const MessagesTab = ({ onRefresh }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState("");
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);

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
      <div className="flex justify-center items-center min-h-[40vh]">
        <SpinnerIcon className="text-primary" />
      </div>
    );
  }

  return (
    <div className="shadow-sm border border-neutral-200 rounded-xl overflow-hidden border-separate">
      <div className="p-4 px-4 pb-4">
        <div className="grid gap-4">
          <div>
            <h3 className="font-bold text-neutral-900 mb-2">Pesan Tabungan</h3>
            <p className="text-neutral-500 text-sm">
              Kelola pesan untuk anggota tabungan
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">
              {messages.length}
            </span>
            <button
              type="button"
              onClick={handleAddMessage}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 text-white font-medium text-sm shadow-sm transition-colors hover:bg-emerald-600"
            >
              <Plus size={14} weight="bold" aria-hidden="true" />
              <span>Pesan Baru</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Daftar pesan tabungan</caption>
              <thead className="bg-surface-50">
                <tr>
                  <th className="px-4 py-3 text-left text-neutral-500 text-xs font-medium">Pesan</th>
                  <th className="px-4 py-3 text-center text-neutral-500 text-xs font-medium">Waktu</th>
                  <th className="px-4 py-3 text-center text-neutral-500 text-xs font-medium">Status</th>
                  <th className="px-4 py-3 text-center text-neutral-500 text-xs font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <tr key={msg.id}>
                      <td className="px-4 py-3 font-medium text-neutral-900">{msg.content}</td>
                      <td className="px-4 py-3 text-center text-neutral-500 text-sm">
                        {new Date(msg.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                          msg.read
                            ? "bg-neutral-100 text-neutral-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}>
                          {msg.read ? "Sudah" : "Baru"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="inline-flex items-center justify-center p-1.5 rounded-full border border-neutral-200 text-neutral-500 hover:bg-danger hover:text-danger transition-colors"
                          aria-label={`Hapus pesan ${msg.content}`}
                        >
                          <Trash size={14} weight="bold" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-4 py-8 text-center text-neutral-500">
                      Belum ada pesan tabungan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {messages.length > 0 && (
            <div className="mt-4">
              <div className="shadow-sm border border-neutral-200 rounded-xl overflow-hidden border-separate">
                <div className="p-4 px-4 pb-4">
                  <h3 className="font-bold text-neutral-900 mb-2">Tambah Pesan</h3>
                  <p className="text-neutral-500 text-sm mb-3">
                    Isi pesan untuk dikirim ke anggota tabungan. Pesan ini akan
                    terlihat di dashboard anggota.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-colors"
                      placeholder="Isi pesan..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      maxLength="200"
                    />
                    <button
                      type="button"
                      onClick={handleNewMessageSave}
                      className="px-3 py-2 rounded-xl bg-emerald-500 text-white font-medium text-sm transition-colors hover:bg-emerald-600"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesTab;