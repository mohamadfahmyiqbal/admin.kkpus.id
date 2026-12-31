import { useState, useEffect, useRef } from "react";
import { CheckCircle, XCircle, Money } from "phosphor-react";
import TailwindModal from "../ui/TailwindModal";
import Swal from "sweetalert2";
import WithdrawalInfoCard from "./withdrawal/WithdrawalInfoCard";
import WithdrawalApprovalFlow from "./withdrawal/WithdrawalApprovalFlow";
import WithdrawalTransferUpload from "./withdrawal/WithdrawalTransferUpload";

export const WithdrawalApprovalModal = ({
  show,
  onHide,
  transaction,
  formatRupiah,
  isTreasurer,
  approvalApi,
  onSuccess,
}) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [note, setNote] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!show) {
      setFile(null);
      setPreview(null);
      setNote("");
    }
  }, [show]);

  // Focus management for accessibility
  const firstFocusableRef = useRef(null);

  useEffect(() => {
    if (show && firstFocusableRef.current) {
      firstFocusableRef.current.focus();
    }
  }, [show]);

  if (!transaction) return null;

  const currentUser = (() => {
    try {
      const stored = localStorage.getItem("userData");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) return parsed;
      }
    } catch (e) {
      /* ignore */
    }
    return null;
  })();

  const currentRoleName =
    transaction.currentStep?.verifierRole?.role_name ||
    transaction.currentStep?.step_name ||
    transaction.current_step_role ||
    "";
  const finalStatus = (
    transaction.final_status ||
    transaction.status ||
    ""
  ).toUpperCase();

  const isApprovedFinal = [
    "APPROVED",
    "DISETUJUI",
    "READY_TO_PAY",
    "PENDING_EXTERNAL",
    "DISBURSED",
    "SELESAI",
    "COMPLETED",
  ].includes(finalStatus);

  const isRejectedFinal = ["REJECTED", "DITOLAK"].includes(finalStatus);

  const canApprove = (() => {
    if (isApprovedFinal || isRejectedFinal) return false;
    // Fail-closed: jika role/user tidak diketahui, tolak (bukan izinkan).
    if (!currentRoleName) return false;
    if (!currentUser) return false;

    const target = currentRoleName.toLowerCase();
    const userRole =
      typeof currentUser.role === "string"
        ? currentUser.role.toLowerCase()
        : "";
    const userRoles = Array.isArray(currentUser.roles)
      ? currentUser.roles.map((r) =>
          typeof r === "string"
            ? r.toLowerCase()
            : (r.role_name || "").toLowerCase(),
        )
      : [];
    const userRoleAssignments = Array.isArray(currentUser.roleAssignments)
      ? currentUser.roleAssignments.map((r) =>
          (r.role?.role_name || r.role_name || "").toLowerCase(),
        )
      : [];

    // Pencocokan role: eksak untuk role bersih (seperti "Pengawas"/"pengawas"),
    // serta tangani fallback step_name (seperti "Review Pengawas" → "Pengawas").
    // Ini mencegah butang hilang apabila currentRoleName turun ke step_name.
    const allRoles = [userRole, ...userRoles, ...userRoleAssignments].filter(
      Boolean,
    );
    return allRoles.some((r) =>
      r === target || target.includes(r) || r.includes(target),
    );
  })();

  const isCurrentStepTreasurer =
    currentRoleName.toLowerCase().includes("bendahara") || isTreasurer;

  const formatAmount = () => {
    if (!transaction || transaction.amount == null) return "Rp 0";
    const amt = transaction.amount;
    if (typeof amt === "string" && amt.toLowerCase().includes("rp")) return amt;
    const num = parseFloat(amt);
    return isNaN(num)
      ? amt
      : formatRupiah
        ? formatRupiah(num)
        : `Rp ${num.toLocaleString("id-ID")}`;
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      if (f.size > 2 * 1024 * 1024) {
        Swal.fire(
          "Peringatan",
          "Ukuran file bukti transfer maksimal 2MB!",
          "warning",
        );
        return;
      }
      setFile(f);
      if (f.type.startsWith("image/")) {
        setPreview(URL.createObjectURL(f));
      } else if (f.type === "application/pdf") {
        setPreview("pdf");
      } else {
        Swal.fire(
          "Peringatan",
          "Hanya format JPG, PNG, atau PDF yang didukung!",
          "warning",
        );
        setFile(null);
      }
    }
  };

  const fileToBase64 = (fileObj) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(fileObj);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
    });

  const handleAction = async (actionType) => {
    if (
      actionType === "approve" &&
      isCurrentStepTreasurer &&
      !file &&
      !transaction.transfer_proof
    ) {
      Swal.fire(
        "Peringatan",
        "Bendahara wajib mengunggah bukti transfer sebelum menyetujui!",
        "warning",
      );
      return;
    }

    setProcessing(true);
    try {
      Swal.fire({
        title: "Memproses...",
        text: `Sedang memproses ${actionType === "approve" ? "persetujuan" : "penolakan"} pencairan`,
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      let transferProofBase64 = null;
      if (file) {
        transferProofBase64 = await fileToBase64(file);
      }

      const payload = {
        action: actionType,
        notes: note || (actionType === "approve" ? "Disetujui" : "Ditolak"),
      };
      if (transferProofBase64) {
        payload.transfer_proof = transferProofBase64;
      }

      const res = await approvalApi(transaction.id, payload);

      if (res.data?.success || res.status === 200) {
        Swal.fire(
          "Berhasil!",
          `Pencairan berhasil di${actionType === "approve" ? "setujui" : "tolak"}!`,
          "success",
        ).then(() => {
          onHide();
          if (onSuccess) onSuccess();
        });
      } else {
        Swal.fire(
          "Gagal",
          res.data?.message || "Gagal memproses permohonan.",
          "error",
        );
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Terjadi kesalahan sistem",
        "error",
      );
    } finally {
      setProcessing(false);
    }
  };

  const rawSteps =
    transaction.flow?.steps?.length > 0
      ? [...transaction.flow.steps].sort((a, b) => a.step_order - b.step_order)
      : [
          { role: { role_name: "Pengawas" }, step_order: 1 },
          { role: { role_name: "Ketua" }, step_order: 2 },
          { role: { role_name: "Bendahara" }, step_order: 3 },
        ];

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" className="shadow-2xl border-none">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h2 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
          <CheckCircle size={28} className="text-blue-600" weight="fill" aria-hidden="true" />
          Detail & Approval Pencairan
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
        {/* Nominal Card */}
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl mb-4 relative overflow-hidden">
          <div className="relative z-1 text-center">
            <p
              className="text-blue-600 text-xs mb-1 font-bold uppercase tracking-widest"
            >
              Nominal Pencairan
            </p>
            <h2 className="font-bold text-blue-600 mb-0">{formatAmount()}</h2>
          </div>
          <Money
            size={90}
            className="absolute text-blue-500/20"
            style={{ right: -15, bottom: -15 }}
            weight="fill"
            aria-hidden="true"
          />
        </div>

        {/* Informasi Pengajuan Lengkap */}
        <WithdrawalInfoCard
          transaction={transaction}
          isApprovedFinal={isApprovedFinal}
          isRejectedFinal={isRejectedFinal}
        />

        {/* Alur & Step Approval */}
        <WithdrawalApprovalFlow
          rawSteps={rawSteps}
          transaction={transaction}
          isApprovedFinal={isApprovedFinal}
          isRejectedFinal={isRejectedFinal}
          currentRoleName={currentRoleName}
        />

        {/* Upload Bukti Transfer jika giliran Bendahara */}
        {isCurrentStepTreasurer && canApprove && (
          <WithdrawalTransferUpload
            file={file}
            preview={preview}
            onFileChange={handleFileChange}
          />
        )}

        {/* Input Catatan jika ada hak approve */}
        {canApprove && (
          <div className="border-t pt-3">
            <div className="mb-2">
              <label
                htmlFor="withdrawal-note"
                className="text-xs font-bold text-neutral-500 block"
              >
                Catatan Persetujuan / Penolakan (Opsional)
              </label>
              <textarea
                id="withdrawal-note"
                aria-label="Tambahkan catatan persetujuan atau alasan"
                rows={2}
                placeholder="Tambahkan catatan persetujuan atau alasan..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-neutral-200 px-4 pb-4 pt-3">
        <div className="w-full flex flex-col md:flex-row gap-2">
          {canApprove ? (
            <>
              <button
                ref={firstFocusableRef}
                type="button"
                onClick={() => handleAction("reject")}
                disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 border border-danger text-danger font-bold py-2 rounded-xl hover:bg-danger/10 disabled:opacity-60 transition-colors"
              >
                {processing ? "Memproses..." : (
                  <>
                    <XCircle size={18} aria-hidden="true" /> Tolak
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleAction("approve")}
                disabled={processing}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-2 rounded-xl shadow-sm hover:bg-emerald-600 disabled:opacity-60 transition-colors"
              >
                {processing ? "Memproses..." : (
                  <>
                    <CheckCircle size={18} weight="bold" aria-hidden="true" />
                    {isCurrentStepTreasurer
                      ? "Kirim & Setujui"
                      : "Terima & Lanjutkan"}
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              ref={firstFocusableRef}
              type="button"
              onClick={onHide}
              className="flex-1 flex items-center justify-center gap-2 border border-neutral-300 text-neutral-700 font-bold py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 disabled:opacity-60 transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </TailwindModal>
  );
};

export default WithdrawalApprovalModal;
