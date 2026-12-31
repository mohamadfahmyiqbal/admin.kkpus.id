import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { PencilSimple, Trash } from "phosphor-react";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getCurriculums: () => api.get(`${BASE_URL}/curriculums`),
  createCurriculum: (data) => api.post(`${BASE_URL}/curriculums`, data),
  updateCurriculum: (id, data) =>
    api.put(`${BASE_URL}/curriculums/${id}`, data),
  deleteCurriculum: (id) => api.delete(`${BASE_URL}/curriculums/${id}`),
};

const typeBadge = (type) =>
  type === "WAJIB"
    ? "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-red-100 dark:border-red-900/30 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400"
    : "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-blue-100 dark:border-blue-900/30 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400";

const statusBadge = (isActive) =>
  isActive
    ? "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
    : "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-neutral-200 dark:border-neutral-600 bg-neutral-100 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-400";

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
            Daftar kurikulum yang tersedia meliputi nama, tipe, status, dan
            aksi pengelolaan
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-900/50">
            <tr>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                No
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Nama Kurikulum
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Tipe
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700 text-center">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700/50">
            {data.length > 0 ? (
              data.map((item, idx) => (
                <tr
                  key={item.curriculum_id}
                  className="border-b border-neutral-100 dark:border-neutral-700/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-800 dark:text-neutral-100">
                    {item.curriculum_name}
                  </td>
                  <td className="px-4 py-3">
                    <span className={typeBadge(item.curriculum_type)}>
                      {item.curriculum_type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={statusBadge(item.is_active)}>
                      {item.is_active ? "Aktif" : "Non-Aktif"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center text-sm">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-navy-700 hover:bg-navy-50 transition-colors"
                        aria-label="Edit kurikulum"
                      >
                        <PencilSimple size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.curriculum_id)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Hapus kurikulum"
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
                  colSpan={5}
                  className="px-4 py-4 text-center text-neutral-500"
                >
                  Belum ada data kurikulum.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CurriculumTab;
