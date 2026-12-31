import { useState, useEffect } from "react";
import TailwindModal from "../../components/ui/TailwindModal";
import Swal from "sweetalert2";
import { Plus, PencilSimple, Trash } from "phosphor-react";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getCurriculums: () => api.get(`${BASE_URL}/curriculums`),
  createCurriculum: (data) => api.post(`${BASE_URL}/curriculums`, data),
  updateCurriculum: (id, data) => api.put(`${BASE_URL}/curriculums/${id}`, data),
  deleteCurriculum: (id) => api.delete(`${BASE_URL}/curriculums/${id}`),

  getMaterials: () => api.get(`${BASE_URL}/materials`),
  createMaterial: (data) => api.post(`${BASE_URL}/materials`, data),
  updateMaterial: (id, data) => api.put(`${BASE_URL}/materials/${id}`, data),
  deleteMaterial: (id) => api.delete(`${BASE_URL}/materials/${id}`),

  getEvaluations: () => api.get(`${BASE_URL}/evaluations`),
  createEvaluation: (data) => api.post(`${BASE_URL}/evaluations`, data),
  updateEvaluation: (id, data) =>
    api.put(`${BASE_URL}/evaluations/${id}`, data),
  deleteEvaluation: (id) => api.delete(`${BASE_URL}/evaluations/${id}`),

  getRankings: () => api.get(`${BASE_URL}/rankings`),
};

// TAB 1: KURIKULUM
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

  const typeBadge = (type) =>
    type === "WAJIB"
      ? "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-red-100 dark:border-red-900/30 bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400"
      : "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-blue-100 dark:border-blue-900/30 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400";

  const statusBadge = (isActive) =>
    isActive
      ? "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
      : "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border border-neutral-200 dark:border-neutral-600 bg-neutral-100 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-400";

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
                <td colSpan={5} className="px-4 py-4 text-center text-neutral-500">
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

// TAB 2: MATERI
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

  useEffect(() => {
    fetchMaterials();
  }, []);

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
                <td colSpan={4} className="px-4 py-4 text-center text-neutral-500">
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

// TAB 3: EVALUASI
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
            Daftar soal evaluasi meliputi pertanyaan, kunci jawaban, poin, dan
            aksi pengelolaan
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-900/50">
            <tr>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Pertanyaan
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Kunci Jawaban
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Poin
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
                  key={item.evaluation_id}
                  className="border-b border-neutral-100 dark:border-neutral-700/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-neutral-800 dark:text-neutral-100">
                    {item.question}
                  </td>
                  <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300">
                    {item.correct_answer}
                  </td>
                  <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300">
                    {item.points}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center text-sm">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-navy-700 hover:bg-navy-50 transition-colors"
                        aria-label="Edit evaluasi"
                      >
                        <PencilSimple size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.evaluation_id)}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Hapus evaluasi"
                      >
                        <Trash size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-neutral-500">
                  Belum ada data evaluasi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// TAB 4: LAPORAN & RANKING
