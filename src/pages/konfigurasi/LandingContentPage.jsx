import { useState, useEffect } from "react";
import { Button, Alert, Card, Spinner, Form, Accordion } from "react-bootstrap";
import { FaSave, FaEdit } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";

const LandingContentPage = () => {
  const [content, setContent] = useState({
    hero: { badge: "", title: "", subtitle: "", features: [], buttons: [] },
    howItWorks: { badge: "", title: "", subtitle: "", steps: [] },
    cta: { heading: "", subheading: "", buttons: [] },
    footer: { description: "", links: [], contact: {}, copyright: "" },
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const fetchContent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await landingService.getLandingContent();
      if (res.data?.success && res.data.data) {
        setContent((prev) => ({ ...prev, ...res.data.data }));
      }
    } catch (err) {
      setError("Gagal mengambil data. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const handleChange = (section, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleArrayChange = (section, arrayField, index, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [arrayField]: prev[section][arrayField].map((item, i) =>
          i === index ? { ...item, [field]: value } : item
        ),
      },
    }));
  };

  const addArrayItem = (section, arrayField, newItem) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [arrayField]: [...prev[section][arrayField], newItem],
      },
    }));
  };

  const removeArrayItem = (section, arrayField, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [arrayField]: prev[section][arrayField].filter((_, i) => i !== index),
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await landingService.updateLandingContent(content);
      if (res.data?.success) {
        Swal.fire("Tersimpan", "Konten landing page berhasil diperbarui", "success");
      } else {
        throw new Error(res.data?.message || "Gagal menyimpan");
      }
    } catch (err) {
      Swal.fire("Gagal", err.message || "Terjadi kesalahan saat menyimpan", "error");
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
        <h2 className="mb-0">Konten Landing Page</h2>
        <Button variant="primary" onClick={handleSave} disabled={saving}>
          <FaSave className="me-1" /> {saving ? "Menyimpan..." : "Simpan Semua"}
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-3" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <Accordion defaultActiveKey="0">
        {/* HERO */}
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <FaEdit className="me-2" /> Hero Section
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Badge</Form.Label>
                <Form.Control
                  value={content.hero.badge}
                  onChange={(e) => handleChange("hero", "badge", e.target.value)}
                  placeholder="Koperasi & Layanan Pembiayaan Usaha Syariah"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Judul</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.hero.title}
                  onChange={(e) => handleChange("hero", "title", e.target.value)}
                  placeholder="Paguyuban Usaha Sukses<br />Kekal & Berkah"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Subtitle</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.hero.subtitle}
                  onChange={(e) => handleChange("hero", "subtitle", e.target.value)}
                  placeholder="Jadikan transaksi usaha Anda sesuai syariat Islam..."
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label">Fitur (3 item)</label>
                {content.hero.features.map((feat, i) => (
                  <div key={i} className="input-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={feat.label || ""}
                      onChange={(e) => handleArrayChange("hero", "features", i, "label", e.target.value)}
                      placeholder={`Label fitur ${i + 1}`}
                    />
                    <input
                      type="text"
                      className="form-control"
                      value={feat.icon || ""}
                      onChange={(e) => handleArrayChange("hero", "features", i, "icon", e.target.value)}
                      placeholder={`Ikon (FaCheckCircle, FaShieldAlt, ...)`}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => removeArrayItem("hero", "features", i)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => addArrayItem("hero", "features", { label: "", icon: "" })}
                >
                  + Tambah Fitur
                </button>
              </div>
              <div className="mb-3">
                <label className="form-label">Tombol</label>
                {content.hero.buttons.map((btn, i) => (
                  <div key={i} className="input-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={btn.text || ""}
                      onChange={(e) => handleArrayChange("hero", "buttons", i, "text", e.target.value)}
                      placeholder="Teks tombol"
                    />
                    <input
                      type="text"
                      className="form-control"
                      value={btn.target || ""}
                      onChange={(e) => handleArrayChange("hero", "buttons", i, "target", e.target.value)}
                      placeholder="Target section ID (layanan, tentang)"
                    />
                    <input
                      type="text"
                      className="form-control"
                      value={btn.variant || "primary"}
                      onChange={(e) => handleArrayChange("hero", "buttons", i, "variant", e.target.value)}
                      placeholder="primary/outline-light"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => removeArrayItem("hero", "buttons", i)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => addArrayItem("hero", "buttons", { text: "", target: "", variant: "primary" })}
                >
                  + Tambah Tombol
                </button>
              </div>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        {/* HOW IT WORKS */}
        <Accordion.Item eventKey="1">
          <Accordion.Header>
            <FaEdit className="me-2" /> How It Works
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Badge</Form.Label>
                <Form.Control
                  value={content.howItWorks.badge}
                  onChange={(e) => handleChange("howItWorks", "badge", e.target.value)}
                  placeholder="Langkah Mudah"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Judul</Form.Label>
                <Form.Control
                  value={content.howItWorks.title}
                  onChange={(e) => handleChange("howItWorks", "title", e.target.value)}
                  placeholder="Cara Kerja Kami"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Subtitle</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.howItWorks.subtitle}
                  onChange={(e) => handleChange("howItWorks", "subtitle", e.target.value)}
                  placeholder="Proses yang transparan dan cepat..."
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label">Langkah (4 item)</label>
                {content.howItWorks.steps.map((step, i) => (
                  <div key={i} className="card mb-2">
                    <Card.Body>
                      <div className="input-group mb-2">
                        <input
                          type="text"
                          className="form-control"
                          value={step.title || ""}
                          onChange={(e) => handleArrayChange("howItWorks", "steps", i, "title", e.target.value)}
                          placeholder="Judul langkah"
                        />
                        <input
                          type="text"
                          className="form-control"
                          value={step.icon || ""}
                          onChange={(e) => handleArrayChange("howItWorks", "steps", i, "icon", e.target.value)}
                          placeholder="Ikon (FaUserPlus, FaClipboardList, ...)"
                        />
                        <input
                          type="text"
                          className="form-control"
                          value={step.color || "#1877f2"}
                          onChange={(e) => handleArrayChange("howItWorks", "steps", i, "color", e.target.value)}
                          placeholder="Warna hex"
                        />
                      </div>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={step.description || ""}
                        onChange={(e) => handleArrayChange("howItWorks", "steps", i, "description", e.target.value)}
                        placeholder="Deskripsi langkah"
                      />
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger mt-2"
                        onClick={() => removeArrayItem("howItWorks", "steps", i)}
                      >
                        Hapus
                      </button>
                    </Card.Body>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() =>
                    addArrayItem("howItWorks", "steps", {
                      title: "",
                      description: "",
                      icon: "",
                      color: "#1877f2",
                    })
                  }
                >
                  + Tambah Langkah
                </button>
              </div>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        {/* CTA */}
        <Accordion.Item eventKey="2">
          <Accordion.Header>
            <FaEdit className="me-2" /> Call to Action
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Heading</Form.Label>
                <Form.Control
                  value={content.cta.heading}
                  onChange={(e) => handleChange("cta", "heading", e.target.value)}
                  placeholder="Siap Mengembangkan Usaha Anda?"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Subheading</Form.Label>
                <Form.Control
                  value={content.cta.subheading}
                  onChange={(e) => handleChange("cta", "subheading", e.target.value)}
                  placeholder="Bergabung sekarang dan rasakan manfaatnya."
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label">Tombol</label>
                {content.cta.buttons.map((btn, i) => (
                  <div key={i} className="input-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={btn.text || ""}
                      onChange={(e) => handleArrayChange("cta", "buttons", i, "text", e.target.value)}
                      placeholder="Teks tombol"
                    />
                    <input
                      type="text"
                      className="form-control"
                      value={btn.action || "register"}
                      onChange={(e) => handleArrayChange("cta", "buttons", i, "action", e.target.value)}
                      placeholder="register/contact"
                    />
                    <input
                      type="text"
                      className="form-control"
                      value={btn.variant || "primary"}
                      onChange={(e) => handleArrayChange("cta", "buttons", i, "variant", e.target.value)}
                      placeholder="primary/outline-light"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => removeArrayItem("cta", "buttons", i)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => addArrayItem("cta", "buttons", { text: "", action: "", variant: "primary" })}
                >
                  + Tambah Tombol
                </button>
              </div>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        {/* FOOTER */}
        <Accordion.Item eventKey="3">
          <Accordion.Header>
            <FaEdit className="me-2" /> Footer
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Deskripsi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.footer.description}
                  onChange={(e) => handleChange("footer", "description", e.target.value)}
                  placeholder="Membangun ekonomi umat yang kuat, amanah, dan penuh keberkahan."
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label">Tautan Layanan</label>
                {content.footer.links.map((link, i) => (
                  <div key={i} className="input-group mb-2">
                    <input
                      type="text"
                      className="form-control"
                      value={link.text || ""}
                      onChange={(e) => handleArrayChange("footer", "links", i, "text", e.target.value)}
                      placeholder="Teks tautan"
                    />
                    <input
                      type="text"
                      className="form-control"
                      value={link.href || "#layanan"}
                      onChange={(e) => handleArrayChange("footer", "links", i, "href", e.target.value)}
                      placeholder="#layanan"
                    />
                    <button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => removeArrayItem("footer", "links", i)}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => addArrayItem("footer", "links", { text: "", href: "#layanan" })}
                >
                  + Tambah Tautan
                </button>
              </div>
              <Form.Group className="mb-3">
                <Form.Label>Copyright</Form.Label>
                <Form.Control
                  value={content.footer.copyright}
                  onChange={(e) => handleChange("footer", "copyright", e.target.value)}
                  placeholder="© 2025 Paguyuban Usaha Sukses"
                />
              </Form.Group>
            </Form>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
};

export default LandingContentPage;