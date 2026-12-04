import { useState, useEffect } from "react";
import { Button, Alert, Card, Spinner, Form, Accordion, Table, Row, Col } from "react-bootstrap";
import { FaSave, FaSyncAlt, FaPlus, FaTrash, FaEdit } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";

const ServiceRow = ({ svc, index, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(svc);

  const handleSave = () => onUpdate(index, { ...svc, ...form });

  if (editing) {
    return (
      <tr>
        <td>{svc.id || index + 1}</td>
        <td>
          <Form.Control
            size="sm"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Judul"
          />
        </td>
        <td>
          <Form.Control
            size="sm"
            as="textarea"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Deskripsi"
          />
        </td>
        <td>
          <Form.Control
            size="sm"
            value={form.icon}
            onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            placeholder="bi-briefcase"
          />
        </td>
        <td>
          <Button variant="success" size="sm" onClick={handleSave}>
            <FaSave className="me-1" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>
            Batal
          </Button>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <td>{svc.id || index + 1}</td>
      <td>{svc.title || "-"}</td>
      <td>{svc.description || "-"}</td>
      <td>{svc.icon || "-"}</td>
      <td>
        <Button variant="outline-primary" size="sm" onClick={() => setEditing(true)}>
          <FaEdit />
        </Button>
        <Button variant="outline-danger" size="sm" ms={1} onClick={() => onDelete(svc.id)}>
          <FaTrash />
        </Button>
      </td>
    </tr>
  );
};

const LandingDataPage = () => {
  const [data, setData] = useState({
    stats: { active_members: 0, financed_businesses: 0, satisfaction_rate: 0, cities: 0 },
    about: { title: "", description: "", vision: "", mission: "" },
    contact: { phone: "", email: "", address: "" },
    servicesTitle: "",
    servicesSubtitle: "",
    services: [],
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await landingService.getContent();
      if (res.data) setData(res.data);
    } catch (err) {
      setError("Gagal mengambil data. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSave = async (section, payload) => {
    setSaving(true);
    try {
      await landingService.saveSection(section, payload);
      Swal.fire("Berhasil", `${section} tersimpan`, "success");
      fetchAll();
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateService = async (svc) => {
    setSaving(true);
    try {
      await landingService.createService(svc);
      Swal.fire("Berhasil", "Layanan ditambahkan", "success");
      fetchAll();
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id) => {
    const { isConfirmed } = await Swal.fire({
      title: "Hapus Layanan?",
      text: "Tindakan ini tidak bisa dibatalkan",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
    });
    if (!isConfirmed) return;
    setSaving(true);
    try {
      await landingService.deleteService(id);
      Swal.fire("Berhasil", "Layanan dihapus", "success");
      fetchAll();
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateService = (index, updated) => {
    setData((d) => {
      const services = [...d.services];
      services[index] = updated;
      return { ...d, services };
    });
  };

  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" role="status" /></div>;
  }

  return (
    <div className="container-fluid py-4">
      <Row className="mb-4 align-items-center">
        <Col>
          <h2 className="mb-0 fw-bold text-dark">Data Landing Page</h2>
        </Col>
        <Col className="text-end">
          <Button variant="outline-secondary" onClick={fetchAll} disabled={loading}>
            <FaSyncAlt className={loading ? "fa-spin" : ""} /> Refresh
          </Button>
        </Col>
      </Row>
      {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

      <Accordion>
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <FaEdit className="me-2" /> Statistik (Stats)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <div className="row g-3">
                <div className="col-md-6">
                  <Form.Group controlId="stats-active-members">
                    <Form.Label htmlFor="stats-active-members">Anggota Aktif</Form.Label>
                    <Form.Control
                      type="number"
                      value={data.stats.active_members}
                      onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, active_members: Number(e.target.value) || 0 } }))}
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="stats-financed-businesses">
                    <Form.Label htmlFor="stats-financed-businesses">Usaha Dibiayai</Form.Label>
                    <Form.Control
                      type="number"
                      value={data.stats.financed_businesses}
                      onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, financed_businesses: Number(e.target.value) || 0 } }))}
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="stats-satisfaction-rate">
                    <Form.Label htmlFor="stats-satisfaction-rate">Tingkat Kepuasan (%)</Form.Label>
                    <Form.Control
                      type="number"
                      min="0"
                      max="100"
                      value={data.stats.satisfaction_rate}
                      onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, satisfaction_rate: Number(e.target.value) || 0 } }))}
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="stats-cities">
                    <Form.Label htmlFor="stats-cities">Kota</Form.Label>
                    <Form.Control
                      type="number"
                      value={data.stats.cities}
                      onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, cities: Number(e.target.value) || 0 } }))}
                    />
                  </Form.Group>
                </div>
              </div>
              <Button variant="primary" onClick={() => handleSave("stats", data.stats)} disabled={saving}>
                <FaSave className="me-1" /> Simpan Statistik
              </Button>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="1">
          <Accordion.Header>
            <FaEdit className="me-2" /> Tentang Kami (About)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3" controlId="about-title">
                <Form.Label htmlFor="about-title">Judul</Form.Label>
                <Form.Control
                  value={data.about.title}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, title: e.target.value } }))}
                  placeholder="Membangun Ekonomi Umat"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="about-description">
                <Form.Label htmlFor="about-description">Deskripsi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={data.about.description}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, description: e.target.value } }))}
                  placeholder="Paguyuban Usaha Sukses hadir sebagai wadah koperasi modern..."
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="about-vision">
                <Form.Label htmlFor="about-vision">Visi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={data.about.vision}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, vision: e.target.value } }))}
                  placeholder="Menjadi koperasi syariah terpercaya..."
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="about-mission">
                <Form.Label htmlFor="about-mission">Misi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={data.about.mission}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, mission: e.target.value } }))}
                  placeholder="Memberikan layanan pembiayaan syariah yang adil..."
                />
              </Form.Group>
              <Button variant="primary" onClick={() => handleSave("about", data.about)} disabled={saving}>
                <FaSave className="me-1" /> Simpan About
              </Button>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="2">
          <Accordion.Header>
            <FaEdit className="me-2" /> Kontak (Contact)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <div className="row g-3">
                <div className="col-md-6">
                  <Form.Group controlId="contact-phone">
                    <Form.Label htmlFor="contact-phone">Telepon</Form.Label>
                    <Form.Control
                      value={data.contact.phone}
                      onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, phone: e.target.value } }))}
                      placeholder="0812-3456-7890"
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group controlId="contact-email">
                    <Form.Label htmlFor="contact-email">Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={data.contact.email}
                      onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, email: e.target.value } }))}
                      placeholder="info@pbs.co.id"
                    />
                  </Form.Group>
                </div>
                <div className="col-md-12">
                  <Form.Group controlId="contact-address">
                    <Form.Label htmlFor="contact-address">Alamat</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={data.contact.address}
                      onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, address: e.target.value } }))}
                      placeholder="Jl. Contoh No. 123, Kota"
                    />
                  </Form.Group>
                </div>
              </div>
              <Button variant="primary" onClick={() => handleSave("contact", data.contact)} disabled={saving}>
                <FaSave className="me-1" /> Simpan Kontak
              </Button>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="3">
          <Accordion.Header>
            <FaEdit className="me-2" /> Layanan (Services)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3" controlId="services-title">
                <Form.Label htmlFor="services-title">Judul Layanan</Form.Label>
                <Form.Control
                  value={data.servicesTitle || ""}
                  onChange={(e) => setData((d) => ({ ...d, servicesTitle: e.target.value }))}
                  placeholder="Layanan Kami"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="services-subtitle">
                <Form.Label htmlFor="services-subtitle">Subjudul Layanan</Form.Label>
                <Form.Control
                  value={data.servicesSubtitle || ""}
                  onChange={(e) => setData((d) => ({ ...d, servicesSubtitle: e.target.value }))}
                  placeholder="Solusi pembiayaan syariah terpercaya"
                />
              </Form.Group>
              <Button variant="outline-primary" size="sm" onClick={() => setData((d) => ({ ...d, services: [...d.services, { title: "", description: "", icon: "" }] }))}>
                <FaPlus className="me-1" /> Tambah Layanan
              </Button>
            </Form>
            <Table striped bordered hover size="sm" className="mt-3">
              <caption className="visually-hidden">Tabel data layanan landing page — nomor, judul, deskripsi, ikon, dan aksi</caption>
              <thead className="table-light">
                <tr>
                  <th style={{ width: "5%" }}>#</th>
                  <th style={{ width: "25%" }}>Judul</th>
                  <th style={{ width: "50%" }}>Deskripsi</th>
                  <th style={{ width: "15%" }}>Ikon</th>
                  <th style={{ width: "5%" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.services.map((svc, i) => (
                  <ServiceRow key={svc.id || i} svc={svc} index={i} onUpdate={handleUpdateService} onDelete={handleDeleteService} />
                ))}
              </tbody>
            </Table>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default LandingDataPage;
