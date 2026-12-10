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
  getMaterials: () => api.get(`${BASE_URL}/materials`),
  createMaterial: (data) => api.post(`${BASE_URL}/materials`, data),
  updateMaterial: (id, data) => api.put(`${BASE_URL}/materials/${id}`, data),
  deleteMaterial: (id) => api.delete(`${BASE_URL}/materials/${id}`),
};

const MaterialTab = ({ onEdit }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getMaterials();
      if (res.data?.status) {
        setData(res.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat materi", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Hapus Materi?",
      text: "Data yang dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        await trainingService.deleteMaterial(id);
        Swal.fire("Terhapus", "Materi berhasil dihapus", "success");
        fetchMaterials();
      } catch {
        Swal.fire("Gagal", "Tidak dapat menghapus materi", "error");
      }
    }
  };

  useEffect(() => {
    fetchMaterials();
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
          Daftar materi pelatihan meliputi urutan, judul, tipe, dan aksi pengelolaan
        </caption>
        <thead className="table-light">
          <tr>
            <th className="text-secondary fw-semibold border-0 rounded-start-2">
              Urutan
            </th>
            <th className="text-secondary fw-semibold border-0">
              Judul Materi
            </th>
            <th className="text-secondary fw-semibold border-0">
              Tipe
            </th>
            <th className="text-secondary fw-semibold border-0 text-center rounded-end-2">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item) => (
              <tr key={item.material_id}>
                <td>{item.sequence_no}</td>
                <td className="fw-medium text-dark">{item.material_name}</td>
                <td>{item.material_type}</td>
                <td className="text-center">
                  <div className="d-flex gap-2 justify-content-center">
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => onEdit(item)}
                      className="text-primary rounded-circle"
                      style={{ width: "32px", height: "32px", padding: 0 }}
                      aria-label="Edit materi"
                    >
                      <PencilSimple size={16} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      onClick={() => handleDelete(item.material_id)}
                      className="text-danger rounded-circle"
                      style={{ width: "32px", height: "32px", padding: 0 }}
                      aria-label="Hapus materi"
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
                Belum ada data materi.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default MaterialTab;