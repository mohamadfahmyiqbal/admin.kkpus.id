import React from 'react';
import { useState, useEffect } from "react";
import { Button, Alert, Card, Spinner, Form, Table, Modal } from "react-bootstrap";
import { FaSave, FaSyncAlt, FaPlus, FaTrash, FaEdit, FaSearch } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";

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
      <div className="d-flex justify-content-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Memuat...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h2 className="mb-0">Manajemen Artikel</h2>
        <div className="d-flex gap-2 flex-wrap">
          <div className="input-group" style={{ width: "300px" }}>
            <span className="input-group-text"><FaSearch /></span>
            <Form.Control
              placeholder="Cari judul/isi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline-secondary" onClick={fetchArticles} disabled={loading}>
            <FaSyncAlt className="me-1" /> Refresh
          </Button>
          <Button variant="primary" onClick={() => handleOpenModal()}>
            <FaPlus className="me-1" /> Tambah Artikel
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="danger" className="mb-3" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <Card>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table className="table table-hover align-middle mb-0">
              <caption className="visually-hidden">Tabel manajemen artikel — ID, judul, preview isi, gambar, dan aksi</caption>
              <thead className="table-light">
                <tr>
                  <th style={{ width: "50px" }}>ID</th>
                  <th>Judul</th>
                  <th>Isi (Preview)</th>
                  <th>Gambar</th>
                  <th style={{ width: "120px" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredArticles.map((article) => (
                  <tr key={article.id}>
                    <td>{article.id}</td>
                    <td className="fw-medium" style={{ maxWidth: "300px" }}>
                      <span className="text-truncate d-inline-block" style={{ maxWidth: "280px" }}>
                        {article.title}
                      </span>
                    </td>
                    <td style={{ maxWidth: "400px" }}>
                      <span className="text-truncate d-inline-block text-muted" style={{ maxWidth: "380px" }}>
                        {article.text?.substring(0, 100)}...
                      </span>
                    </td>
                    <td>
                      {article.img ? (
                        <img
                          src={article.img}
                          alt={article.title}
                          style={{ maxWidth: "80px", maxHeight: "50px", objectFit: "cover", borderRadius: "4px" }}
                        />
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleOpenModal(article)}
                      >
                        <FaEdit />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => handleDelete(article)}
                      >
                        <FaTrash />
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredArticles.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted">
                      {searchTerm ? "Tidak ada artikel cocok" : "Belum ada artikel. Tambahkan artikel baru."}
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Modal Form */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingArticle ? "Edit Artikel" : "Tambah Artikel Baru"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3" controlId="article-title">
              <Form.Label htmlFor="article-title">Judul <span className="text-danger">*</span></Form.Label>
              <Form.Control
                value={formData.title}
                onChange={(e) => setFormData((f) => ({ ...f, title: e.target.value }))}
                placeholder="Judul artikel"
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="article-text">
              <Form.Label htmlFor="article-text">Isi Artikel <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={6}
                value={formData.text}
                onChange={(e) => setFormData((f) => ({ ...f, text: e.target.value }))}
                placeholder="Konten artikel..."
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="article-img">
              <Form.Label htmlFor="article-img">URL Gambar (opsional)</Form.Label>
              <Form.Control
                value={formData.img}
                onChange={(e) => setFormData((f) => ({ ...f, img: e.target.value }))}
                placeholder="https://example.com/image.jpg"
              />
              <Form.Text>Biarkan kosong jika tidak ada gambar</Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Batal
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={saving}>
            <FaSave className="me-1" /> {saving ? "Menyimpan..." : editingArticle ? "Update" : "Simpan"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ArticleManagementPage;