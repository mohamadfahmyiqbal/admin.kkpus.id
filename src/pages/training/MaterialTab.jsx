import { useState, useEffect } from "react";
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
      <div className="flex items-center justify-center py-8">
        <div
          className="w-5 h-5 border-2 border-neutral-300 border-t-navy-700 rounded-full animate-spin"
          role="status"
          aria-label="Memuat..."
        />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm p-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border-neutral-200 dark:border-neutral-700 rounded-xl overflow-hidden">
          <caption className="visually-hidden">
            Daftar materi pelatihan meliputi urutan, judul, tipe, dan aksi
            pengelolaan
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-900/50">
            <tr>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Urutan
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Judul Materi
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Tipe
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700 text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700/50">
            {data.length > 0 ? (
              data.map((item) => (
                <tr
                  key={item.material_id}
                  className="border-b border-neutral-100 dark:border-neutral-700/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                    {item.sequence_no}
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-800 dark:text-neutral-100">
                    {item.material_name}
                  </td>
                  <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300">
                    {item.material_type}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center text-sm">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-navy-700 hover:bg-navy-50 transition-colors"
                        aria-label="Edit materi"
                      >
                        <PencilSimple size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.material_id)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Hapus materi"
                      >
                        <Trash size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-4 text-center text-neutral-500"
                >
                  Belum ada data materi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MaterialTab;
