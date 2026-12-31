import { useState } from "react";
import { UploadSimple, DownloadSimple } from "phosphor-react";
import Swal from "sweetalert2";
import TailwindModal from "../../../../components/ui/TailwindModal";
import investasiService from "../../../../utils/api/UInvestasi";
import { showImportFailureSwal } from "../../../../utils/helpers/importSwal";

const ImportPendanaanModal = ({ show, onHide, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFileChange = (e) => {
    setErrorMsg("");
    const selected = e.target.files[0];
    if (selected) {
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
      ];
      if (
        !validTypes.includes(selected.type) &&
        !selected.name.endsWith(".xlsx") &&
        !selected.name.endsWith(".xls")
      ) {
        setErrorMsg("Harap pilih file Excel yang valid (.xlsx atau .xls)");
        setFile(null);
        e.target.value = null;
        return;
      }
      setFile(selected);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Pilih file Excel terlebih dahulu.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await investasiService.importPendanaan(formData);
      if (res.data?.success) {
        const totalImported = res.data.data?.totalImported || 0;
        const totalFailed = res.data.data?.totalFailed || 0;
        const errors = res.data.data?.errors || [];

        if (errors.length > 0 || totalFailed > 0) {
          setFile(null);
          await showImportFailureSwal({
            errors,
            totalFailed,
            totalImported,
            label: "Pendanaan Syariah",
            filename: "Data_Gagal_Import_Pendanaan_Syariah",
          });
          if (onSuccess) onSuccess({ totalImported, totalFailed });
          onHide();
          return;
        }

        Swal.fire({
          icon: totalImported > 0 ? "success" : "warning",
          title: "Import Berhasil",
          html: `Berhasil import: <b>${totalImported}</b> data<br/>Gagal import: <b>${totalFailed}</b> data`,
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
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="lg">
      <div className="flex items-center gap-2">
        <div className="bg-emerald-100 p-2 rounded text-emerald-600">
          <UploadSimple size={20} weight="bold" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-bold text-neutral-800">
          Import Pendanaan Syariah
        </h3>
      </div>

      <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-3">
        <p className="font-bold text-blue-800 text-sm mb-2">
          Langkah-langkah:
        </p>
        <ol className="mb-0 mt-2 pl-4 list-inside list-decimal text-sm text-neutral-700">
          <li className="mb-1">Unduh template Excel yang telah disediakan.</li>
          <li className="mb-1">
            Isi histori pendanaan UMKM sesuai dengan format kolom yang ada.
          </li>
          <li className="mb-1">
            Unggah file Excel yang sudah diisi ke form di bawah.
          </li>
        </ol>
        <div className="mt-3">
          <button
            type="button"
            onClick={() => {
              const apiOrigin =
                import.meta.env.VITE_API_ORIGIN ||
                (import.meta.env.VITE_API_URL
                  ? new URL(import.meta.env.VITE_API_URL).origin
                  : window.location.origin);
              window.location.href = `${apiOrigin}/api/financing/pendanaan/template-import`;
            }}
            className="inline-flex items-center gap-2 rounded border border-blue-200 bg-white px-3 py-1.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
          >
            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
            Unduh Template
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="mb-4">
          <label
            htmlFor="import-pendanaan-file"
            className="block text-sm font-semibold text-neutral-800 mb-2"
          >
            Unggah File Excel
          </label>
          <input
            id="import-pendanaan-file"
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            disabled={loading}
            className="block w-full text-sm text-neutral-500 file:mr-2 file:py-1 file:px-3 file:rounded file:border file:border-neutral-300 file:text-neutral-700 hover:file:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-accepted"
          />
          {errorMsg && (
            <p className="text-red-600 text-sm mt-2">{errorMsg}</p>
          )}
          <p className="text-neutral-500 text-xs mt-1">
            Format yang didukung: .xlsx, .xls
          </p>
        </div>

        <div className="flex gap-2 mt-4 pt-2 justify-end">
          <button
            type="button"
            onClick={onHide}
            disabled={loading}
            className="rounded border border-neutral-300 bg-white px-4 py-2 font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!file || loading}
            className="rounded bg-emerald-600 px-4 py-2 font-semibold text-white flex items-center gap-2 hover:bg-emerald-700 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                aria-hidden="true"
              />
            ) : (
              "Import Data"
            )}
          </button>
        </div>
      </form>
    </TailwindModal>
  );
};

export default ImportPendanaanModal;
