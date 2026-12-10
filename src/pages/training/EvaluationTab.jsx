import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Badge,
} from "react-bootstrap";
import Swal from "sweetalert2";
import { PencilSimple, Trash } from "phosphor-react";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getEvaluations: () => api.get(`${BASE_URL}/evaluations`),
  createEvaluation: (data) => api.post(`${BASE_URL}/evaluations`, data),
  updateEvaluation: (id, data) => api.put(`${BASE_URL}/evaluations/${id}`, data),
  deleteEvaluation: (id) => api.delete(`${BASE_URL}/evaluations/${id}`),
};

const EvaluationTab = ({ onEdit }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvaluations = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getEvaluations();
      if (res.data?.status) {
        setData(res.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat evaluasi", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await trainingService.deleteEvaluation(id);
      fetchEvaluations();
    } catch (err) {
      Swal.error("Gagal menghapus", err.message);
    }
  };

  useEffect(() => {
    fetchEvaluations();
  }, []);

  if (loading) {
    return (
      <div className="text-center p-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-4 shadow-sm p-4">
      <Table responsive hover className="align-middle border-top-0 mb-0">
        <caption className="visually-hidden">
          Daftar soal evaluasi meliputi pertanyaan, kunci jawaban, poin, dan aksi pengelolaan
        </caption>
        <thead className="table-light">
          <tr>
            <th className="text-secondary fw-semibold border-0 rounded-start-2">
              Pertanyaan
            </th>
            <th className="text-secondary fw-semibold border-0">
              Kunci Jawaban
            </th>
            <th className="text-secondary fw-semibold border-0">
              Poin
            </th>
            <th className="text-secondary fw-semibold border-0 text-center rounded-end-2">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item) => (
              <tr key={item.evaluation_id}>
                <td className="fw-medium text-dark">{item.question}</td>
                <td>{item.correct_answer}</td>
                <td>{item.points}</td>
                <td className="text-center">
                  <div className="d-flex gap-2 justify-content-center">
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => onEdit(item)}
                      className="text-primary rounded-circle"
                      style={{ width: "32px", height: "32px", padding: 0 }}
                      aria-label="Edit evaluasi"
                    >
                      <PencilSimple size={16} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => handleDelete(item.evaluation_id)}
                      className="text-danger rounded-circle"
                      style={{ width: "32px", height: "32px", padding: 0 }}
                      aria-label="Hapus evaluasi"
                    >
                      <Trash size={16} aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="text-center py-4 text-muted">
                Belum ada data evaluasi.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default EvaluationTab;