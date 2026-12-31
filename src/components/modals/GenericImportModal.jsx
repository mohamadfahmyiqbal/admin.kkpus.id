import React, { useState, useEffect, useRef } from "react";
import { UploadSimple, DownloadSimple, Money, Receipt, Coins } from "phosphor-react";
import TailwindModal from "../ui/TailwindModal";
import Swal from "sweetalert2";
import api from "../../utils/api/common";
import { showImportFailureSwal } from "../../utils/helpers/importSwal";

/**
 * Definisi tab import simpanan.
 * type  : nilai kolom "Jenis Simpanan" yang dikirim ke backend (db.Savings.savings_type)
 * tabKey: key tab + nilai query ?type= pada endpoint template
 */
export const SIMPANAN_IMPORT_TABS = [
  {
    tabKey: "POKOK",
    type: "POKOK",
    label: "Simpanan Pokok",
    shortLabel: "Pokok",
    icon: Money,
    variant: "primary",
    description:
      "Simpanan pokok adalah setoran awal yang dibayarkan anggota satu kali saat pertama kali mendaftar sebagai anggota koperasi.",
    notes: [
      "Nominal Simpanan Pokok umumnya bersifat tetap sesuai ketentuan koperasi.",
      "Data yang diimpor langsung berstatus Selesai (COMPLETED) karena merupakan data historis.",
    ],
  },
  {
    tabKey: "WAJIB",
    type: "WAJIB",
    label: "Simpanan Wajib",
    shortLabel: "Wajib",
    icon: Receipt,
    variant: "warning",
    description:
      "Simpanan wajib adalah setoran rutin berkala (biasanya bulanan) yang wajib dibayarkan setiap anggota selama keanggotaan.",
    notes: [
      "Gunakan satu baris untuk setiap periode setoran (contoh: Januari 2026, Februari 2026).",
      "Keterangan dapat diisi label periode agar mudah ditelusuri di laporan.",
    ],
  },
  {
    tabKey: "SUKARELA",
    type: "SUKARELA",
    label: "Simpanan Sukarela",
    shortLabel: "Sukarela",
    icon: Coins,
    variant: "info",
    description:
      "Simpanan sukarela adalah setoran tambahan yang besifat opsional dan jumlahnya ditentukan sendiri oleh anggota.",
    notes: [
      "Cocok untuk memasukkan riwayat setoran sukarela anggota secara historis.",
      "Pastikan nominal sesuai dengan bukti setoran anggota.",
    ],
  },
];

const VARIANT_MAP = {
  primary: "blue",
  warning: "warning",
  info: "info",
  danger: "danger",
  success: "success",
};