const RankingTab = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRankings = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getRankings();
      if (res.data?.status) {
        setData(res.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat ranking", err.message);
    } finally {
      setLoading(false);
    }
  };

  const rankBadge = (idx) => {
    if (idx === 0) return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-white text-xs font-bold";
    if (idx === 1) return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-500 text-white text-xs font-bold";
    if (idx === 2) return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-500 text-white text-xs font-bold";
    return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 text-neutral-500 text-xs font-bold";
  };

  useEffect(() => {
    fetchRankings();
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
            Peringkat peserta training berdasarkan total skor dan jumlah materi
            yang telah diselesaikan
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-900/50">
            <tr>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Peringkat
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Nama Anggota
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Total Skor
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700 text-center">
                Materi Selesai
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700/50">
            {data.length > 0 ? (
              data.map((item, idx) => (
                <tr
                  key={item.ranking_id}
                  className="border-b border-neutral-100 dark:border-neutral-700/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <td className="px-4 py-3 text-center">
                    <div className={rankBadge(idx)}>{idx + 1}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-800 dark:text-neutral-100">
                    {item.user?.nama_lengkap || "Unknown"}
                  </td>
                  <td className="px-4 py-3 font-bold text-navy-700 dark:text-navy-400">
                    {item.total_score}
                  </td>
                  <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300 text-center">
                    {item.materials_completed}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-neutral-500">
                  Belum ada data ranking.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// MODAL CURRICULUM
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
  }, [curriculum, show]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleToggleActive = () => {
    handleChange({
      target: { name: "is_active", type: "checkbox", checked: !form.is_active },
    });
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
    <TailwindModal show={show} onHide={onHide} size="md">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="font-bold text-neutral-800 dark:text-neutral-100">
          {curriculum ? "Edit Kurikulum" : "Tambah Kurikulum"}
        </h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Nama Kurikulum <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <input
            aria-label="Nama Kurikulum"
            type="text"
            name="curriculum_name"
            value={form.curriculum_name}
            onChange={handleChange}
            placeholder="Masukkan nama kurikulum"
            required
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Tipe Kurikulum <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <select
            name="curriculum_type"
            value={form.curriculum_type}
            onChange={handleChange}
            required
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          >
            <option value="WAJIB">Wajib</option>
            <option value="REGULER">Reguler</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Deskripsi
          </label>
          <textarea
            aria-label="Deskripsi Kurikulum"
            rows={3}
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Masukkan deskripsi kurikulum"
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          ></textarea>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Status Aktif
          </label>
          <span
            role="switch"
            aria-checked={form.is_active}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                handleToggleActive();
              }
            }}
            onClick={handleToggleActive}
            className={`inline-flex items-center cursor-pointer rounded-full border-2 border-transparent p-0.5 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
              form.is_active ? "border-navy-700" : "border-neutral-300"
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full shadow-sm transition-all duration-300 ease-in-out ${
                form.is_active ? "bg-navy-700 translate-x-5" : "bg-neutral-300 translate-x-0"
              }`}
              aria-hidden="true"
            />
          </span>
        </div>
      </form>
      <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-700 mt-3">
        <button
          type="button"
          onClick={onHide}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-4 py-2 font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg bg-navy-700 hover:bg-navy-600 text-white px-4 py-2 font-medium shadow-sm transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? (
            <span className="flex items-center gap-1">
              <span
                className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"
                role="status"
                aria-hidden="true"
              />
              Simpan
            </span>
          ) : (
            "Simpan"
          )}
        </button>
      </div>
    </TailwindModal>
  );
};

