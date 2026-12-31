import { useState, useEffect } from "react";
import TailwindModal from "../../components/ui/TailwindModal";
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

export default EvaluationModal;
