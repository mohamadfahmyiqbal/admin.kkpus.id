import { useState } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { UploadSimple, DownloadSimple } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../../utils/api/common";
import { showImportFailureSwal } from "../../../utils/helpers/importSwal";
import { validateImportFile } from "../../../utils/helpers";

const Spinner = ({ className = "" }) => (
  <div
    className={`w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin ${className}`}
    role="status"
    aria-hidden="true"
  />
);
const ImportAnggotaModal = ({ show, onHide, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleDownloadTemplate = async () => {
    try {
      const response = await api.get("/anggota/template-import", {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Template_Import_Anggota.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const msg = err?.response?.data?.message || "Gagal mendownload template";
      Swal.fire("Gagal", msg, "error");
      // Fallback direct URL if blob request fails
      const apiOrigin =
        import.meta.env.VITE_API_ORIGIN ||
        (import.meta.env.PROD ? "https://api.kkpus.id" : "https://localhost:3445");
      window.location.href = `${apiOrigin}/api/anggota/template-import`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateImportFile(file);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setUploading(true);
    setErrorMsg("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/anggota/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data?.success) {
        const { totalImported = 0, totalFailed = 0, errors = [] } =
          res.data.data || {};

        // Ada baris gagal -> tampilkan daftar data yang gagal di popup Swal.
        if (errors.length > 0 || totalFailed > 0) {
          setFile(null);
          await showImportFailureSwal({
            errors,
            totalFailed,
            totalImported,
            label: "Anggota",
            filename: "Data_Gagal_Import_Anggota",
          });
          onSuccess?.({ totalImported, totalFailed });
          onHide();
          return;
        }

        Swal.fire({
          icon: totalImported > 0 ? "success" : "warning",
          title: "Import Selesai",
          html: `Berhasil diimpor: <b>${totalImported}</b> anggota<br/>Gagal: <b>${totalFailed}</b> anggota`,
          confirmButtonColor: "#28a745",
        }).then(() => {
          setFile(null);
          if (onSuccess) onSuccess();
          onHide();
        });
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan saat mengunggah file."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    setErrorMsg("");
    const selected = e.target.files[0];
    if (!selected) return;
    const validationError = validateImportFile(selected);
    if (validationError) {
      setErrorMsg(validationError);
      setFile(null);
      e.target.value = null;
      return;
    }
    setFile(selected);
  };

  return (
    <TailwindModal show={show} onHide={onHide} centered>
      <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 rounded-t-xl">
        <div className="flex items-center gap-2">
          <div className="bg-navy-100 p-2 rounded">
            <UploadSimple size={20} weight="bold" className="text-navy-500" aria-hidden="true" />
          </div>
          <span className="font-bold text-neutral-900">Import Data Anggota Koperasi</span>
        </div>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>

      <div className="pt-4 px-4 pb-4">
        <div className="p-3 mb-3 rounded-3 border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900">
          <div className="flex flex-col gap-2 text-neutral-500 text-xs">
            <strong>Langkah-langkah:</strong>
            <ol className="mb-2 mt-2 ps-3">
              <li>Unduh template file Excel yang telah disediakan.</li>
              <li>Isi data anggota sesuai dengan kolom header yang tersedia.</li>
              <li>Pastikan nomor anggota dan NIK unik / belum terdaftar.</li>
              <li>Unggah file Excel yang sudah diisi ke form di bawah.</li>
            </ol>
            <button
              type="button"
              className="w-full py-2 px-3 text-sm border border-navy-500 text-navy-500 hover:bg-navy-50 hover:text-navy-700 rounded-lg font-medium text-left transition-colors mb-3"
              onClick={handleDownloadTemplate}
              aria-label="Unduh template Excel import anggota"
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Unduh Template Excel
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <div className="mb-4">
            <label htmlFor="import-anggota-file" className="font-bold text-sm text-neutral-900 mb-2 block">
              Unggah File Excel (.xlsx / .xls)
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                disabled={uploading}
                className="absolute left-0 w-full py-2 px-3 text-sm text-neutral-500 border border-neutral-300 rounded-lg bg-neutral-100 dark:bg-neutral-900 dark:text-neutral-300 outline-none transition-colors"
              />
            </div>
            {errorMsg && (
              <div className="mt-1 text-xs text-amber-600">{errorMsg}</div>
            )}
            <span className="text-xs text-neutral-500 block">
              Format yang didukung: .xlsx, .xls (Maks. 5MB)
            </span>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onHide}
              disabled={uploading}
              className="px-4 py-2 font-semibold border rounded-lg bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-colors disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Batal import"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={uploading || !file}
              className="px-4 py-2 font-semibold d-flex align-items-center gap-2 rounded-lg bg-navy-500 text-white disabled:opacity-50 disabled:pointer-events-none transition-colors"
              aria-label={uploading ? "Mengunggah file..." : "Unggah & Simpan file Excel"}
            >
              {uploading && <Spinner className="inline-block" />}{uploading ? "Mengunggah..." : "Unggah & Simpan"}
            </button>
          </div>
        </form>
      </div>
    </TailwindModal>
  );
};

export default ImportAnggotaModal;