// MODAL MATERIAL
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
  }, [material, show]);

  const loadCurriculums = async () => {
    try {
      const res = await trainingService.getCurriculums();
      if (res.data?.status) setCurriculums(res.data.data);
    } catch (err) {
      /* console.error: err */
    }
  };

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
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="lg">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="font-bold text-neutral-800 dark:text-neutral-100">
          {material ? "Edit Materi" : "Tambah Materi"}
        </h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Kurikulum <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              name="curriculum_id"
              value={form.curriculum_id}
              onChange={handleChange}
              required
              className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
            >
              <option value="">Pilih Kurikulum</option>
              {curriculums.map((c) => (
                <option key={c.curriculum_id} value={c.curriculum_id}>
                  {c.curriculum_name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Judul Materi <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              aria-label="Judul Materi"
              type="text"
              name="material_name"
              value={form.material_name}
              onChange={handleChange}
              placeholder="Judul Materi"
              required
              className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Tipe Materi <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              name="material_type"
              value={form.material_type}
              onChange={handleChange}
              required
              className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
            >
              <option value="ARTICLE">Artikel</option>
              <option value="VIDEO">Video</option>
              <option value="DOCUMENT">Dokumen</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Urutan <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              type="number"
              name="sequence_no"
              value={form.sequence_no}
              onChange={handleChange}
              required
              className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            URL Media (Video/Doc)
          </label>
          <input
            aria-label="URL Media"
            type="text"
            name="media_url"
            value={form.media_url}
            onChange={handleChange}
            placeholder="https://youtube.com/..."
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Konten Materi
          </label>
          <textarea
            aria-label="Konten Materi"
            rows={5}
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Teks atau format HTML"
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          ></textarea>
        </div>
      </form>
      <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-700 mt-3">
        <button
          type="button"
          onClick={onHide}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-4 py-2 font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg bg-navy-700 hover:bg-navy-600 text-white px-4 py-2 font-medium shadow-sm transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? (
            <span className="flex items-center gap-1">
              <span
                className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"
                role="status"
                aria-hidden="true"
              />
              Simpan
            </span>
          ) : (
            "Simpan"
          )}
        </button>
      </div>
    </TailwindModal>
  );
};

// MODAL EVALUATION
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
  }, [evaluation, show]);

  const loadMaterials = async () => {
    try {
      const res = await trainingService.getMaterials();
      if (res.data?.status) setMaterials(res.data.data);
    } catch (err) {
      /* console.error: err */
    }
  };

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
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="lg">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="font-bold text-neutral-800 dark:text-neutral-100">
          {evaluation ? "Edit Soal Evaluasi" : "Tambah Soal Evaluasi"}
        </h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3 space-y-1">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Terkait Materi <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <select
              name="material_id"
              value={form.material_id}
              onChange={handleChange}
              required
              className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
            >
              <option value="">Pilih Materi</option>
              {materials.map((m) => (
                <option key={m.material_id} value={m.material_id}>
                  {m.material_name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Poin <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              type="number"
              name="points"
              value={form.points}
              onChange={handleChange}
              required
              className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Pertanyaan <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <textarea
            rows={3}
            name="question"
            value={form.question}
            onChange={handleChange}
            required
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          ></textarea>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Pilihan Ganda <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {["A", "B", "C", "D"].map((opt) => (
              <div key={opt} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-neutral-800 dark:text-neutral-100">
                    {opt}.
                  </span>
                  <input
                    type="text"
                    aria-label={`Opsi ${opt + 1}`}
                    value={form.options[opt]}
                    onChange={(e) => handleOptionChange(opt, e.target.value)}
                    required
                    className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Kunci Jawaban <span className="text-red-600 dark:text-red-400">*</span>
          </label>
          <select
            name="correct_answer"
            value={form.correct_answer}
            onChange={handleChange}
            required
            className="block w-full rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 px-3 py-2 focus:border-navy-700 focus:ring-1 focus:ring-navy-700 focus:outline-none transition-colors"
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </div>
      </form>
      <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-700 mt-3">
        <button
          type="button"
          onClick={onHide}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-4 py-2 font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg bg-navy-700 hover:bg-navy-600 text-white px-4 py-2 font-medium shadow-sm transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? (
            <span className="flex items-center gap-1">
              <span
                className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"
                role="status"
                aria-hidden="true"
              />
              Simpan
            </span>
          ) : (
            "Simpan"
          )}
        </button>
      </div>
    </TailwindModal>
  );
};

// MAIN PAGE
const TrainingPage = () => {
  const [activeTab, setActiveTab] = useState("kurikulum");
  const [showCurriculumModal, setShowCurriculumModal] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);

  const [editCurriculum, setEditCurriculum] = useState(null);
  const [editMaterial, setEditMaterial] = useState(null);
  const [editEvaluation, setEditEvaluation] = useState(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => setRefreshTrigger((prev) => prev + 1);

  return (
    <div className="p-4 bg-neutral-50 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-bold text-neutral-800 dark:text-neutral-100 mb-0">
          Manajemen Training & Edukasi
        </h4>
        {activeTab === "kurikulum" && (
          <button
            type="button"
            onClick={() => {
              setEditCurriculum(null);
              setShowCurriculumModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-700 px-3 py-2 text-white font-medium shadow-sm hover:bg-navy-600 transition-colors"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            Tambah Kurikulum
          </button>
        )}
        {activeTab === "materi" && (
          <button
            type="button"
            onClick={() => {
              setEditMaterial(null);
              setShowMaterialModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-700 px-3 py-2 text-white font-medium shadow-sm hover:bg-navy-600 transition-colors"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            Tambah Materi
          </button>
        )}
        {activeTab === "evaluasi" && (
          <button
            type="button"
            onClick={() => {
              setEditEvaluation(null);
              setShowEvaluationModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-700 px-3 py-2 text-white font-medium shadow-sm hover:bg-navy-600 transition-colors"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            Tambah Soal Evaluasi
          </button>
        )}
      </div>

      <div
        className="inline-flex items-center gap-1 px-1 py-1 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 shadow-sm"
        role="tablist"
        aria-label="Tab Training"
      >
        <button
          role="tab"
          aria-selected={activeTab === "kurikulum"}
          aria-controls="pane-kurikulum"
          onClick={() => setActiveTab("kurikulum")}
          className={`px-4 py-2 rounded-full font-medium transition-colors ${
            activeTab === "kurikulum"
              ? "bg-navy-700 text-white shadow-sm"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          }`}
        >
          Kurikulum
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "materi"}
          aria-controls="pane-materi"
          onClick={() => setActiveTab("materi")}
          className={`px-4 py-2 rounded-full font-medium transition-colors ${
            activeTab === "materi"
              ? "bg-navy-700 text-white shadow-sm"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          }`}
        >
          Materi
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "evaluasi"}
          aria-controls="pane-evaluasi"
          onClick={() => setActiveTab("evaluasi")}
          className={`px-4 py-2 rounded-full font-medium transition-colors ${
            activeTab === "evaluasi"
              ? "bg-navy-700 text-white shadow-sm"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          }`}
        >
          Evaluasi & Kuis
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "laporan"}
          aria-controls="pane-laporan"
          onClick={() => setActiveTab("laporan")}
          className={`px-4 py-2 rounded-full font-medium transition-colors ${
            activeTab === "laporan"
              ? "bg-navy-700 text-white shadow-sm"
              : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          }`}
        >
          Laporan & Ranking
        </button>
      </div>

      {activeTab === "kurikulum" && (
        <CurriculumTab
          key={`curr-${refreshTrigger}`}
          onEdit={(item) => {
            setEditCurriculum(item);
            setShowCurriculumModal(true);
          }}
        />
      )}
      {activeTab === "materi" && (
        <MaterialTab
          key={`mat-${refreshTrigger}`}
          onEdit={(item) => {
            setEditMaterial(item);
            setShowMaterialModal(true);
          }}
        />
      )}
      {activeTab === "evaluasi" && (
        <EvaluationTab
          key={`eval-${refreshTrigger}`}
          onEdit={(item) => {
            setEditEvaluation(item);
            setShowEvaluationModal(true);
          }}
        />
      )}
      {activeTab === "laporan" && <RankingTab key={`rank-${refreshTrigger}`} />}

      <CurriculumModal
        show={showCurriculumModal}
        onHide={() => setShowCurriculumModal(false)}
        curriculum={editCurriculum}
        onSuccess={() => {
          setShowCurriculumModal(false);
          triggerRefresh();
        }}
      />
      <MaterialModal
        show={showMaterialModal}
        onHide={() => setShowMaterialModal(false)}
        material={editMaterial}
        onSuccess={() => {
          setShowMaterialModal(false);
          triggerRefresh();
        }}
      />
      <EvaluationModal
        show={showEvaluationModal}
        onHide={() => setShowEvaluationModal(false)}
        evaluation={editEvaluation}
        onSuccess={() => {
          setShowEvaluationModal(false);
          triggerRefresh();
        }}
      />
    </div>
  );
};

export default TrainingPage;