const GenericImportModal = ({
  show,
  onHide,
  onSuccess,
  title = "Import Data Simpanan Anggota",
  templateEndpoint = "/savings/template-import",
  importEndpoint = "/savings/import",
  templateFileName = "Template_Import_Simpanan.xlsx",
  instructionNotes = [],
  tabs = SIMPANAN_IMPORT_TABS,
}) => {
  const [activeTab, setActiveTab] = useState(tabs[0]?.tabKey || "");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [tabCounts, setTabCounts] = useState({});
  const fileInputRef = useRef(null);

  const activeConfig = tabs.find((t) => t.tabKey === activeTab) || tabs[0];

  // Reset state setiap kali modal dibuka / ditutup
  useEffect(() => {
    if (show) {
      setActiveTab(tabs[0]?.tabKey || "");
      setFile(null);
      setErrorMsg("");
      setTabCounts({});
    }
  }, [show, tabs]);

  // Reset input file & pesan error saat berpindah tab
  const handleTabChange = (key) => {
    setActiveTab(key);
    setFile(null);
    setErrorMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const buildTemplateUrl = (config) => {
    const base = templateEndpoint.startsWith("/") ? templateEndpoint : `/${templateEndpoint}`;
    return `${base}?type=${encodeURIComponent(config.tabKey)}`;
  };

  const handleDownloadTemplate = async () => {
    if (!activeConfig) return;
    setDownloading(true);
    try {
      const response = await api.get(buildTemplateUrl(activeConfig), {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        templateFileName.replace(/\.xlsx$/i, "") + `_${activeConfig.tabKey}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback: buka langsung via browser (membantu saat CORS/blob bermasalah)
      const apiOrigin =
        import.meta.env.VITE_API_ORIGIN ||
        (import.meta.env.PROD ? "https://api.kkpus.id" : "https://localhost:3445");
      window.location.href = `${apiOrigin}/api${buildTemplateUrl(activeConfig)}`;
    } finally {
      setDownloading(false);
    }
  };

  const handleFileChange = (e) => {
    setErrorMsg("");
    const selected = e.target.files[0];
    if (!selected) return;

    const isValid =
      [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
      ].includes(selected.type) ||
      selected.name.toLowerCase().endsWith(".xlsx") ||
      selected.name.toLowerCase().endsWith(".xls");

    if (!isValid) {
      setErrorMsg("Harap pilih file Excel yang valid (.xlsx atau .xls)");
      setFile(null);
      e.target.value = null;
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !activeConfig) {
      setErrorMsg("Pilih file Excel terlebih dahulu.");
      return;
    }

    setUploading(true);
    setErrorMsg("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("savings_type", activeConfig.type);
    formData.append("jenis_simpanan", activeConfig.type);

    try {
      const res = await api.post(importEndpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.success) {
        const {
          totalImported = 0,
          totalFailed = 0,
          errors = [],
        } = res.data.data || {};

        setTabCounts((prev) => ({
          ...prev,
          [activeConfig.tabKey]: { imported: totalImported, failed: totalFailed },
        }));

        // Ada baris gagal -> tampilkan daftar data yang gagal di popup Swal.
        if (errors.length > 0 || totalFailed > 0) {
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          await showImportFailureSwal({
            errors,
            totalFailed,
            totalImported,
            label: activeConfig.label,
            filename: `Data_Gagal_Import_${activeConfig.type}`,
          });
          onSuccess?.({ type: activeConfig.type, totalImported, totalFailed });
          onHide();
          return;
        }

        const detailsHtml = `
          <div style="text-align:left;">
            <p class="mb-1">Jenis Simpanan: <b>${activeConfig.label}</b></p>
            <p class="mb-1">Berhasil diimpor: <b style="color:#198754;">${totalImported}</b> data</p>
            <p class="mb-1">Gagal / Dilewati: <b style="color:#dc3545;">${totalFailed}</b> data</p>
          </div>
        `;

        Swal.fire({
          icon: totalImported > 0 ? "success" : "warning",
          title: totalImported > 0 ? "Import Selesai" : "Import Gagal Diproses",
          html: detailsHtml,
          confirmButtonColor: "#28a745",
        }).then(() => {
          setFile(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
          onSuccess?.({ type: activeConfig.type, totalImported, totalFailed });
          onHide();
        });
      } else {
        setErrorMsg(res.data?.message || "Gagal mengimpor file Excel.");
      }
    } catch {
      const rawMsg = "Terjadi kesalahan saat mengunggah file.";
      setErrorMsg(String(rawMsg).replace(/[&<>"']/g, (c) => {
        switch (c) {
          case "&": return "&amp;";
          case "<": return "&lt;";
          case ">": return "&gt;";
          case '"': return "&quot;";
          case "'": return "&#39;";
          default: return c;
        }
      }));
    } finally {
      setUploading(false);
    }
  };

  if (!activeConfig) return null;

  const ActiveIcon = activeConfig.icon;
  const variantColor = VARIANT_MAP[activeConfig.variant] ?? "blue";

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" className="shadow-2xl border-none">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h2 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
          <div className="bg-blue-500/10 p-2 rounded-lg flex">
            <UploadSimple size={20} weight="bold" className="text-blue-600" aria-hidden="true" />
          </div>
          {title}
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
        {/* Tabs jenis simpanan */}
        <div className="global-tabs-wrapper mb-3" style={{ overflowX: "auto" }}>
          <div className="flex flex-wrap gap-1 bg-neutral-100 p-1 rounded-xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const count = tabCounts[tab.tabKey];
              const active = activeTab === tab.tabKey;
              const color = VARIANT_MAP[tab.variant] ?? "blue";
              return (
                <button
                  key={tab.tabKey}
                  type="button"
                  onClick={() => handleTabChange(tab.tabKey)}
                  aria-pressed={active}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? `bg-${color}-500 text-white`
                      : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                  }`}
                >
                  <Icon size={16} weight="bold" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {count ? (
                    <span className="bg-success text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                      {count.imported}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          {tabs.map((tab) => {
            if (activeTab !== tab.tabKey) return null;
            const Icon = tab.icon;
            const color = VARIANT_MAP[tab.variant] ?? "blue";
            return (
              <div
                key={tab.tabKey}
                className={`flex gap-3 items-start rounded-xl p-3 mb-3 border border-${color}-200/50 bg-${color}-500/10 text-${color}-600`}
              >
                <div className="flex-1">
                  <strong className="flex items-center gap-2 mb-1 block text-sm">
                    <Icon size={16} weight="fill" aria-hidden="true" />
                    {tab.label}
                  </strong>
                  {tab.description && (
                    <p className="mb-2 text-sm leading-relaxed" style={{ opacity: 0.9 }}>
                      {tab.description}
                    </p>
                  )}
                  <strong className="block text-xs mb-1 text-neutral-700">
                    Petunjuk Import:
                  </strong>
                  <ol className="mb-0 mt-2 pl-4 text-xs list-disc text-neutral-600 space-y-1">
                    <li>
                      Unduh template Excel <b>{tab.label}</b> di bawah (kolom Jenis
                      Simpanan sudah terisi otomatis).
                    </li>
                    {instructionNotes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                    {(tab.notes || []).map((note, idx) => (
                      <li key={`note-${idx}`}>{note}</li>
                    ))}
                    <li>Unggah file Excel yang sudah diisi ke formulir di bawah ini.</li>
                  </ol>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    disabled={downloading}
                    className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60 border border-${color}-500/50 text-${color}-600 hover:bg-${color}-500/10`}
                  >
                    {downloading ? (
                      "Mengunduh..."
                    ) : (
                      <>
                        <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                        Unduh Template {tab.shortLabel}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-2">
          <div className="mb-3">
            <label
              htmlFor="generic-import-file"
              className="text-xs font-bold text-neutral-500 mb-2 block flex items-center gap-2"
            >
              <ActiveIcon size={15} weight="bold" aria-hidden="true" />
              Unggah File Excel — {activeConfig.label} (.xlsx / .xls)
            </label>
            <input
              ref={fileInputRef}
              id="generic-import-file"
              type="file"
              accept=".xlsx, .xls"
              onChange={handleFileChange}
              disabled={uploading}
              className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
            />
            {file && (
              <p className="text-neutral-500 text-xs mt-1">
                File dipilih: <b>{file.name}</b> ({(file.size / 1024).toFixed(1)} KB)
              </p>
            )}
            {errorMsg && <p className="text-danger text-xs mt-2">{errorMsg}</p>}
            <p className="text-neutral-500 text-xs mt-2">
              Format yang didukung: Microsoft Excel (.xlsx, .xls). Data pada tab{" "}
              {activeConfig.label} akan disimpan sebagai jenis simpanan{" "}
              <b>{activeConfig.type}</b>.
            </p>
          </div>

          <div className="w-full flex flex-col md:flex-row gap-2 mt-6">
            <button
              type="button"
              onClick={onHide}
              disabled={uploading}
              className="flex-1 md:flex-1 flex items-center justify-center gap-2 px-4 font-semibold border border-neutral-300 text-neutral-700 rounded-xl bg-neutral-100 hover:bg-neutral-200 disabled:opacity-60 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!file || uploading}
              className={`flex-1 md:flex-1 flex items-center justify-center gap-2 px-4 font-semibold rounded-xl py-2 transition-colors disabled:opacity-60 ${
                variantColor === "blue"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : `bg-${variantColor} text-white hover:opacity-90`
              }`}
            >
              {uploading ? (
                "Mengimpor..."
              ) : (
                `Import ${activeConfig.shortLabel}`
              )}
            </button>
          </div>
        </form>
      </div>
    </TailwindModal>
  );
};

export default React.memo(GenericImportModal);
