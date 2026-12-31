import { useState } from "react";
import { UploadSimple, DownloadSimple } from "phosphor-react";
import TailwindModal from "../../../../components/ui/TailwindModal";
import Swal from "sweetalert2";
import programService from "../../../../utils/api/UProgram";
import { showImportFailureSwal } from "../../../../utils/helpers/importSwal";

const ImportArisanModal = ({ show, onHide, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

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
      const res = await programService.importArisan(formData);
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
            label: "Arisan",
            filename: "Data_Gagal_Import_Arisan",
          });
          if (onSuccess) onSuccess({ totalImported, totalFailed });
          onHide();
          return;
        }

        Swal.fire({
          icon: "success",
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

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" className="shadow-2xl border-none">
      <div className="px-4 pt-4 bg-neutral-50">
        <div className="flex items-center gap-2">
          <div className="bg-blue-500/10 p-2 rounded-lg">
            <UploadSimple size={20} weight="bold" className="text-blue-600" aria-hidden="true" />
          </div>
          <h5 className="font-bold text-neutral-900 text-sm">
            Import Data Arisan
          </h5>
        </div>
      </div>

      <div className="p-4">
        <div className="flex gap-3 items-start border-0 bg-blue-500/10 text-blue-600 p-3 rounded-xl">
          <div>
            <strong className="text-xs">Langkah-langkah:</strong>
            <ol className="mb-0 mt-2 pl-4 text-xs text-blue-600 list-disc space-y-1">
              <li>Unduh template Excel yang telah disediakan.</li>
              <li>Isi data arisan sesuai dengan format kolom yang ada.</li>
              <li>Unggah file Excel yang sudah diisi ke form di bawah.</li>
            </ol>
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-500/50 text-blue-600 hover:bg-blue-500/10 transition-colors"
              onClick={() => {
                const apiOrigin =
                  import.meta.env.VITE_API_ORIGIN ||
                  (import.meta.env.VITE_API_URL
                    ? new URL(import.meta.env.VITE_API_URL).origin
                    : window.location.origin);
                window.location.href = `${apiOrigin}/api/program/arisan/template-import`;
              }}
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Unduh Template
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <div className="mb-3">
            <label
              htmlFor="import-arisan-file"
              className="text-xs font-bold text-neutral-500 mb-2 block flex items-center gap-2"
            >
              <UploadSimple size={15} weight="bold" aria-hidden="true" />
              Unggah File Excel (.xlsx / .xls)
            </label>
            <input
              id="import-arisan-file"
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileChange}
              disabled={loading}
              className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm disabled:opacity-60"
            />
            {file && (
              <p className="text-neutral-500 text-xs mt-1">
                File dipilih: <b>{file.name}</b> ({(file.size / 1024).toFixed(1)} KB)
              </p>
            )}
            {errorMsg && <p className="text-rose-500 text-xs mt-2">{errorMsg}</p>}
            <p className="text-neutral-500 text-xs mt-2">
              Format yang didukung: .xlsx, .xls
            </p>
          </div>

          <div className="w-full flex flex-col md:flex-row gap-2 mt-6 pt-2 justify-end">
            <button
              type="button"
              onClick={onHide}
              disabled={loading}
              className="px-4 font-semibold border border-neutral-300 text-neutral-700 rounded-xl bg-neutral-100 hover:bg-neutral-200 disabled:opacity-60 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!file || loading}
              className="px-4 font-semibold rounded-xl py-2 transition-colors disabled:opacity-60 bg-blue-600 text-white hover:bg-blue-700"
            >
              {loading ? (
                <span className="flex items-center gap-1">
                  <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Memproses...
                </span>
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

export default ImportArisanModal;
