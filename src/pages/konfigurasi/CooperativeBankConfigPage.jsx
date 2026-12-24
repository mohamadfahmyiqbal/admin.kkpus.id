import { useState, useEffect, useCallback } from "react";
import {
  Button,
  Alert,
  Card,
  Spinner,
  Form,
  Row,
  Table,
  Badge,
  Modal,
  Col,
} from "react-bootstrap";
import { FaPlus, FaSave, FaEdit, FaTrash, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import Swal from "sweetalert2";
import billingService from "../../utils/api/UBilling";

const CooperativeBankConfigPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    bank_code: "",
    bank_name: "",
    account_number: "",
    account_holder: "",
    branch: "",
    instructions: "",
    is_active: true,
  });

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await billingService.getCooperativeBanks();
      if (res.data?.status) {
        setAccounts(res.data.data || []);
      } else {
        setError(res.data?.message || "Gagal mengambil data rekening koperasi.");
      }
    } catch (err) {
      setError("Gagal mengambil data rekening koperasi. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const resetForm = () => {
    setForm({
      bank_code: "",
      bank_name: "",
      account_number: "",
      account_holder: "",
      branch: "",
      instructions: "",
      is_active: true,
    });
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!form.bank_code.trim()) errors.bank_code = "Kode bank wajib diisi";
    if (!form.bank_name.trim()) errors.bank_name = "Nama bank wajib diisi";
    if (!form.account_number.trim()) errors.account_number = "Nomor rekening wajib diisi";
    if (!form.account_holder.trim()) errors.account_holder = "Nama pemilik rekening wajib diisi";
    return errors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      Swal.fire({ icon: "warning", title: "Validasi Gagal", text: "Lengkapi semua field wajib." });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await billingService.updateCooperativeBank(editingId, {
          bank_code: form.bank_code.toUpperCase(),
          bank_name: form.bank_name,
          account_number: form.account_number,
          account_holder: form.account_holder,
          branch: form.branch || null,
          instructions: form.instructions || null,
          is_active: form.is_active,
        });
        Swal.fire({ icon: "success", title: "Berhasil", text: "Rekening bank berhasil diperbarui." });
      } else {
        await billingService.createCooperativeBank({
          bank_code: form.bank_code.toUpperCase(),
          bank_name: form.bank_name,
          account_number: form.account_number,
          account_holder: form.account_holder,
          branch: form.branch || null,
          instructions: form.instructions || null,
          is_active: form.is_active,
        });
        Swal.fire({ icon: "success", title: "Berhasil", text: "Rekening bank berhasil ditambahkan." });
      }
      setShowModal(false);
      resetForm();
      await fetchAccounts();
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menyimpan rekening bank.";
      Swal.fire({ icon: "error", title: "Gagal", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (account) => {
    setEditingId(account.id);
    setForm({
      bank_code: account.bank_code || "",
      bank_name: account.bank_name || "",
      account_number: account.account_number || "",
      account_holder: account.account_holder || "",
      branch: account.branch || "",
      instructions: account.instructions || "",
      is_active: account.is_active !== false,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Nonaktifkan Rekening?",
      text: "Rekening akan dinonaktifkan dan tidak akan tersedia untuk pembayaran anggota. Data transaksi lama tetap aman.",
      showCancelButton: true,
      confirmButtonText: "Ya, Nonaktifkan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc3545",
    });

    if (!result.isConfirmed) return;

    try {
      await billingService.deleteCooperativeBank(id);
      Swal.fire({ icon: "success", title: "Berhasil", text: "Rekening bank telah dinonaktifkan." });
      await fetchAccounts();
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menonaktifkan rekening bank.";
      Swal.fire({ icon: "error", title: "Gagal", text: msg });
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted fw-semibold">Memuat data rekening koperasi...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="rounded-4 p-4 shadow-sm border-0 bg-danger bg-opacity-10 text-danger-emphasis">
        <div className="d-flex align-items-center gap-3">
          <FaExclamationCircle size={30} />
          <div>
            <h5 className="fw-bold mb-1">Gagal Memuat Data</h5>
            <p className="mb-0">{error}</p>
          </div>
        </div>
      </Alert>
    );
  }

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0 text-primary">
            <FaCheckCircle className="me-2 text-success" /> Kelola Rekening Koperasi
          </h4>
          <p className="text-muted mb-0 small">
            Daftar rekening bank resmi koperasi yang ditampilkan kepada anggota saat pembayaran tagihan.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => { resetForm(); setShowModal(true); }}
          className="px-4 rounded-pill d-flex align-items-center gap-2 shadow-sm"
        >
          <FaPlus /> Tambah Rekening
        </Button>
      </div>

      {accounts.length === 0 && (
        <div className="text-center p-5">
          <p className="text-muted mb-0">Belum ada rekening bank koperasi terdaftar.</p>
          <Button variant="outline-primary" onClick={() => { resetForm(); setShowModal(true); }}>
            <FaPlus /> Tambah Rekening Pertama
          </Button>
        </div>
      )}

      {accounts.length > 0 && (
        <Card className="border-0 shadow-sm rounded-4">
          <Card.Body className="p-0">
            <Table hover responsive className="align-middle mb-0">
              <thead className="bg-light text-muted">
                <tr>
                  <th className="py-3 px-4 fw-semibold border-bottom-0">Kode Bank</th>
                  <th className="py-3 fw-semibold border-bottom-0">Nama Bank</th>
                  <th className="py-3 fw-semibold border-bottom-0 text-center">Nomor Rekening</th>
                  <th className="py-3 fw-semibold border-bottom-0">Pemilik Rekening</th>
                  <th className="py-3 fw-semibold border-bottom-0 text-center">Cabang</th>
                  <th className="py-3 fw-semibold border-bottom-0 text-center">Status</th>
                  <th className="py-3 fw-semibold border-bottom-0 text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="px-4">
                      <span className="badge bg-primary text-uppercase px-2 py-1">
                        {acc.bank_code || "-"}
                      </span>
                    </td>
                    <td className="px-4 fw-semibold text-dark">{acc.bank_name || "-"}</td>
                    <td className="px-4 text-center fw-bold text-primary font-monospace">
                      {acc.account_number || "-"}
                    </td>
                    <td className="px-4">{acc.account_holder || "-"}</td>
                    <td className="px-4 text-center">
                      <span className="text-muted small">{acc.branch || "-"}</span>
                    </td>
                    <td className="px-4 text-center">
                      <Badge
                        bg={acc.is_active ? "success" : "secondary"}
                        className="px-3 py-2 rounded-pill fs-6"
                      >
                        {acc.is_active ? "Aktif" : "Tidak Aktif"}
                      </Badge>
                    </td>
                    <td className="px-4 text-end">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleEdit(acc)}
                        className="rounded-circle p-2"
                      >
                        <FaEdit size={14} />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(acc.id)}
                        className="rounded-circle p-2 ms-1"
                      >
                        <FaTrash size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Modal Tambah / Edit Rekening */}
      <Modal show={showModal} onHide={() => { setShowModal(false); resetForm(); }} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold text-primary">
            {editingId ? "Edit Rekening Bank" : "Tambah Rekening Bank"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSave}>
            <Row>
              <Form.Group as={Col} md={6} controlId="bank_code">
                <Form.Label>Kode Bank</Form.Label>
                <Form.Control
                  type="text"
                  name="bank_code"
                  value={form.bank_code}
                  onChange={handleChange}
                  placeholder="Contoh: BCA"
                  required
                />
              </Form.Group>
              <Form.Group as={Col} md={6} controlId="bank_name">
                <Form.Label>Nama Bank</Form.Label>
                <Form.Control
                  type="text"
                  name="bank_name"
                  value={form.bank_name}
                  onChange={handleChange}
                  placeholder="Contoh: Bank Central Asia (BCA)"
                  required
                />
              </Form.Group>
            </Row>

            <Form.Group className="mt-3" controlId="account_number">
              <Form.Label>Nomor Rekening</Form.Label>
              <Form.Control
                type="text"
                name="account_number"
                value={form.account_number}
                onChange={handleChange}
                placeholder="Contoh: 8830192831"
                required
              />
            </Form.Group>

            <Form.Group className="mt-3" controlId="account_holder">
              <Form.Label>Nama Pemilik Rekening</Form.Label>
              <Form.Control
                type="text"
                name="account_holder"
                value={form.account_holder}
                onChange={handleChange}
                placeholder="Contoh: KOPERASI KKPUS MANDIRI"
                required
              />
            </Form.Group>

            <Form.Group className="mt-3" controlId="branch">
              <Form.Label>Cabang (Opsional)</Form.Label>
              <Form.Control
                type="text"
                name="branch"
                value={form.branch}
                onChange={handleChange}
                placeholder="Contoh: Cabang Utama Jakarta"
              />
            </Form.Group>

            <Form.Group className="mt-3" controlId="instructions">
              <Form.Label>Instruksi Transfer (Opsional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="instructions"
                value={form.instructions}
                onChange={handleChange}
                placeholder="Contoh: Transfer ke rekening ini dengan keterangan Nama Lengkap"
              />
            </Form.Group>

            <Form.Group className="mt-3" controlId="is_active">
              <Form.Check
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                label="Aktifkan rekening ini untuk pembayaran anggota"
                isDisabled={accounts.length === 1 && accounts[0].id === editingId && form.is_active === false}
              />
              {accounts.length === 1 && editingId && (
                <Form.Text className="text-muted small">
                  Minimal satu rekening harus tetap aktif.
                </Form.Text>
              )}
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" type="button" onClick={() => { setShowModal(false); resetForm(); }}>
            Batal
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            disabled={saving}
            className="px-4 rounded-pill d-flex align-items-center gap-2 shadow-sm"
          >
            {saving ? (
              <Spinner animation="border" size="sm" />
            ) : (
              <FaSave />
            )}
            <span>{editingId ? "Simpan Perubahan" : "Simpan Rekening"}</span>
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default CooperativeBankConfigPage;
