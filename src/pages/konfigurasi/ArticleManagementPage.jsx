import { useState, useEffect } from "react";
import { FaSave, FaSyncAlt, FaPlus, FaTrash, FaEdit, FaSearch } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";
import TailwindModal from "../../components/ui/TailwindModal";

const ArticleManagementPage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    text: "",
    img: "",
  });

  const fetchArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await landingService.getArticles();
      if (res.data?.success) {
        setArticles(res.data.data || []);
      } else {
        setError(res.data?.message || "Gagal mengambil artikel");
      }
    } catch (err) {
      setError("Gagal mengambil data. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleOpenModal = (article = null) => {
    if (article) {
      setEditingArticle(article);
      setFormData({ title: article.title || "", text: article.text || "", img: article.img || "" });
    } else {
      setEditingArticle(null);
      setFormData({ title: "", text: "", img: "" });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingArticle(null);
    setFormData({ title: "", text: "", img: "" });
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      Swal.fire("Validasi", "Judul wajib diisi", "warning");
      return;
    }
    setSaving(true);
    try {
      let res;
      if (editingArticle) {
        res = await landingService.updateArticle(editingArticle.id, formData);
      } else {
        res = await landingService.createArticle(formData);
      }
      if (res.data?.success) {
        Swal.fire("Tersimpan", "Artikel berhasil " + (editingArticle ? "diperbarui" : "ditambahkan"), "success");
        handleCloseModal();
        fetchArticles();
      } else {
        throw new Error(res.data?.message || "Gagal menyimpan");
      }
    } catch (err) {
      Swal.fire("Gagal", err.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (article) => {
    Swal.fire({
      title: "Hapus artikel?",
      text: `${article.title} akan dihapus permanen.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
    }).then((r) => {
      if (r.isConfirmed) doDelete(article.id);
    });
  };

  const doDelete = async (id) => {
    setSaving(true);
    try {
      const res = await landingService.deleteArticle(id);
      if (res.data?.success) {
        Swal.fire("Terhapus", "Artikel berhasil dihapus", "success");
        fetchArticles();
      } else {
        throw new Error(res.data?.message || "Gagal menghapus");
      }
    } catch (err) {
      Swal.fire("Gagal", err.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const filteredArticles = articles.filter(
    (a) => a.title.toLowerCase().includes(searchTerm.toLowerCase()) || a.text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center py-5">
        <svg
          className="animate-spin h-6 w-6 text-gray-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="container max-w-full py-8">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h2 className="mb-0 text-2xl font-bold">Manajemen Artikel</h2>
        <div className="flex gap-2 flex-wrap items-center">
          <div className="relative w-64">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-2" d="M21 21l-6-6l-6 6"/></svg>
            </span>
            <input
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              placeholder="Cari judul/isi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            className="px-4 py-2 border border-primary rounded-md shadow-sm text-primary hover:bg-primary hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={fetchArticles} disabled={loading}
          >
            <svg className="mr-1 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-2" d="M13 16l-4-4l-4 4l3-3l3 3"/></svg>
            Refresh
          </button>
          <button
            className="px-4 py-2 bg-primary text-white rounded-md shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleOpenModal()}
          >
            <svg className="mr-1 h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            Tambah Artikel
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-100 p-3 mb-6 flex items-start gap-2">
          <svg className="flex-shrink-0 w-5 h-5 text-red-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 6l1.07-1.07a1.998 1.998 0 012.83 0L8.9 4.1a1.998 1.998 0 012.83 0l1.07 1.07L10 8.4l-2.83 2.83a1.998 1.998 0 010 2.83l-1.07.93a1.998 1.998 0 01-2.83 0l-1.07-1.07a1.998 1.998 0 010-2.83l2.16-2.16L2.93 6zM8 10a2 2 0 11-4 0 2 2 0 014 0zm7.06-4.94a1.996 1.996 0 012.83 0l1.07 1.07a2 2 0 11-2.83 2.83l-1.07-1.07a1.996 1.996 0 010-2.83l1.07-1.07zM2 4.99a2 2 0 012.02 0L10 15.01l6.98-7.02a2 2 0 010 2.83L14.02 22 2 4.99z"/></svg>
          <span className="text-sm text-red-700">Terjadi kesalahan</span>
        </div>
      )}

      <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm caption-bottom">
            <caption className="sr-only text-sm text-gray-500 mb-4">Tabel manajemen artikel — ID, judul, preview isi, gambar, dan aksi</caption>
            <thead className="bg-gray-100 uppercase border-b border-gray-200">
              <tr>
                <th className="w-16 px-4 py-3 font-medium text-gray-500">ID</th>
                <th className="px-4 py-3 font-medium text-gray-500">Judul</th>
                <th className="px-4 py-3 font-medium text-gray-500">Isi (Preview)</th>
                <th className="px-4 py-3 font-medium text-gray-500">Gambar</th>
                <th className="px-4 py-3 font-medium text-gray-500">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {filteredArticles.map((article) => (
                <tr key={article.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium">{article.id}</td>
                  <td className="px-4 py-3">
                    <div className="truncate" style={{ maxWidth: "280px" }}>{article.title}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="truncate text-sm text-gray-400" style={{ maxWidth: "360px" }}>
                      {article.text?.substring(0, 80)}...
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {article.img ? (
                      <img
                        src={article.img}
                        alt={article.title}
                        className="w-20 h-14 object-cover rounded-md"
                      />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        className="px-2 py-1 text-xs text-primary rounded hover:bg-primary/10 transition-colors"
                        onClick={() => handleOpenModal(article)}
                      >
                        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
                      </button>
                      <button
                        className="px-2 py-1 text-xs text-danger rounded hover:bg-red-100 transition-colors"
                        onClick={() => handleDelete(article)}
                      >
                        <svg className="h-3 w-3 fill-current text-danger" viewBox="0 0 20 20"><path d="M18 6L6 18M6 6l12 12"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredArticles.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-4 text-center text-gray-500">
                    {searchTerm ? "Tidak ada artikel cocok" : "Belum ada artikel. Tambahkan artikel baru."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      <TailwindModal show={showModal} onHide={handleCloseModal} size="lg" className="shadow-2xl border-none">
        <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-2xl flex flex-col pointer-events-auto w-full max-w-lg">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
            <h3 className="text-lg font-bold">{editingArticle ? "Edit Artikel" : "Tambah Artikel Baru"}</h3>
          </div>
          <div className="px-6 py-4 flex-1 overflow-y-auto">
            <form>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul <span className="text-red-500">*</span>
                </label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={formData.title}
                  onChange={(e) => setFormData((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Judul artikel"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Isi Artikel <span className="text-red-500">*</span>
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  rows={6}
                  value={formData.text}
                  onChange={(e) => setFormData((f) => ({ ...f, text: e.target.value }))}
                  placeholder="Konten artikel..."
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL Gambar (opsional)
                </label>
                <input
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={formData.img}
                  onChange={(e) => setFormData((f) => ({ ...f, img: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                />
                <p className="text-xs text-gray-500 mt-1">Biarkan kosong jika tidak ada gambar</p>
              </div>
            </form>
          </div>
          <div className="px-6 py-3 border-t border-neutral-200 dark:border-neutral-700 flex justify-end gap-2">
            <button
              type="button"
              className="px-3 py-1 border border-gray-300 rounded-md shadow-sm text-gray-700 hover:bg-gray-100 transition-colors"
              onClick={handleCloseModal}
            >
              Batal
            </button>
            <button
              type="button"
              className="px-3 py-1 bg-primary text-white rounded-md shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSubmit} disabled={saving}
            >
              <svg className="mr-1 h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
              {saving ? "Menyimpan..." : editingArticle ? "Update" : "Simpan"}
            </button>
          </div>
        </div>
      </TailwindModal>
    </div>
  );
};

export default ArticleManagementPage;