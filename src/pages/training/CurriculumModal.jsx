import React from 'react';
import { useState, useEffect } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getCurriculums: () => api.get(`${BASE_URL}/curriculums`),
  createCurriculum: (data) => api.post(`${BASE_URL}/curriculums`, data),
  updateCurriculum: (id, data) => api.put(`${BASE_URL}/curriculums/${id}`, data),
  deleteCurriculum: (id) => api.delete(`${BASE_URL}/curriculums/${id}`),
};

const CurriculumModal = ({ show, onHide, curriculum, onSuccess }) => {
  const [form, setForm] = useState({
    curriculum_name: "",
    curriculum_type: "WAJIB",
    description: "",
    is_active: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(
        curriculum
          ? {
              curriculum_name: curriculum.curriculum_name || "",
              curriculum_type: curriculum.curriculum_type || "WAJIB",
              description: curriculum.description || "",
              is_active:
                curriculum.is_active === undefined ? true : curriculum.is_active,
            }
          : {
              curriculum_name: "",
              curriculum_type: "WAJIB",
              description: "",
              is_active: true,
          }
      );
    }
  }, [show, curriculum]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (curriculum) {
        await trainingService.updateCurriculum(curriculum.curriculum_id, form);
        Swal.fire("Berhasil", "Kurikulum diperbarui", "success");
      } else {
        await trainingService.createCurriculum(form);
        Swal.fire("Berhasil", "Kurikulum dibuat", "success");
      }
      onSuccess();
    } catch (err) {
      Swal.fire(
        "Gagal",
        err.response?.data?.message || "Terjadi kesalahan",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered backdrop="static">
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="fw-bold">
          {curriculum ? "Edit Kurikulum" : "Tambah Kurikulum"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              Nama Kurikulum <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              aria-label="Nama Kurikulum"
              type="text"
              name="curriculum_name"
              value={form.curriculum_name}
              onChange={handleChange}
              placeholder="Masukkan nama kurikulum"
              required
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              Tipe Kurikulum <span className="text-danger">*</span>
            </Form.Label>
            <Form.Select
              name="curriculum_type"
              value={form.curriculum_type}
              onChange={handleChange}
              required
            >
              <option value="WAJIB">Wajib</option>
              <option value="REGULER">Reguler</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              Deskripsi
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Masukkan deskripsi kurikulum"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check
              type="switch"
              id="is_active_switch"
              label="Status Aktif"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="light" onClick={onHide} disabled={loading}>
            Batal
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm me-1" /> : "Simpan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CurriculumModal;