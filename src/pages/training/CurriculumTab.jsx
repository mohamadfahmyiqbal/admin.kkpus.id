import { useState, useEffect } from "react";
import {
  Tab,
  Nav,
  Table,
  Button,
  Badge,
  Modal,
  Form,
  Spinner,
} from "react-bootstrap";
import Swal from "sweetalert2";
import { Plus, PencilSimple, Trash } from "phosphor-react";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getCurriculums: () => api.get(`${BASE_URL}/curriculums`),
  createCurriculum: (data) => api.post(`${BASE_URL}/curriculums`, data),
  updateCurriculum: (id, data) => api.put(`${BASE_URL}/curriculums/${id}`, data),
  deleteCurriculum: (id) => api.delete(`${BASE_URL}/curriculums/${id}`),
};

const CurriculumTab = ({ onEdit }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCurriculums = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getCurriculums();
      if (res.data?.status) {
        setData(res.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat kurikulum", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurriculums();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Hapus Kurikulum?",
      text: "Data yang dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        await trainingService.deleteCurriculum(id);
        Swal.fire("Terhapus", "Kurikulum berhasil dihapus", "success");
        fetchCurriculums();
      } catch {
        Swal.fire("Gagal", "Tidak dapat menghapus kurikulum", "error");
      }
    }
  };

  if (loading) {
    return (
      <div className="text-center p-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-4 shadow-sm p-4">
      <Table responsive hover className="align-middle border-top-0 mb-0">
        <caption className="visually-hidden">
          Daftar kurikulum yang tersedia meliputi nama, tipe, status, dan aksi pengelolaan
        </caption>
        <thead className="table-light">
          <tr>
            <th className="text-secondary fw-semibold border-0 rounded-start-2">
              No
            </th>
            <th className="text-secondary fw-semibold border-0">
              Nama Kurikulum
            </th>
            <th className="text-secondary fw-semibold border-0">
              Tipe
            </th>
            <th className="text-secondary fw-semibold border-0">
              Status
            </th>
            <th className="text-secondary fw-semibold border-0 text-center rounded-end-2">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, idx) => (
              <tr key={item.curriculum_id}>
                <td>{idx + 1}</td>
                <td className="fw-medium text-dark">{item.curriculum_name}</td>
                <td>
                  <Badge
                    bg={item.curriculum_type === "WAJIB" ? "danger" : "info"}
                    className="rounded-pill px-3 py-2"
                  >
                    {item.curriculum_type}
                  </Badge>
                </td>
                <td>
                  <Badge
                    bg={item.is_active ? "success" : "secondary"}
                    className="rounded-pill px-3 py-2"
                  >
                    {item.is_active ? "Aktif" : "Non-Aktif"}
                  </Badge>
                </td>
                <td className="text-center">
                  <div className="d-flex gap-2 justify-content-center">
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => onEdit(item)}
                      className="text-primary rounded-circle"
                      style={{ width: "32px", height: "32px", padding: 0 }}
                      aria-label="Edit kurikulum"
                    >
                      <PencilSimple size={16} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => handleDelete(item.curriculum_id)}
                      className="text-danger rounded-circle"
                      style={{ width: "32px", height: "32px", padding: 0 }}
                      aria-label="Hapus kurikulum"
                    >
                      <Trash size={16} aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="text-center py-4 text-muted">
                Belum ada data kurikulum.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default CurriculumTab;