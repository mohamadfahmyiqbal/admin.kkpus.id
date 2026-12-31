import { useState } from "react";
import TailwindModal from "../../../../components/ui/TailwindModal";
import { UploadSimple, DownloadSimple } from "phosphor-react";
import Swal from "sweetalert2";
import investasiService from "../../../../utils/api/UInvestasi";
import { showImportFailureSwal } from "../../../../utils/helpers/importSwal";

const ImportInvestasiModal = ({ show, onHide, onSuccess }) => {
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
      const res = await investasiService.importInvestasi(formData);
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
            label: "Investasi Halal",
            filename: "Data_Gagal_Import_Investasi_Halal",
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
    <TailwindModal show={show} onHide={onHide} size="lg" centered>
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h2 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
          <div className="bg-navy-50 p-2 rounded-lg flex">
            <UploadSimple size={20} weight="bold" className="text-navy-600" aria-hidden="true" />
          </div>
          Import Data Investasi Halal
        </h2>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="rounded-lg p-3 bg-navy-50 border border-navy-200 text-navy-700 flex gap-3 items-start">
          <div>
            <strong>Langkah-langkah:</strong>
            <ol className="mb-0 mt-2 pl-4 text-sm list-decimal text-neutral-600">
              <li>Unduh template Excel yang telah disediakan.</li>
              <li>
                Isi riwayat kepemilikan sukuk/investasi sesuai dengan format kolom
                yang ada.
              </li>
              <li>Unggah file Excel yang sudah diisi ke form di bawah.</li>
            </ol>
            <button
              type="button"
              onClick={() => {
                const apiOrigin =
                  import.meta.env.VITE_API_ORIGIN ||
                  (import.meta.env.VITE_API_URL
                    ? new URL(import.meta.env.VITE_API_URL).origin
                    : window.location.origin);
                window.location.href = `${apiOrigin}/api/financing/investasi/template-import`;
              }}
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold border border-navy-200 text-navy-600 hover:bg-navy-50 transition-colors px-2 py-1 rounded-md"
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Unduh Template
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <div>
            <label htmlFor="import-investasi-file" className="block font-medium small mb-2 text-neutral-900">
              Unggah File Excel
            </label>
            <div className="relative">
              <input
                id="import-investasi-file"
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                disabled={loading}
                className="block w-full text-sm text-neutral-900 border border-neutral-300 rounded-md py-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
            {errorMsg && (
              <div className="text-danger small mt-2">{errorMsg}</div>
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
              className="px-4 font-medium border border-neutral-300 text-neutral-600 rounded-full py-2 hover:bg-neutral-100 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!file || loading}
              className="px-4 font-medium flex items-center gap-2 rounded-full bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-colors py-2"
            >
              {loading ? (
                <span className="inline-block h-3 w-3 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin" role="status" aria-hidden="true" />
              ) : (
                "Import Data"
              )}
            </button>
          </div>
        </form>
      </div>
    </TailwindModal>
  );
};

export default ImportInvestasiModal;