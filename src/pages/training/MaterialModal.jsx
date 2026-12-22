import React from 'react';
import { useState, useEffect } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getMaterials: () => api.get(`${BASE_URL}/materials`),
  createMaterial: (data) => api.post(`${BASE_URL}/materials`, data),
  updateMaterial: (id, data) => api.put(`${BASE_URL}/materials/${id}`, data),
  deleteMaterial: (id) => api.delete(`${BASE_URL}/materials/${id}`),
};

const MaterialModal = ({ show, onHide, material, onSuccess }) => {
  const [form, setForm] = useState({
    curriculum_id: "",
    material_name: "",
    material_type: "ARTICLE",
    content: "",
    media_url: "",
    sequence_no: 1,
  });
  const [curriculums, setCurriculums] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) {
      const loadCurriculums = async () => {
        try {
          const res = await trainingService.getCurriculums();
          if (res.data?.status) setCurriculums(res.data.data);
        } catch (err) {
          /* console.error: err */
        }
      };
      loadCurriculums();
      setForm(
        material
          ? {
              curriculum_id: material.curriculum_id || "",
              material_name: material.material_name || "",
              material_type: material.material_type || "ARTICLE",
              content: material.content || "",
              media_url: material.media_url || "",
              sequence_no: material.sequence_no || 1,
            }
          : {
              curriculum_id: "",
              material_name: "",
              material_type: "ARTICLE",
              content: "",
              media_url: "",
              sequence_no: 1,
            },
      );
    }
  }, [show, material]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (material) {
        await trainingService.updateMaterial(material.material_id, form);
        Swal.fire("Berhasil", "Materi diperbarui", "success");
      } else {
        await trainingService.createMaterial(form);
        Swal.fire("Berhasil", "Materi dibuat", "success");
      }
      onSuccess();
    } catch (err) {
      Swal.fire(
        "Gagal",
        err.response?.data?.message || "Terjadi kesalahan",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static" size="lg">
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="fw-bold">
          {material ? "Edit Materi" : "Tambah Materi"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-dark small">
                  Kurikulum <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  name="curriculum_id"
                  value={form.curriculum_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih Kurikulum</option>
                  {curriculums.map((c) => (
                    <option key={c.curriculum_id} value={c.curriculum_id}>
                      {c.curriculum_name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-dark small">
                  Judul Materi <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  aria-label="Judul Materi"
                  type="text"
                  name="material_name"
                  value={form.material_name}
                  onChange={handleChange}
                  placeholder="Judul Materi"
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-dark small">
                  Tipe Materi <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  name="material_type"
                  value={form.material_type}
                  onChange={handleChange}
                  required
                >
                  <option value="ARTICLE">Artikel</option>
                  <option value="VIDEO">Video</option>
                  <option value="DOCUMENT">Dokumen</option>
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-dark small">
                  Urutan <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  name="sequence_no"
                  value={form.sequence_no}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>
          </div>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              URL Media (Video/Doc)
            </Form.Label>
            <Form.Control
              aria-label="URL Media"
              type="text"
              name="media_url"
              value={form.media_url}
              onChange={handleChange}
              placeholder="https://youtube.com/..."
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              Konten Materi
            </Form.Label>
            <Form.Control
              aria-label="Konten Materi"
              as="textarea"
              rows={5}
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Teks atau format HTML"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="light" onClick={onHide} disabled={loading}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? (
              <span className="spinner-border spinner-border-sm me-1" />
            ) : (
              "Simpan"
            )}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default MaterialModal;
