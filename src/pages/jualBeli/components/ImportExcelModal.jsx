import { useState } from "react";
import { DownloadSimple, UploadSimple, Receipt, ShoppingCart } from "phosphor-react";
import Swal from "sweetalert2";
import jualBeliService from "../../../utils/api/UJualBeli";
import { showImportFailureSwal } from "../../../utils/helpers/importSwal";
import TailwindModal from "../../../components/ui/TailwindModal";

const tabStyles = (active, tab) =>
  `inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-nowrap transition-colors ${
    active
      ? "bg-white border border-navy-600 text-navy-600 shadow-sm"
      : "border border-transparent text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
  }`;

const ImportExcelModal = ({ show, onHide, onSuccess }) => {
  const [activeTab, setActiveTab] = useState("kontrak"); // "kontrak" atau "cicilan"
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFile(null);
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg("Pilih file Excel terlebih dahulu.");
      return;
    }
    setUploading(true);
    setErrorMsg("");
    const formData = new FormData();
    formData.append("file", file);

    try {
      let res;
      if (activeTab === "kontrak") {
        res = await jualBeliService.importJualBeli(formData);
      } else {
        res = await jualBeliService.importCicilanJualBeli(formData);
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
              activeTab === "kontrak"
                ? "Kontrak Jual Beli"
                : "Riwayat Cicilan Jual Beli",
            filename: `Data_Gagal_Import_JualBeli_${activeTab}`,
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
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    setErrorMsg("");
    const selected = e.target.files[0];
    if (selected) {
      if (
        ![
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "application/vnd.ms-excel",
        ].includes(selected.type) &&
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

  const getTemplateDownloadUrl = () => {
    const apiOrigin =
      import.meta.env.VITE_API_ORIGIN ||
      (import.meta.env.VITE_API_URL
        ? new URL(import.meta.env.VITE_API_URL).origin
        : window.location.origin);

    return activeTab === "kontrak"
      ? `${apiOrigin}/api/jualbeli/template-import`
      : `${apiOrigin}/api/jualbeli/template-import-cicilan`;
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" centered>
      <div className="border-0 pb-0">
        <h3 className="text-lg font-bold text-neutral-900 mb-0 flex items-center gap-2">
          <div className="bg-navy-600/10 p-2 rounded-md">
            <UploadSimple size={20} weight="bold" className="text-navy-600" aria-hidden="true" />
          </div>
          Import Data Jual Beli
        </h3>
      </div>
      <div className="pt-3 pb-4 px-4">
        {/* Nav Tabs Pemilihan Tipe Import dengan horizontal scroll jika sempit */}
        <div className="overflow-x-auto mb-3" style={{ WebkitOverflowScrolling: "touch" }}>
          <div className="inline-flex min-w-[max-content] p-1 rounded-full bg-neutral-100">
            <button
              onClick={() => handleTabChange("kontrak")}
              className={tabStyles(activeTab === "kontrak", "kontrak")}
            >
              <ShoppingCart size={18} aria-hidden="true" />
              1. Import Kontrak Jual Beli
            </button>
            <button
              onClick={() => handleTabChange("cicilan")}
              className={tabStyles(activeTab === "cicilan", "cicilan")}
            >
              <Receipt size={18} aria-hidden="true" />
              2. Import Riwayat Cicilan / Setoran
            </button>
          </div>
        </div>

        <div
          className="flex gap-3 items-start rounded-lg p-4 border border-navy-600/20 bg-navy-600/5 text-navy-600"
        >
          <div>
            <strong className="font-semibold">
              Langkah-langkah {activeTab === "kontrak" ? "Import Kontrak" : "Import Cicilan"}:
            </strong>
            <ol className="mb-0 mt-2 pl-4 small list-decimal">
              <li>Unduh template Excel yang telah disediakan di bawah.</li>
              {activeTab === "kontrak" ? (
                <>
                  <li>Isi data transaksi jual beli sesuai dengan format kolom yang ada.</li>
                  <li>
                    Gunakan kolom <strong>Status</strong>:{" "}
                    <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">APPROVED</code>{" "}
                    (transaksi aktif) atau{" "}
                    <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">PENDING</code>.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Isi nomor anggota, nama transaksi jual beli, nomor cicilan
                    ke-berapa, nominal, dan tanggal pembayarannya.
                  </li>
                  <li>
                    Pilih status cicilan:{" "}
                    <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">PAID</code>{" "}
                    (sudah lunas) atau{" "}
                    <code className="text-xs bg-neutral-100 px-1 py-0.5 rounded">UNPAID</code>.
                  </li>
                </>
              )}
              <li>Unggah file Excel yang sudah diisi ke form di bawah.</li>
            </ol>
            <button
              onClick={() => {
                window.location.href = getTemplateDownloadUrl();
              }}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold border border-navy-600 text-navy-600 rounded-md hover:bg-navy-50 px-3 py-1.5 transition-colors focus:outline-none focus:ring-2 focus:ring-navy-600"
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Unduh Template{" "}
              {activeTab === "kontrak" ? "Kontrak Jual Beli" : "Riwayat Cicilan"}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <div>
            <label
              htmlFor="import-excel-file"
              className="block text-sm font-semibold text-neutral-900 mb-2"
            >
              Unggah File Excel (
              {activeTab === "kontrak" ? "Kontrak Jual Beli" : "Riwayat Cicilan"})
            </label>
            <div className="relative">
              <input
                type="file"
                id="import-excel-file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                disabled={uploading}
                className="block w-full text-sm text-neutral-900 file:mr-4 file:py-1.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-navy-600 file:text-white hover:file:bg-navy-700"
              />
            </div>
            {errorMsg && (
              <div className="text-[#ef4444] text-sm mt-2">{errorMsg}</div>
            )}
            <p className="text-neutral-500 text-xs mt-1">
              Format yang didukung: .xlsx, .xls
            </p>
          </div>

          <div className="flex gap-2 mt-4 pt-2 justify-end">
            <button
              type="button"
              onClick={onHide}
              disabled={uploading}
              className="px-4 py-2 font-semibold border border-neutral-300 bg-white text-neutral-700 rounded-md hover:bg-neutral-50 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!file || uploading}
              className="px-4 py-2 font-semibold bg-navy-600 text-white rounded-md hover:bg-navy-700 transition-colors focus:outline-none focus:ring-2 focus:ring-navy-600 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none inline-flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <div
                    className="relative h-4 w-4"
                    role="status"
                    aria-hidden="true"
                  >
                    <div className="animate-spin absolute h-4 w-4 rounded-full border-b-2 border-navy-600"></div>
                  </div>
                  Memproses...
                </>
              ) : (
                `Import ${activeTab === "kontrak" ? "Kontrak" : "Cicilan"}`
              )}
            </button>
          </div>
        </form>
      </div>
    </TailwindModal>
  );
};

export default ImportExcelModal;
