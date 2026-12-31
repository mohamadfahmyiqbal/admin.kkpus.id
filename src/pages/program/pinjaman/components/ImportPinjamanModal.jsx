import { useState } from "react";
import { UploadSimple, DownloadSimple, Coins, Receipt } from "phosphor-react";
import Swal from "sweetalert2";
import programService from "../../../../utils/api/UProgram";
import { showImportFailureSwal } from "../../../../utils/helpers/importSwal";
import TailwindModal from "../../../../components/ui/TailwindModal";

const ImportPinjamanModal = ({ show, onHide, onSuccess }) => {
  const [activeTab, setActiveTab] = useState("master"); // "master" | "transaksi"
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTabChange = (k) => {
    setActiveTab(k);
    setFile(null);
    setErrorMsg("");
  };

  const getTemplateDownloadUrl = () => {
    const apiOrigin =
      import.meta.env.VITE_API_ORIGIN ||
      (import.meta.env.VITE_API_URL
        ? new URL(import.meta.env.VITE_API_URL).origin
        : window.location.origin);

    return activeTab === "transaksi"
      ? `${apiOrigin}/api/program/pinjaman/template-import-transaksi`
      : `${apiOrigin}/api/program/pinjaman/template-import`;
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
        res = await programService.importTransaksiPinjaman(formData);
      } else {
        res = await programService.importPinjaman(formData);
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
                ? "Transaksi Cicilan Pinjaman"
                : "Data Pinjaman",
            filename: `Data_Gagal_Import_Pinjaman_${activeTab}`,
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
              : "Import Pinjaman Selesai",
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

  const pillClass = (active) =>
    `rounded-full py-2 font-semibold flex items-center justify-center gap-2 text-xs whitespace-nowrap transition-colors ${active ? "bg-navy-600 text-white" : "bg-white text-neutral-600 hover:bg-neutral-200 border border-neutral-300"}`;

  return (
    <TailwindModal show={show} onHide={onHide} size="xl">
      <div className="px-6 py-4 border-b border-neutral-200 flex justify-between items-start">
        <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
          <div className="bg-navy-100 p-1.5 rounded">
            <UploadSimple size={20} weight="bold" className="text-navy-600" aria-hidden="true" />
          </div>
          Import Data Pinjaman
        </h2>
        <button
          type="button"
          className="text-neutral-400 hover:text-neutral-600 focus:outline-none"
          onClick={onHide}
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>

      <div className="px-6 pb-4 pt-2">
        {/* Nav Tabs Pemilihan Tipe Import */}
        <div
          className="global-tabs-wrapper mb-3"
          style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}
        >
          <div
            className="flex items-center gap-1 bg-neutral-100 p-1 rounded-full flex-nowrap"
            style={{ minWidth: "max-content", width: "100%" }}
          >
            <button
              role="tab"
              aria-selected={activeTab === "master"}
              onClick={() => handleTabChange("master")}
              className={pillClass(activeTab === "master")}
            >
              <Coins size={18} aria-hidden="true" />
              1. Import Data Pinjaman (Kontrak)
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "transaksi"}
              onClick={() => handleTabChange("transaksi")}
              className={pillClass(activeTab === "transaksi")}
            >
              <Receipt size={18} aria-hidden="true" />
              2. Import Data Transaksi (Cicilan)
            </button>
          </div>
        </div>

        <div
          className="flex gap-3 items-start border border-blue-200 bg-blue-50 text-navy-700 rounded-md p-3"
        >
            <div className="w-full">
            <strong>
              Langkah-langkah{" "}
              {activeTab === "master"
                ? "Import Data Pinjaman"
                : "Import Data Transaksi Cicilan"}
              :
            </strong>
            <ol className="mb-0 mt-2 pl-3 small list-disc">
              <li>Unduh template Excel yang telah disediakan di bawah.</li>
              {activeTab === "master" ? (
                <>
                  <li>
                    Isi data pengajuan pinjaman (No. Anggota, Nama Pinjaman,
                    Jumlah, DP, Margin, Tenor, Tanggal Pengajuan, Status, dan
                    Metode Pencairan).
                  </li>
                  <li>
                    Pilih <strong>Status</strong>: <code>APPROVED</code>{" "}
                    (pinjaman aktif berjalan), <code>COMPLETED</code> (lunas),
                    atau <code>PENDING</code>.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Isi nomor anggota, nama pinjaman, nomor cicilan ke-berapa,
                    nominal bayar, dan tanggal pembayaran.
                  </li>
                  <li>
                    Pilih <strong>Status</strong>: <code>PAID</code> (sudah
                    dibayar / lunas) atau <code>UNPAID</code>.
                  </li>
                </>
              )}
              <li>Unggah file Excel yang sudah diisi ke form di bawah.</li>
            </ol>
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-2 font-semibold border border-navy-600 text-navy-600 hover:bg-navy-50 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-navy-600/30"
              onClick={() => {
                window.location.href = getTemplateDownloadUrl();
              }}
            >
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Unduh Template{" "}
              {activeTab === "master"
                ? "Data Pinjaman"
                : "Transaksi Cicilan Pinjaman"}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <div className="mb-3">
            <label className="block font-semibold text-xs mb-2 text-neutral-900">
              Unggah File Excel (
              {activeTab === "master"
                ? "Data Pinjaman"
                : "Data Transaksi Cicilan"}
              )
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                disabled={loading}
                className="block w-full text-sm text-neutral-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-400 cursor-pointer disabled:opacity-50 focus:outline-none"
              />
            </div>
            {errorMsg && (
              <p className="text-danger text-xs mt-2">{errorMsg}</p>
            )}
            <p className="text-neutral-500 text-xs">
              Format yang didukung: .xlsx, .xls
            </p>
          </div>

          <div className="flex gap-2 mt-4 pt-2 justify-end">
            <button
              type="button"
              onClick={onHide}
              disabled={loading}
              className="px-4 py-2 font-medium border border-neutral-300 text-neutral-600 rounded-md disabled:opacity-50 disabled:pointer-events-none hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!file || loading}
              className="px-4 py-2 font-medium bg-navy-600 text-white hover:bg-navy-700 rounded-md disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-navy-600/30 inline-flex items-center gap-2"
            >
              {loading ? (
                <span className="inline-flex items-center gap-1">
                  Memproses...
                </span>
              ) : (
                `Import ${activeTab === "master" ? "Data Pinjaman" : "Data Transaksi"}`
              )}
            </button>
          </div>
        </form>
      </div>
    </TailwindModal>
  );
};

export default ImportPinjamanModal;
