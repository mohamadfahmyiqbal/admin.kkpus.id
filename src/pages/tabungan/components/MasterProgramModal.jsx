import { useState, useEffect } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { Money } from "phosphor-react";
import Swal from "sweetalert2";

const SpinnerIcon = ({ size = "w-5 h-5", className = "" }) => (
  <svg
    className={`${size} text-current animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);
import tabunganService from "../../../utils/api/UTabungan";

const MasterProgramModal = ({ show, onHide, program, onSuccess }) => {
  const isEditing = Boolean(program);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    target_name: "",
    category: "Haji",
  });

  useEffect(() => {
    if (show && isEditing && program) {
      setForm({
        target_name: program.target_name || "",
        category: program.category || "Haji",
      });
    } else if (show && !isEditing) {
      setForm({
        target_name: "",
        category: "Haji",
      });
    }
  }, [show, isEditing, program]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing) {
        await tabunganService.updateProgram(program.saving_target_id, form);
      } else {
        await tabunganService.createProgram(form);
      }
      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: `Program tabungan berhasil ${isEditing ? "diperbarui" : "dibuat"}.`,
        timer: 1500,
        showConfirmButton: false,
      });
      onSuccess();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: err?.response?.data?.message || "Terjadi kesalahan sistem.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="md" className="border-none shadow-lg" centered={false}>
      <form onSubmit={handleSubmit} className="pt-4">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
          <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
            <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
              <Money size={24} className="text-info" weight="fill" aria-hidden="true" />
            </div>
            {isEditing ? "Edit Program Tabungan" : "Buat Program Tabungan"}
          </h3>
          <button
            type="button"
            onClick={onHide}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Tutup"
          >
            &times;
          </button>
        </div>

        <div className="p-4 px-4 pb-4 grid gap-4">
          <div>
            <label className="block text-xs font-bold text-neutral-500 mb-1">
              Kategori Tabungan
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
              className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
            >
              <option value="Haji">Haji</option>
              <option value="Umrah">Umrah</option>
              <option value="Pendidikan">Pendidikan</option>
              <option value="Qurban">Qurban</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-neutral-500 mb-1">
              Nama Program (opsional)
            </label>
            <input
              aria-label="Filter Contoh: Tabungan Qurban 2026"
              type="text"
              value={form.target_name}
              onChange={(e) =>
                setForm({ ...form, target_name: e.target.value })
              }
              placeholder="Contoh: Tabungan Qurban 2026"
              className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-2 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="border-t border-neutral-200 pt-3 px-4 pb-4 flex gap-2">
          <button
            type="button"
            onClick={onHide}
            disabled={loading}
            className="flex-1 py-2 rounded-xl font-medium border border-neutral-200 text-neutral-700 transition-colors disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2 rounded-xl font-medium bg-emerald-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-600"
          >
            {loading && <SpinnerIcon className="text-white" size="w-4 h-4" /> }
            Simpan Program
          </button>
        </div>
      </form>
    </TailwindModal>
  );
};

export default MasterProgramModal;