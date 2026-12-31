import { useState, useEffect } from "react";
import TailwindModal from "../../components/ui/TailwindModal";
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
          />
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

export default CurriculumModal;
