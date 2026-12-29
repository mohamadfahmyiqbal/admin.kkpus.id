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

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await landingService.getContent();
        setContent(c => res.data || c);
      } catch (err) {
        setError("Gagal mengambil data. Pastikan server berjalan.");
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  const handleChange = (section, field, value) => {
    setContent((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  const handleArrayChange = (section, arrayField, index, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [arrayField]: prev[section][arrayField].map((item, i) => (i === index ? { ...item, [field]: value } : item)) },
    }));
  };

  const addArrayItem = (section, arrayField, newItem) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [arrayField]: [...prev[section][arrayField], newItem] },
    }));
  };

  const removeArrayItem = (section, arrayField, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [arrayField]: prev[section][arrayField].filter((_, i) => i !== index) },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await landingService.saveContent(content);
      Swal.fire("Berhasil", "Konten landing page tersimpan", "success");
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" role="status" /></div>;
  }

  return (
    <div className="container-fluid py-4">
      <h2 className="mb-4 fw-bold text-dark">Konten Landing Page</h2>
      {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
      <Button variant="primary" onClick={handleSave} disabled={saving}>
        {saving ? "Menyimpan..." : <><FaSave className="me-2" /> Simpan Perubahan</>}
      </Button>

      <Accordion className="mt-4">
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <FaEdit className="me-2" /> Hero Section
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3" controlId="hero-badge">
                <Form.Label htmlFor="hero-badge">Badge</Form.Label>
                <Form.Control
                  value={content.hero.badge}
                  onChange={(e) => handleChange("hero", "badge", e.target.value)}
                  placeholder="Koperasi & Layanan Pembiayaan Usaha Syariah"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="hero-title">
                <Form.Label htmlFor="hero-title">Judul</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.hero.title}
                  onChange={(e) => handleChange("hero", "title", e.target.value)}
                  placeholder="Paguyuban Usaha Sukses<br />Kekal & Berkah"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="hero-subtitle">
                <Form.Label htmlFor="hero-subtitle">Subtitle</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.hero.subtitle}
                  onChange={(e) => handleChange("hero", "subtitle", e.target.value)}
                  placeholder="Jadikan transaksi usaha Anda sesuai syariat Islam..."
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label" htmlFor="feature-label-0">Fitur (3 item)</label>
                {content.hero.features.map((feat, i) => (
                  <div key={i} className="input-group mb-2">
                    <input
                      id={`feature-label-${i}`}
                      type="text"
                      className="form-control"
                      value={feat.label || ""}
                      onChange={(e) => handleArrayChange("hero", "features", i, "label", e.target.value)}
                      placeholder={`Label fitur ${i + 1}`}
                    />
                    <Button variant="outline-danger" size="sm" onClick={() => removeArrayItem("hero", "features", i)} disabled={content.hero.features.length <= 1}>
                      Hapus
                    </Button>
                  </div>
                ))}
                <Button variant="outline-primary" size="sm" onClick={() => addArrayItem("hero", "features", { label: "" })}>
                  Tambah Fitur
                </Button>
              </div>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="1">
          <Accordion.Header>
            <FaEdit className="me-2" /> How It Works
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3" controlId="how-it-works-badge">
                <Form.Label htmlFor="how-it-works-badge">Badge</Form.Label>
                <Form.Control
                  value={content.howItWorks.badge}
                  onChange={(e) => handleChange("howItWorks", "badge", e.target.value)}
                  placeholder="Langkah Mudah"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="how-it-works-title">
                <Form.Label htmlFor="how-it-works-title">Judul</Form.Label>
                <Form.Control
                  value={content.howItWorks.title}
                  onChange={(e) => handleChange("howItWorks", "title", e.target.value)}
                  placeholder="Cara Kerja Kami"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="how-it-works-subtitle">
                <Form.Label htmlFor="how-it-works-subtitle">Subtitle</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.howItWorks.subtitle}
                  onChange={(e) => handleChange("howItWorks", "subtitle", e.target.value)}
                  placeholder="Proses yang transparan dan cepat..."
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label" htmlFor="step-label-0">Langkah (4 item)</label>
                {content.howItWorks.steps.map((step, i) => (
                  <div key={i} className="card mb-2">
                    <Card.Body>
                      <div className="input-group mb-2">
                        <input
                          id={`step-label-${i}`}
                          type="text"
                          className="form-control"
                          value={step.label || ""}
                          onChange={(e) => handleArrayChange("howItWorks", "steps", i, "label", e.target.value)}
                          placeholder={`Label langkah ${i + 1}`}
                        />
                        <Button variant="outline-danger" size="sm" onClick={() => removeArrayItem("howItWorks", "steps", i)} disabled={content.howItWorks.steps.length <= 1}>
                          Hapus
                        </Button>
                      </div>
                    </Card.Body>
                  </div>
                ))}
                <Button variant="outline-primary" size="sm" onClick={() => addArrayItem("howItWorks", "steps", { label: "" })}>
                  Tambah Langkah
                </Button>
              </div>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="2">
          <Accordion.Header>
            <FaEdit className="me-2" /> Call to Action
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3" controlId="cta-heading">
                <Form.Label htmlFor="cta-heading">Heading</Form.Label>
                <Form.Control
                  value={content.cta.heading}
                  onChange={(e) => handleChange("cta", "heading", e.target.value)}
                  placeholder="Mulai Usaha Anda Sekarang"
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="cta-subheading">
                <Form.Label htmlFor="cta-subheading">Subheading</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={content.cta.subheading}
                  onChange={(e) => handleChange("cta", "subheading", e.target.value)}
                  placeholder="Dapatkan solusi pembiayaan syariah terpercaya"
                />
              </Form.Group>
              <div className="mb-3">
                <label className="form-label" htmlFor="button-label-0">Tombol CTA</label>
                {content.cta.buttons.map((btn, i) => (
                  <div key={i} className="row g-2 mb-2">
                    <div className="col-md-6">
                        <input
                          id={`button-label-${i}`}
                          type="text"
                          className="form-control"
                          value={btn.label || ""}
                          onChange={(e) => handleArrayChange("cta", "buttons", i, "label", e.target.value)}
                          placeholder={`Label tombol ${i + 1}`}
                        />
                    </div>
                    <div className="col-md-6">
                      <input
                        type="text"
                        className="form-control"
                        value={btn.url || ""}
                        onChange={(e) => handleArrayChange("cta", "buttons", i, "url", e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                    <div className="col-12">
                      <Button variant="outline-danger" size="sm" onClick={() => removeArrayItem("cta", "buttons", i)} disabled={content.cta.buttons.length <= 1}>
                        Hapus
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="outline-primary" size="sm" onClick={() => addArrayItem("cta", "buttons", { label: "", url: "" })}>
                  Tambah Tombol
                </Button>
              </div>
            </Form>
          </Accordion.Body>
        </Accordion.Item>

        <Accordion.Item eventKey="3">
          <Accordion.Header>
            <FaEdit className="me-2" /> Footer
          </Accordion.Header>
          <Accordion.Body>
            <Form>
              <Form.Group className="mb-3" controlId="footer-description">
                <Form.Label htmlFor="footer-description">Deskripsi</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={content.footer.description}
                  onChange={(e) => handleChange("footer", "description", e.target.value)}
                  placeholder="Tentang koperasi Anda..."
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="footer-copyright">
                <Form.Label htmlFor="footer-copyright">Copyright</Form.Label>
                <Form.Control
                  value={content.footer.copyright}
                  onChange={(e) => handleChange("footer", "copyright", e.target.value)}
                  placeholder="© 2026 Koperasi Syariah"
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
