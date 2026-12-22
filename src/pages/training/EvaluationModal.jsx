import React from 'react';
import { useState, useEffect } from "react";
import { Modal, Form, Button } from "react-bootstrap";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getEvaluations: () => api.get(`${BASE_URL}/evaluations`),
  createEvaluation: (data) => api.post(`${BASE_URL}/evaluations`, data),
  updateEvaluation: (id, data) =>
    api.put(`${BASE_URL}/evaluations/${id}`, data),
  deleteEvaluation: (id) => api.delete(`${BASE_URL}/evaluations/${id}`),
};

const EvaluationModal = ({ show, onHide, evaluation, onSuccess }) => {
  const [form, setForm] = useState({
    material_id: "",
    question: "",
    options: { A: "", B: "", C: "", D: "" },
    correct_answer: "A",
    points: 10,
  });
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (show) {
      const loadMaterials = async () => {
        try {
          const res = await trainingService.getMaterials();
          if (res.data?.status) setMaterials(res.data.data);
        } catch (err) {
          /* console.error: err */
        }
      };
      loadMaterials();
      setForm(
        evaluation
          ? {
              material_id: evaluation.material_id || "",
              question: evaluation.question || "",
              options: evaluation.options || { A: "", B: "", C: "", D: "" },
              correct_answer: evaluation.correct_answer || "A",
              points: evaluation.points || 10,
            }
          : {
              material_id: "",
              question: "",
              options: { A: "", B: "", C: "", D: "" },
              correct_answer: "A",
              points: 10,
            },
      );
    }
  }, [show, evaluation]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (key, val) => {
    setForm((prev) => ({
      ...prev,
      options: { ...prev.options, [key]: val },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (evaluation) {
        await trainingService.updateEvaluation(evaluation.evaluation_id, form);
        Swal.fire("Berhasil", "Soal diperbarui", "success");
      } else {
        await trainingService.createEvaluation(form);
        Swal.fire("Berhasil", "Soal dibuat", "success");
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
          {evaluation ? "Edit Soal Evaluasi" : "Tambah Soal Evaluasi"}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <div className="row">
            <div className="col-md-8">
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-dark small">
                  Terkait Materi <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  name="material_id"
                  value={form.material_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Pilih Materi</option>
                  {materials.map((m) => (
                    <option key={m.material_id} value={m.material_id}>
                      {m.material_name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-md-4">
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium text-dark small">
                  Poin <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  name="points"
                  value={form.points}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>
          </div>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              Pertanyaan <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="question"
              value={form.question}
              onChange={handleChange}
              required
            />
          </Form.Group>
          <Form.Label className="fw-medium text-dark small">
            Pilihan Ganda <span className="text-danger">*</span>
          </Form.Label>
          <div className="row mb-3">
            {["A", "B", "C", "D"].map((opt) => (
              <div key={opt} className="col-md-6 mb-2">
                <div className="d-flex align-items-center">
                  <span className="me-2 fw-bold">{opt}.</span>
                  <Form.Control
                    type="text"
                    aria-label={`Opsi ${opt + 1}`}
                    value={form.options[opt]}
                    onChange={(e) => handleOptionChange(opt, e.target.value)}
                    required
                  />
                </div>
              </div>
            ))}
          </div>
          <Form.Group className="mb-3">
            <Form.Label className="fw-medium text-dark small">
              Kunci Jawaban <span className="text-danger">*</span>
            </Form.Label>
            <Form.Select
              name="correct_answer"
              value={form.correct_answer}
              onChange={handleChange}
              required
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </Form.Select>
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

export default EvaluationModal;
