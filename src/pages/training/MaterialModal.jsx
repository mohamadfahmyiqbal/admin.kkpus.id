import { useState, useEffect } from "react";
import TailwindModal from "../../components/ui/TailwindModal";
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
          />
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

export default MaterialModal;
