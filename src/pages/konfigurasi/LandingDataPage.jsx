import { useState, useEffect } from "react";
import { Button, Alert, Card, Spinner, Form, Accordion, Table } from "react-bootstrap";
import { FaSave, FaSyncAlt, FaPlus, FaTrash, FaEdit } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";

const LandingDataPage = () => {
  const [data, setData] = useState({
    services: [],
    stats: { active_members: 0, financed_businesses: 0, satisfaction_rate: 0, cities: 0 },
    about: { title: "", description: "", vision: "", mission: "" },
    contact: { phone: "", email: "", address: "" },
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [servicesRes, statsRes, aboutRes, contactRes] = await Promise.all([
        landingService.getServices(),
        landingService.getStats(),
        landingService.getAbout(),
        landingService.getContact(),
      ]);

      if (servicesRes.data?.success) setData((d) => ({ ...d, services: servicesRes.data.data || [] }));
      if (statsRes.data?.success) setData((d) => ({ ...d, stats: statsRes.data.data || d.stats }));
      if (aboutRes.data?.success) setData((d) => ({ ...d, about: aboutRes.data.data || d.about }));
      if (contactRes.data?.success) setData((d) => ({ ...d, contact: contactRes.data.data || d.contact }));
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
      let res;
      if (section === "services") res = await landingService.updateService(payload.id, payload);
      else if (section === "stats") res = await landingService.updateStats(payload);
      else if (section === "about") res = await landingService.updateAbout(payload);
      else if (section === "contact") res = await landingService.updateContact(payload);

      if (res?.data?.success) {
        Swal.fire("Tersimpan", `${section} berhasil diperbarui`, "success");
        fetchAll();
      } else {
        throw new Error(res?.data?.message || "Gagal menyimpan");
      }
    } catch (err) {
      Swal.fire("Gagal", err.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateService = async (data) => {
    setSaving(true);
    try {
      const res = await landingService.createService(data);
      if (res.data?.success) {
        Swal.fire("Berhasil", "Layanan baru ditambahkan", "success");
        fetchAll();
      } else {
        throw new Error(res.data?.message || "Gagal menambah");
      }
    } catch (err) {
      Swal.fire("Gagal", err.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id) => {
    setSaving(true);
    try {
      const res = await landingService.deleteService(id);
      if (res.data?.success) {
        Swal.fire("Terhapus", "Layanan berhasil dihapus", "success");
        fetchAll();
      } else {
        throw new Error(res.data?.message || "Gagal menghapus");
      }
    } catch (err) {
      Swal.fire("Gagal", err.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Data Landing Page</h2>
        <Button variant="outline-secondary" onClick={fetchAll} disabled={loading}>
          <FaSyncAlt className="me-1" /> Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-3" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <Accordion defaultActiveKey="0">
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <FaEdit className="me-2" /> Layanan (Services)
          </Accordion.Header>
          <Accordion.Body>
            <div className="table-responsive">
              <Table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th style={{ width: "50px" }}>ID</th>
                    <th>Judul</th>
                    <th>Deskripsi</th>
                    <th>Ikon</th>
                    <th>Warna</th>
                    <th style={{ width: "100px" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {data.services.map((svc) => (
                    <ServiceRow
                      key={svc.id}
                      svc={svc}
                      onUpdate={(payload) => handleSave("services", payload)}
                      onDelete={() => {
                        Swal.fire({
                          title: "Hapus layanan?",
                          text: `${svc.title} akan dihapus permanen.`,
                          icon: "warning",
                          showCancelButton: true,
                          confirmButtonText: "Ya, hapus",
                        }).then((r) => {
                          if (r.isConfirmed) handleDeleteService(svc.id);
                        });
                      }}
                    />
                  ))}
                  <tr>
                    <td>Auto</td>
                    <td>
                      <Form.Control
                        size="sm"
                        placeholder="Judul baru"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleCreateService({ title: e.target.value, description: "", icon: "FaHandHoldingUsd", color: "#2F80ED" });
                        }}
                      />
                    </td>
                    <td>
                      <Form.Control size="sm" placeholder="Deskripsi" />
                    </td>
                    <td>
                      <Form.Control size="sm" placeholder="FaHandHoldingUsd" />
                    </td>
                    <td>
                      <Form.Control size="sm" type="color" defaultValue="#2F80ED" />
                    </td>
                    <td>
                      <Button size="sm" variant="success" onClick={() => handleCreateService({})}>
                        <FaPlus />
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </Table>
            </div>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="1">
          <Accordion.Header>
            <FaEdit className="me-2" /> Statistik (Stats)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <div className="row g-3">
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Anggota Aktif</Form.Label>
                    <Form.Control
                      type="number"
                      value={data.stats.active_members}
                      onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, active_members: Number(e.target.value) || 0 } }))}
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Usaha Dibiayai</Form.Label>
                    <Form.Control
                      type="number"
                      value={data.stats.financed_businesses}
                      onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, financed_businesses: Number(e.target.value) || 0 } }))}
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Tingkat Kepuasan (%)</Form.Label>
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
                  <Form.Group>
                    <Form.Label>Kota</Form.Label>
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

        <Accordion.Item eventKey="2">
          <Accordion.Header>
            <FaEdit className="me-2" /> Tentang Kami (About)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Judul</Form.Label>
                <Form.Control
                  value={data.about.title}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, title: e.target.value } }))}
                  placeholder="Membangun Ekonomi Umat"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Deskripsi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={data.about.description}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, description: e.target.value } }))}
                  placeholder="Paguyuban Usaha Sukses hadir sebagai wadah koperasi modern..."
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Visi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={data.about.vision}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, vision: e.target.value } }))}
                  placeholder="Menjadi koperasi syariah terpercaya..."
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Misi</Form.Label>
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

        <Accordion.Item eventKey="3">
          <Accordion.Header>
            <FaEdit className="me-2" /> Kontak (Contact)
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <div className="row g-3">
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Telepon</Form.Label>
                    <Form.Control
                      value={data.contact.phone}
                      onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, phone: e.target.value } }))}
                      placeholder="0812-3456-7890"
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group>
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={data.contact.email}
                      onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, email: e.target.value } }))}
                      placeholder="info@pbs.co.id"
                    />
                  </Form.Group>
                </div>
                <div className="col-md-12">
                  <Form.Group>
                    <Form.Label>Alamat</Form.Label>
                    <Form.Control
                      value={data.contact.address}
                      onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, address: e.target.value } }))}
                      placeholder="Jakarta"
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
      </Accordion>
    </div>
  );
};

const ServiceRow = ({ svc, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(svc);

  const handleSave = () => onUpdate({ ...svc, ...form });

  if (editing) {
    return (
      <tr>
        <td>{svc.id}</td>
        <td>
          <Form.Control size="sm" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
        </td>
        <td>
          <Form.Control size="sm" as="textarea" rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </td>
        <td>
          <Form.Control size="sm" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} />
        </td>
        <td>
          <Form.Control size="sm" type="color" value={form.color} onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))} />
        </td>
        <td>
          <Button size="sm" variant="success" onClick={handleSave}>
            <FaSave />
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>
            Batal
          </Button>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <td>{svc.id}</td>
      <td>{svc.title}</td>
      <td>{svc.description}</td>
      <td>{svc.icon}</td>
      <td>
        <input type="color" value={svc.color} disabled style={{ width: "30px", height: "30px", border: "none" }} />
      </td>
      <td>
        <Button size="sm" variant="outline-primary" onClick={() => setEditing(true)}>
          <FaEdit />
        </Button>
        <Button size="sm" variant="outline-danger" onClick={onDelete}>
          <FaTrash />
        </Button>
      </td>
    </tr>
  );
};

export default LandingDataPage;