import { useState } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { UploadSimple, DownloadSimple, Coins, Receipt } from "phosphor-react";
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
import { showImportFailureSwal } from "../../../utils/helpers/importSwal";

const ImportTabunganModal = ({ show, onHide, onSuccess }) => {
  const [activeTab, setActiveTab] = useState("master"); // "master" | "transaksi"
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTabChange = (k) => {
    setActiveTab(k);
    setFile(null);
    setErrorMsg("");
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
      let res;
      if (activeTab === "transaksi") {
        res = await tabunganService.importTransaksiTabungan(formData);
      } else {
        res = await tabunganService.importTabungan(formData);
      }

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
            label:
              activeTab === "transaksi"
                ? "Transaksi Tabungan"
                : "Master Tabungan",
            filename: `Data_Gagal_Import_Tabungan_${activeTab}`,
          });
          if (onSuccess) onSuccess({ totalImported, totalFailed });
          onHide();
          return;
        }

        Swal.fire({
          icon: totalImported > 0 ? "success" : "warning",
          title:
            activeTab === "transaksi"
              ? "Import Transaksi Selesai"
              : "Import Tabungan Selesai",
          html: `
            <div>
              <p class="mb-1">Berhasil diimport: <b class="text-success">${totalImported}</b> data</p>
              <p class="mb-1">Gagal / Dilewati: <b class="text-danger">${totalFailed}</b> data</p>
            </div>
          `,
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

  const handleDownloadTemplate = () => {
    const apiOrigin =
      import.meta.env.VITE_API_ORIGIN ||
      (import.meta.env.PROD ? "https://api.kkpus.id" : "https://localhost:3445");
    const queryParam = activeTab === "transaksi" ? "?type=transaksi" : "?type=master";
    window.location.href = `${apiOrigin}/api/tabungan/admin/template-import${queryParam}`;
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" className="border-none shadow-lg">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
          <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
            <UploadSimple size={20} weight="bold" className="text-info" aria-hidden="true" />
          </div>
          Import Data Tabungan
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

      <div className="p-4 px-4 pb-4">
        <div className="grid gap-3">
          {/* Scrollable Tabs Wrapper for Mobile */}
          <div className="global-tabs-wrapper mb-3" style={{ overflowX: "auto" }}>
            <div className="global-tabs tabs-sm flex-nowrap bg-surface-50 p-1 rounded-xl shadow-sm" style={{ width: "fit-content" }}>
              <button
                type="button"
                onClick={() => handleTabChange("master")}
                aria-current={activeTab === "master" ? "page" : undefined}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors ${
                  activeTab === "master"
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Coins size={16} weight="bold" aria-hidden="true" />
                <span>Master Akun & Saldo Awal</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("transaksi")}
                aria-current={activeTab === "transaksi" ? "page" : undefined}
                className={`px-3 py-2 rounded-lg font-medium text-sm transition-colors ${
                  activeTab === "transaksi"
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <Receipt size={16} weight="bold" aria-hidden="true" />
                <span>Transaksi Setoran Tabungan</span>
              </button>
            </div>
          </div>

          {/* Tab Master */}
          {activeTab === "master" && (
            <div className="grid gap-3">
              <div className="flex gap-3 items-start border-none bg-emerald-50/10 p-3 mb-3 rounded-xl">
                <div>
                  <p className="font-bold text-neutral-900 mb-1">Panduan Import Master Tabungan:</p>
                  <ol className="mb-0 pl-3 text-sm text-neutral-500">
                    <li>Unduh template Excel Master Tabungan di bawah.</li>
                    <li>
                      Isi data akun tabungan anggota (Tabungan Pendidikan, Qurban, Idul Fitri, dll) beserta target dan saldo saat ini.
                    </li>
                    <li>Jika program tabungan belum ada, sistem akan otomatis mendaftarkannya.</li>
                    <li>Unggah file Excel yang sudah diisi ke form berikut.</li>
                  </ol>
                  <button
                    type="button"
                    size="sm"
                    className="mt-3 inline-flex items-center gap-2 font-semibold text-emerald-600"
                    onClick={handleDownloadTemplate}
                  >
                    <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                    Unduh Template Master
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab Transaksi */}
          {activeTab === "transaksi" && (
            <div className="grid gap-3">
              <div className="flex gap-3 items-start border-none bg-emerald-50/10 p-3 mb-3 rounded-xl">
                <div>
                  <p className="font-bold text-neutral-900 mb-1">Panduan Import Transaksi Tabungan:</p>
                  <ol className="mb-0 pl-3 text-sm text-neutral-500">
                    <li>Unduh template Excel Transaksi Tabungan di bawah (sudah berisi referensi akun tabungan anggota terdaftar).</li>
                    <li>
                      Isi rincian <strong className="text-neutral-900">Nominal</strong>, <strong className="text-neutral-900">Tanggal Transaksi</strong>, <strong className="text-neutral-900">Keterangan</strong>, dan <strong className="text-neutral-900">Status</strong> (PAID / UNPAID).
                    </li>
                    <li>
                      Setoran berstatus <strong className="text-neutral-900">PAID</strong> akan otomatis menambah saldo tabungan anggota yang bersangkutan.
                    </li>
                    <li>Unggah file Excel yang sudah diisi ke form berikut.</li>
                  </ol>
                  <button
                    type="button"
                    size="sm"
                    className="mt-3 inline-flex items-center gap-2 font-semibold text-emerald-600"
                    onClick={handleDownloadTemplate}
                  >
                    <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                    Unduh Template Transaksi
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-2">
          <div>
            <label className="block text-xs font-bold text-neutral-500 mb-2">
              Unggah File Excel ({activeTab === "transaksi" ? "Transaksi" : "Master"})
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                disabled={loading}
                className="py-2 block w-full text-sm text-neutral-500 file:mr-2 file:py-1 file:px-3 file:rounded-xl file:border-none file:text-sm file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>
            {errorMsg && <div className="text-neutral-600 text-sm mt-2">{errorMsg}</div>}
            <p className="text-neutral-500 text-xs mt-2">
              Format yang didukung: .xlsx, .xls
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mt-4 pt-2 justify-end">
            <button
              type="button"
              onClick={onHide}
              disabled={loading}
              className="px-3 px-sm-4 font-medium border border-neutral-200 text-neutral-700 transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!file || loading}
              className={`px-3 sm:px-4 font-medium inline-flex items-center gap-2 ${
                activeTab === "transaksi"
                  ? "bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                  : "bg-info/10 text-info hover:bg-info/20 transition-colors"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <>
                  <SpinnerIcon className="text-white" size="w-4 h-4" />
                  Memproses...
                </>
              ) : (
                `Import ${activeTab === "transaksi" ? "Transaksi" : "Master"}`
              )}
            </button>
          </div>
        </form>
      </div>
    </TailwindModal>
  );
};

export default ImportTabunganModal;