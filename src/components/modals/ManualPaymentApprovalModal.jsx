import { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  FileImage,
  FilePdf,
  Eye,
  ArrowSquareOut,
  DownloadSimple,
  User,
  CalendarBlank,
  Wallet,
} from "phosphor-react";
import TailwindModal from "../ui/TailwindModal";
import Swal from "sweetalert2";
import billingService from "../../utils/api/UBilling";
import api from "../../utils/api/common";
import { toProtectedFileRequestPath } from "../../utils/helpers";

const spinner = (size = "w-4 h-4") => (
  <svg
    className={`${size} text-current animate-spin`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const ManualPaymentApprovalModal = ({ show, onHide, transaction, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [adminNote, setAdminNote] = useState("");
  const [showFullProof, setShowFullProof] = useState(false);
  const [blobUrl, setBlobUrl] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [, setFileError] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Mendukung berbagai penamaan properti bukti transfer dari berbagai controller/model
  const rawProofCandidate =
    transaction?.proof_of_transfer ||
    transaction?.transfer_proof ||
    transaction?.proof_url ||
    transaction?.transfer_proof_path ||
    transaction?.proof ||
    transaction?.file ||
    transaction?.payment_proof ||
    transaction?.receipt_url ||
    (transaction?.payment && (transaction.payment.proof_of_transfer || transaction.payment.proof_url || transaction.payment.transfer_proof)) ||
    (transaction?.dp_payment && (transaction.dp_payment.proof_of_transfer || transaction.dp_payment.proof_url));

  // Fungsi untuk mengekstrak path string jika data berwujud array atau JSON string
  const resolveProofPath = (val) => {
    if (!val) return null;
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed) && parsed.length > 0) return resolveProofPath(parsed[0]);
        } catch (e) { /* ignore */ }
      }
      if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
        try {
          const parsed = JSON.parse(trimmed);
          return (
            parsed.url ||
            parsed.path ||
            parsed.proof_of_transfer ||
            parsed.file ||
            parsed.filename ||
            null
          );
        } catch (e) { /* ignore */ }
      }
      return trimmed;
    }
    if (Array.isArray(val) && val.length > 0) {
      return resolveProofPath(val[0]);
    }
    if (typeof val === "object") {
      return val.url || val.path || val.proof_of_transfer || val.file || val.filename || null;
    }
    return String(val);
  };

  const rawProof = resolveProofPath(rawProofCandidate);

  // Path relatif terhadap baseURL `/api` (mis. "/files/uploads/...") agar
  // permintaan membawa header Authorization dari interceptor axios.
  const getFullUrl = (path) => {
    if (!path || typeof path !== "string") return null;
    const cleanPath = path.replace(/\\/g, "/").trim();
    if (
      cleanPath.startsWith("http://") ||
      cleanPath.startsWith("https://") ||
      cleanPath.startsWith("data:") ||
      cleanPath.startsWith("blob:")
    ) {
      return cleanPath;
    }
    return toProtectedFileRequestPath(cleanPath);
  };

  const proofUrl = getFullUrl(rawProof);

  // Deteksi apakah dokumen bukti berformat PDF
  const isPdf = Boolean(
    rawProof &&
      (cleanPathWithoutQuery(String(rawProof)).toLowerCase().endsWith(".pdf") ||
        String(rawProof).toLowerCase().includes(".pdf?") ||
        String(rawProof).toLowerCase().startsWith("data:application/pdf") ||
        transaction.mimetype === "application/pdf" ||
        transaction.proof_mime === "application/pdf" ||
        transaction.file_type === "application/pdf" ||
        transaction.content_type === "application/pdf")
  );

  function cleanPathWithoutQuery(str) {
    return str.split("?")[0].split("#")[0];
  }

  // Ambil file via axios blob agar terhindar dari error CSP "frame-ancestors 'self'" pada iframe
  useEffect(() => {
    let activeBlob = null;
    if (show && proofUrl) {
      setFileLoading(true);
      setFileError(false);
      setImageError(false);

      if (proofUrl.startsWith("data:") || proofUrl.startsWith("blob:")) {
        setBlobUrl(proofUrl);
        setFileLoading(false);
        return;
      }

      api
        .get(proofUrl, { responseType: "blob" })
        .then((res) => {
          activeBlob = URL.createObjectURL(res.data);
          setBlobUrl(activeBlob);
        })
        .catch(() => {
          /* console.error: "Gagal mengambil berkas bukti via blob" */
          setFileError(true);
        })
        .finally(() => {
          setFileLoading(false);
        });
    } else {
      setBlobUrl(null);
      setFileLoading(false);
      setFileError(false);
      setImageError(false);
    }

    return () => {
      if (activeBlob) URL.revokeObjectURL(activeBlob);
    };
  }, [show, proofUrl]);

  const handleAction = async (action) => {
    const isApprove = action === "APPROVE";
    const confirm = await Swal.fire({
      title: isApprove ? "Setujui Pembayaran?" : "Tolak Pembayaran?",
      text: isApprove
        ? `Apakah Anda yakin ingin memverifikasi setoran sebesar ${transaction.amount}? Saldo dan pembukuan kas akan langsung diperbarui.`
        : "Pastikan Anda memberikan alasan penolakan pada catatan admin.",
      icon: isApprove ? "question" : "warning",
      showCancelButton: true,
      confirmButtonText: isApprove ? "Ya, Setujui" : "Ya, Tolak",
      cancelButtonText: "Batal",
      confirmButtonColor: isApprove ? "#10b981" : "#ef4444",
    });

    if (!confirm.isConfirmed) return;

    setLoading(true);
    try {
      const res = await billingService.verifyManualPayment({
        transaction_id: transaction.id || transaction.transaction_id,
        action,
        admin_note: adminNote || (isApprove ? "Diverifikasi oleh Bendahara" : "Bukti transfer tidak valid"),
      });

      if (res.data?.status || res.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: `Pembayaran berhasil ${isApprove ? "disetujui" : "ditolak"}.`,
        });
        if (onSuccess) onSuccess();
        onHide();
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal memproses verifikasi.",
        });
      }
    } catch (_err) {
      /* console.error: err */
      Swal.fire({
        icon: "error",
        title: "Error",
        text: _err.response?.data?.message || "Terjadi kesalahan sistem.",
      });
    } finally {
      setLoading(false);
    }
  };

  const activeDisplayUrl = blobUrl || proofUrl;

  if (!transaction) return null;

  return (
    <>
      <TailwindModal show={show} onHide={onHide} size="lg" className="border-none shadow-lg">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
          <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
            <div className="bg-emerald-50 p-2 rounded-lg flex items-center justify-center">
              <CheckCircle size={22} weight="fill" aria-hidden="true" />
            </div>
            Verifikasi Setoran Pembayaran Manual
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
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sisi Kiri: Bukti Transfer (Image / PDF) */}
            <div className="lg:col-span-5 text-center">
              <div className="flex justify-between items-center mb-2 text-xs">
                <span className="text-neutral-500">Bukti Transfer Anggota:</span>
                {isPdf && (
                  <span className="inline-block px-2 py-0.5 rounded-full bg-danger/10 text-[10px] font-bold text-danger uppercase tracking-tighter">
                    Dokumen PDF
                  </span>
                )}
              </div>
              {proofUrl ? (
                fileLoading ? (
                  <div className="border border-neutral-200 rounded-xl p-3 bg-surface-50 flex flex-col items-center justify-center shadow-sm min-h-[280px]">
                    {spinner("w-5 h-5 text-info")}
                    <span className="text-xs text-neutral-500 mt-2">Memuat dokumen bukti...</span>
                  </div>
                ) : isPdf ? (
                  /* Tampilan jika dokumen PDF */
                  <div className="border border-neutral-200 rounded-xl p-3 bg-surface-50 flex flex-col justify-between relative shadow-sm min-h-[280px]">
                    <div
                      className="w-full rounded-lg overflow-hidden border bg-white relative cursor-pointer"
                      style={{ height: "200px" }}
                      onClick={() => setShowFullProof(true)}
                      title="Klik untuk perbesar / lihat PDF penuh"
                    >
                      {blobUrl ? (
                        <iframe
                          src={blobUrl}
                          title="Preview Bukti PDF"
                          className="w-full h-full border-none"
                          style={{ pointerEvents: "none" }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-surface-50 text-danger">
                          <FilePdf size={48} weight="fill" aria-hidden="true" />
                          <span className="text-sm mt-2 font-bold">Dokumen PDF</span>
                        </div>
                      )}
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center bg-black/25 backdrop-blur text-white"
                        style={{ backdropFilter: "blur(1px)" }}
                      >
                        <Eye size={28} weight="bold" aria-hidden="true" />
                        <span className="text-sm font-bold mt-1">Klik untuk Lihat PDF</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between w-full mt-2 px-1">
                      <div className="flex items-center gap-1 text-xs font-bold text-danger">
                        <FilePdf size={18} weight="fill" aria-hidden="true" /> Dokumen PDF
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => setShowFullProof(true)}
                          className="border border-info text-info py-1 px-2 rounded-md text-xs flex items-center gap-1 hover:bg-info/10 transition-colors"
                        >
                          <Eye size={14} aria-hidden="true" /> Lihat
                        </button>
                        <a
                          href={activeDisplayUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-neutral-300 text-neutral-700 py-1 px-2 rounded-md text-xs flex items-center gap-1 hover:bg-neutral-100 transition-colors"
                        >
                          <ArrowSquareOut size={14} aria-hidden="true" /> Buka Tab
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Tampilan jika dokumen Gambar (JPG, PNG, WEBP, dll) */
                  <div
                    className="border border-neutral-200 rounded-xl p-2 bg-surface-50 flex flex-col items-center justify-center overflow-hidden relative shadow-sm min-h-[280px]"
                  >
                    <div
                      className="w-full flex flex-col items-center justify-center"
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowFullProof(true)}
                      title="Klik untuk perbesar gambar"
                    >
                      {imageError ? (
                        <div className="py-4 text-center text-neutral-500">
                          <FileImage size={40} className="text-neutral-400 opacity-50 mb-2" aria-hidden="true" />
                          <p className="text-xs mt-1 text-danger">Gambar tidak dapat dimuat langsung.</p>
                          <a
                            href={activeDisplayUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs border border-info text-info px-2 py-1 mt-1 rounded-md inline-flex items-center gap-1 hover:bg-info/10 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ArrowSquareOut size={13} className="mr-1" aria-hidden="true" /> Coba Buka Link Gambar
                          </a>
                        </div>
                      ) : (
                        <img
                          src={activeDisplayUrl}
                          alt="Bukti Transfer"
                          className="w-full max-w-full h-auto rounded-xl shadow-sm"
                          style={{ maxHeight: "230px", objectFit: "contain" }}
                          onError={() => setImageError(true)}
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between w-full mt-2 px-2">
                      <div
                        className="text-info text-xs font-medium flex items-center gap-1 cursor-pointer"
                        onClick={() => setShowFullProof(true)}
                      >
                        <FileImage size={16} aria-hidden="true" /> Klik untuk perbesar
                      </div>
                      <a
                        href={activeDisplayUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border border-neutral-300 text-neutral-700 py-1 px-2 rounded-md text-xs flex items-center gap-1 hover:bg-neutral-100 transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ArrowSquareOut size={14} aria-hidden="true" /> Tab Baru
                      </a>
                    </div>
                  </div>
                )
              ) : (
                <div className="border border-neutral-200 rounded-xl p-4 bg-surface-50 text-neutral-500 text-xs text-center min-h-[260px] flex flex-col items-center justify-center py-10">
                  <FileImage size={40} className="text-neutral-400 opacity-50 mb-2" aria-hidden="true" />
                  <span>Bukti transfer tidak tersedia</span>
                </div>
              )}
            </div>

            {/* Sisi Kanan: Detail Transaksi */}
            <div className="lg:col-span-7">
              <div className="bg-surface-50 p-3 rounded-xl mb-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-neutral-500">Status</span>
                  <span className="inline-block px-3 py-1 rounded-full bg-warning/10 text-[10px] font-bold text-neutral-800 uppercase tracking-tighter">
                    Menunggu Verifikasi Bendahara
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-neutral-500">Kategori / Item</span>
                  <span className="font-bold text-neutral-900 text-xs text-right">{transaction.item || transaction.tx_category}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-neutral-500">Total Setoran</span>
                  <span className="font-bold text-lg text-emerald-600">{transaction.amount}</span>
                </div>
              </div>

              <div className="border border-neutral-200 rounded-xl p-3 bg-white mb-3 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <User size={16} className="text-info" aria-hidden="true" />
                  <span className="text-xs text-neutral-500">Nama Anggota:</span>
                  <span className="ml-auto font-semibold text-neutral-900 text-xs">{transaction.name}</span>
                </div>
                {transaction.sender_bank && (
                  <div className="flex items-center gap-2 mb-2">
                    <Wallet size={16} className="text-info" aria-hidden="true" />
                    <span className="text-xs text-neutral-500">Bank Pengirim:</span>
                    <span className="ml-auto font-semibold text-neutral-900 text-xs">
                      {transaction.sender_bank} ({transaction.sender_account_no || "-"})
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <CalendarBlank size={16} className="text-info" aria-hidden="true" />
                  <span className="text-xs text-neutral-500">Waktu Unggah:</span>
                  <span className="ml-auto font-semibold text-neutral-900 text-xs">
                    {transaction.date ? new Date(transaction.date).toLocaleString("id-ID") : "-"}
                  </span>
                </div>
              </div>

              <div className="mb-2">
                <label htmlFor="manual-payment-note" className="text-xs font-bold text-neutral-500 block mb-1">
                  Catatan Bendahara (Opsional)
                </label>
                <textarea
                  id="manual-payment-note"
                  aria-label="Tambahkan catatan atau alasan jika ditolak"
                  rows={2}
                  placeholder="Tambahkan catatan atau alasan jika ditolak..."
                  className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-2 focus:border-info focus:ring-1 focus:ring-info outline-none transition-colors"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-200 pt-3 px-4 pb-4">
          <div className="w-full flex gap-2">
            <button
              type="button"
              onClick={() => handleAction("REJECT")}
              disabled={loading}
              className="flex-1 font-bold py-2 rounded-xl flex items-center justify-center gap-1 border border-danger text-danger hover:bg-danger/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? spinner() : <><XCircle size={18} aria-hidden="true" /> Tolak</>}
            </button>
            <button
              type="button"
              onClick={() => handleAction("APPROVE")}
              disabled={loading}
              className="flex-1 font-bold py-2 rounded-xl flex items-center justify-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? spinner() : <><CheckCircle size={18} aria-hidden="true" /> Setujui &amp; Bukukan</>}
            </button>
          </div>
        </div>
      </TailwindModal>

      {/* Modal Preview Gambar / PDF Penuh */}
      <TailwindModal show={showFullProof} onHide={() => setShowFullProof(false)} size={isPdf ? "xl" : "lg"} className="p-0 border-none shadow-lg">
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2">
          <div className="flex items-center gap-2">
            {isPdf ? (
              <>
                <FilePdf size={22} className="text-danger" weight="fill" aria-hidden="true" />
                <span className="font-semibold text-neutral-900 text-sm">Bukti Transfer (Dokumen PDF)</span>
              </>
            ) : (
              <>
                <FileImage size={22} className="text-info" weight="fill" aria-hidden="true" />
                <span className="font-semibold text-neutral-900 text-sm">Bukti Transfer Asli (Gambar)</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1">
            <a
              href={activeDisplayUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs border border-info text-info px-2 py-1 rounded-md inline-flex items-center gap-1 hover:bg-info/10 transition-colors"
            >
              <ArrowSquareOut size={16} aria-hidden="true" /> Buka di Tab Baru
            </a>
            <a
              href={activeDisplayUrl}
              download={`bukti-transfer-${transaction.id || "transaksi"}.${isPdf ? "pdf" : "jpg"}`}
              className="text-xs border border-neutral-300 text-neutral-700 px-2 py-1 rounded-md inline-flex items-center gap-1 hover:bg-neutral-100 transition-colors"
            >
              <DownloadSimple size={16} aria-hidden="true" /> Unduh
            </a>
          </div>
        </div>
        <div className="p-0 text-center bg-neutral-900 flex items-center justify-center relative min-h-[75vh]">
          {isPdf ? (
            <iframe
              src={activeDisplayUrl}
              title="Bukti Transfer PDF Penuh"
              className="w-full border-none"
              style={{ height: "80vh" }}
            />
          ) : (
            <div className="p-2 w-full flex justify-center items-center">
              <img
                src={activeDisplayUrl}
                alt="Bukti Transfer Penuh"
                className="w-full max-w-full h-auto rounded-lg"
                style={{ maxHeight: "80vh", objectFit: "contain" }}
                onError={() => setImageError(true)}
              />
            </div>
          )}
        </div>
      </TailwindModal>
    </>
  );
};

export default ManualPaymentApprovalModal;
