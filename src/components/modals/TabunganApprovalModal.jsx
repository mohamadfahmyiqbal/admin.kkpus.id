import { useState, useEffect } from "react";
import { User, Coins, Calendar, Check, X, WarningCircle } from "phosphor-react";
import Swal from "sweetalert2";
import approvalService from "../../utils/api/UApproval";
import ApprovalPlaceholder from "../ui/ApprovalPlaceholder";
import TailwindModal from "../ui/TailwindModal";

const TabunganApprovalModal = ({
  show,
  onHide,
  transaction,
  formatRp,
  viewOnly = false,
}) => {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!show) {
      setNote("");
    }
  }, [show]);

  const currentUser = (() => {
    try {
      const stored = localStorage.getItem("userData");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) return parsed;
      }
    } catch (e) {
      // Ignore JSON parse errors for invalid stored data
    }
    return null;
  })();

  const currentRoleName =
    transaction?.currentStep?.verifierRole?.role_name ||
    transaction?.currentStep?.step_name ||
    "";

  const finalStatus =
    transaction?.status?.toUpperCase() ||
    transaction?.final_status?.toUpperCase() ||
    "";

  const isApproved =
    finalStatus === "APPROVED" || finalStatus === "DISETUJUI";
  const isRejected =
    finalStatus === "REJECTED" || finalStatus === "DITOLAK";

  const canApprove =
    !viewOnly &&
    (() => {
      if (isApproved || isRejected) return false;
      // Fail-closed: jika role/user tidak diketahui, tolak (bukan izinkan).
      if (!currentRoleName) return false;
      if (!currentUser) return false;

      const target = currentRoleName.toLowerCase();
      const userRole =
        typeof currentUser.role === "string" ? currentUser.role.toLowerCase() : "";
      const userRoles = Array.isArray(currentUser.roles)
        ? currentUser.roles.map((r) => (typeof r === "string" ? r.toLowerCase() : (r.role_name || "").toLowerCase()))
        : [];
      const userRoleAssignments = Array.isArray(currentUser.roleAssignments)
        ? currentUser.roleAssignments.map((r) => (r.role?.role_name || r.role_name || "").toLowerCase())
        : [];

    // Pencocokan role: eksak untuk role bersih (seperti "Pengawas"/"pengawas"),
    // serta tangani fallback step_name (seperti "Review Pengawas" → "Pengawas").
    // Ini mencegah butang hilang apabila currentRoleName turun ke step_name.
    const allRoles = [userRole, ...userRoles, ...userRoleAssignments].filter(Boolean);
    return allRoles.some((r) =>
      r === target || target.includes(r) || r.includes(target),
    );
    })();

  if (!transaction) return null;

  const formatAmount = (val) => {
    if (val == null) return "Rp 0";
    const num = Number(val);
    if (isNaN(num)) return val;
    if (formatRp) {
      try {
        return formatRp(num);
      } catch {
        // Ignore format errors, fall through to default formatter
      }
    }
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const handleApprove = async () => {
    setLoading(true);
    try {
      Swal.fire({
        title: "Memproses...",
        text: "Sedang menyetujui pengajuan Tabungan",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const payload = {
        action: "approve",
        notes: note || "Disetujui",
      };

      const res = await approvalService.processTabunganApproval(
        transaction.id || transaction.saving_target_id,
        payload
      );

      if (res.data?.success || res.status === 200) {
        Swal.fire("Berhasil!", "Pengajuan Tabungan Berhasil Disetujui!", "success").then(() => {
          onHide();
          window.location.reload();
        });
      } else {
        Swal.fire("Gagal", res.data?.message || "Gagal memproses persetujuan.", "error");
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan sistem",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      Swal.fire({
        title: "Memproses...",
        text: "Sedang menolak pengajuan Tabungan",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const res = await approvalService.processTabunganApproval(
        transaction.id || transaction.saving_target_id,
        { action: "reject", notes: note || "Ditolak" }
      );

      if (res.data?.success || res.status === 200) {
        Swal.fire("Berhasil!", "Pengajuan Tabungan Ditolak!", "success").then(() => {
          onHide();
          window.location.reload();
        });
      } else {
        Swal.fire("Gagal", res.data?.message || "Gagal memproses penolakan.", "error");
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan sistem",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="md" className="rounded-xl shadow-lg">
      <div className="px-4 pt-4 pb-2 flex justify-between items-center">
        <div className="flex items-center gap-3 font-bold text-neutral-900">
          <div className="bg-warning/10 p-2 rounded-xl flex items-center justify-center text-warning">
            <Coins size={24} weight="fill" aria-hidden="true" />
          </div>
          Persetujuan Tabungan
        </div>
        <button
          type="button"
          onClick={onHide}
          className="p-2 rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          <X size={20} weight="fill" aria-hidden="true" />
        </button>
      </div>

      <div className="px-4 pt-3 pb-4">
        <div className="bg-warning/10 p-4 rounded-xl mb-4 relative overflow-hidden border border-warning/20">
          <div className="relative z-10 text-center">
            <p
              className="text-warning text-xs uppercase font-bold opacity-80 mb-1 tracking-[1px]"
            >
              Target Tabungan
            </p>
            <h2 className="text-headline-md font-black text-warning mb-0 tracking-[-0.5px]">
              {formatAmount(transaction.target_amount || transaction.amount_requested)}
            </h2>
          </div>
          <Coins
            size={100}
            className="absolute right-[-15px] bottom-[-15px] text-warning/5 rotate-[-10deg]"
            weight="fill"
            aria-hidden="true"
          />
        </div>

        <div className="mb-4">
          <h6 className="text-body-lg font-bold text-neutral-900 mb-3 flex items-center gap-2">
            <WarningCircle size={18} className="text-neutral-500" aria-hidden="true" />
            Informasi Pengajuan
          </h6>
          <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-sm">
            <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
              <div className="flex items-center gap-3">
                <div className="bg-neutral-100 p-2 rounded-full w-[36px] h-[36px] flex items-center justify-center text-neutral-500">
                  <User size={18} weight="fill" aria-hidden="true" />
                </div>
                <span className="text-neutral-500 text-sm font-medium">Nama Anggota</span>
              </div>
              <div className="text-right">
                <p className="mb-0 font-bold text-neutral-900 text-sm">
                  {transaction.member_name || transaction.member || transaction.name}
                </p>
                <span className="text-neutral-500 text-sm block">
                  ID: {transaction.member_id?.substring(0, 8) || transaction.id?.substring(0, 8)}
                </span>
              </div>
            </div>

            <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
              <div className="flex items-center gap-3">
                <div className="bg-neutral-100 p-2 rounded-full w-[36px] h-[36px] flex items-center justify-center text-neutral-500">
                  <Coins size={18} weight="fill" aria-hidden="true" />
                </div>
                <span className="text-neutral-500 text-sm font-medium">Kategori Tabungan</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-neutral-900 text-sm block">
                  {transaction.category || transaction.item || transaction.item_name || "Tidak ada"}
                </span>
              </div>
            </div>

            <div className="px-4 py-3 flex justify-between items-center border-none bg-transparent">
              <div className="flex items-center gap-3">
                <div className="bg-neutral-100 p-2 rounded-full w-[36px] h-[36px] flex items-center justify-center text-neutral-500">
                  <Calendar size={18} weight="fill" aria-hidden="true" />
                </div>
                <span className="text-neutral-500 text-sm font-medium">Durasi Target</span>
              </div>
              <div className="text-right">
                <span className="bg-info/10 text-info font-bold px-3 py-2 rounded-full text-sm">
                  {transaction.term_months || transaction.tenure || "-"} Bulan
                </span>
                <span className="text-neutral-500 text-sm block mt-1">
                  Min. {formatAmount(transaction.min_monthly_deposit || transaction.monthly_installment || 0)}/bln
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h6 className="text-body-lg font-bold text-neutral-900 mb-3 flex items-center gap-2">
            <Coins size={18} className="text-neutral-500" aria-hidden="true" />
            Tindakan Persetujuan
          </h6>
          <div className="border border-neutral-200 rounded-xl bg-white shadow-sm p-4">
            <div className="text-center mb-4">
              <h6 className="text-body-md font-bold text-neutral-500 mb-2 uppercase tracking-[1.5px]">
                Alur Persetujuan
              </h6>
              <div className="mx-auto rounded-full w-[40px] h-[3] bg-neutral-300" />
            </div>

            <div className="relative mb-3 mt-2">
              <div
                className="absolute hidden md:block top-[28px] left-10 right-10 h-[2px] bg-neutral-200 z-0"
              />
              <div className="relative z-10 w-full flex justify-between items-start">
                {(transaction?.flow?.steps?.length > 0
                  ? [...transaction.flow.steps].sort((a, b) => a.step_order - b.step_order)
                  : [
                      { role: { role_name: "Pengawas" }, step_order: 1 },
                      { role: { role_name: "Ketua" }, step_order: 2 },
                      { role: { role_name: "Bendahara" }, step_order: 3 },
                    ]
                ).map((s, idx) => {
                  const roleName = s.verifierRole?.role_name || s.role?.role_name || `Langkah ${s.step_order}`;
                  const isStepApproved = isApproved || (transaction?.currentStep?.step_order > s.step_order && !isRejected);
                  let isStepRejected = false;
                  if (isRejected) {
                    if (transaction?.currentStep?.step_order === s.step_order || idx === 0) {
                      isStepRejected = true;
                    } else if (transaction?.currentStep?.step_order < s.step_order) {
                      isStepRejected = false;
                    }
                  }

                  const noteText =
                    transaction?.approvals?.find(
                      (a) => (a.approver_role || a.step?.verifierRole?.role_name)?.toLowerCase() === roleName?.toLowerCase()
                    )?.note ||
                    transaction?.approvalChain?.find((a) => a.role?.toLowerCase() === roleName?.toLowerCase())?.note;

                  return (
                    <ApprovalPlaceholder
                      key={s.id || s.step_id || idx}
                      role={roleName}
                      isApproved={isStepApproved}
                      isRejected={isStepRejected}
                      note={noteText}
                    />
                  );
                })}
              </div>
            </div>

            <div className="text-center mt-3 pt-3 border-t">
              <span className="text-neutral-500 text-sm font-medium block">
                Tahap Saat Ini:{" "}
                <span className="font-bold text-navy-600">
                  {transaction?.currentStep?.step_name || "Menunggu Persetujuan"}
                </span>
              </span>
            </div>
          </div>
        </div>

        {canApprove && (
          <div className="animate-fade-in border-t pt-4 mt-2">
            <label htmlFor="tabungan-note" className="text-sm font-bold text-neutral-500 mb-2 flex items-center gap-1 block">
              Catatan (Opsional)
            </label>
            <textarea
              id="tabungan-note"
              aria-label="Tambahkan catatan persetujuan di sini"
              rows={3}
              placeholder="Tambahkan catatan persetujuan di sini..."
              className="block w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm focus:ring-2 focus:ring-navy-500 transition-colors resize-none"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="px-4 pb-4 pt-1">
        <div className="w-full flex flex-col md:flex-row gap-2">
          {canApprove ? (
            <>
              <button
                type="button"
                onClick={handleReject}
                disabled={loading}
                className="flex-1 font-bold py-2 rounded-xl flex items-center justify-center gap-2 border border-danger text-danger hover:bg-danger/50 disabled:opacity-60 transition-colors"
              >
                {loading ? "Memproses..." : (
                  <>
                    <X size={18} weight="fill" aria-hidden="true" />
                    Tolak
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={loading}
                className="flex-1 font-bold py-2 rounded-xl flex items-center justify-center gap-2 bg-success text-white shadow-sm hover:bg-success/90 disabled:opacity-60 transition-colors"
              >
                {loading ? "Memproses..." : (
                  <>
                    <Check size={18} weight="fill" aria-hidden="true" />
                    Terima & Lanjutkan
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onHide}
              className="w-full font-bold py-2 rounded-xl border border-neutral-200 text-neutral-500 bg-white hover:bg-neutral-50 transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </TailwindModal>
  );
};

export default TabunganApprovalModal;
