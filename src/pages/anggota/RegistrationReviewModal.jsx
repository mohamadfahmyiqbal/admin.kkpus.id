import { useState, useEffect } from "react";
import TailwindModal from "../../components/ui/TailwindModal";
import { User } from "phosphor-react";
import MemberIdentitySection from "./components/MemberIdentitySection";
import MemberPaymentProofSection from "./components/MemberPaymentProofSection";
import MemberDetailsSection from "./components/MemberDetailsSection";
import MemberApprovalWorkflowSection from "./components/MemberApprovalWorkflowSection";

function RegistrationReviewModal({
  show,
  onHide,
  data,
  onApprove,
  onReject,
  processing,
}) {
  const [note, setNote] = useState("");

  useEffect(() => {
    if (show) setNote("");
  }, [show]);

  const currentUser = (() => {
    try {
      const stored = localStorage.getItem("userData");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && (parsed.role || parsed.roleAssignments || parsed.full_name)) {
          return parsed;
        }
      }
    } catch (e) { /* ignore */ }
    return null;
  })();

  if (!data) return null;

  const { registration_id, full_name, currentStep } = data || {};
  // Gunakan registration_id jika ada, segera fallback ke data.id untuk non-manual registration
  const registrationId = registration_id || data?.id;
  const targetRole = currentStep?.verifierRole?.role_name || "";
  const finalStatus = data?.final_status?.toUpperCase() || "";
  const isApproved = finalStatus === "APPROVED" || finalStatus === "DISETUJUI";
  const isRejected = finalStatus === "REJECTED" || finalStatus === "DITOLAK";

  // Cek konfirmasi transaksi pembayaran simpanan pokok & wajib
  const transactionsList = Array.isArray(data.member?.transactions)
    ? data.member.transactions
    : Array.isArray(data.transactions)
    ? data.transactions
    : [];

  const pendingPayment =
    transactionsList.find(
      (t) =>
        (t.status === "PENDING_VERIFICATION" || t.status === "PENDING" || t.proof_of_transfer || t.proof_url || t.transfer_proof) &&
        (t.tx_category === "MEMBER_REGISTRATION" || !t.tx_category)
    ) ||
    transactionsList.find((t) => t.status === "PENDING_VERIFICATION" || t.status === "PENDING") ||
    transactionsList.find((t) => t.proof_of_transfer || t.proof_url || t.transfer_proof) ||
    transactionsList[0] ||
    data.payment ||
    (data.proof_of_transfer || data.proof_url || data.transfer_proof ? data : null) ||
    null;

  const hasUploadedPayment = !!(
    pendingPayment &&
    (pendingPayment.proof_of_transfer || pendingPayment.proof_url || pendingPayment.transfer_proof)
  );

  const isBendaharaStep = targetRole.toLowerCase().includes("bendahara");

  const canApprove = (() => {
    if (isApproved || isRejected) return false;
    if (!targetRole) return true;
    if (!currentUser) return true;

    const target = targetRole.toLowerCase();
    const userRole = typeof currentUser.role === "string" ? currentUser.role.toLowerCase() : "";
    const userRoleAssignments = Array.isArray(currentUser.roleAssignments)
      ? currentUser.roleAssignments.map((r) => (r.role?.role_name || r.role_name || "").toLowerCase())
      : [];
    const userRoles = Array.isArray(currentUser.roles)
      ? currentUser.roles.map((r) => (typeof r === "string" ? r : r.role_name || "").toLowerCase())
      : [];
    const userFullName = typeof currentUser.full_name === "string" ? currentUser.full_name.toLowerCase() : "";

    const hasMatchingRole =
      userRole.includes(target) ||
      target.includes(userRole) ||
      userRoleAssignments.some((r) => r.includes(target) || target.includes(r)) ||
      userRoles.some((r) => r.includes(target) || target.includes(r)) ||
      userFullName.includes(target);

    if (!hasMatchingRole) return false;

    // Jika giliran Bendahara, anggota WAJIB sudah konfirmasi & upload bukti pembayaran
    if (isBendaharaStep && !hasUploadedPayment) {
      return false;
    }

    return true;
  })();

  const wrappedOnApprove = onApprove ? ((id, stepId, notes) => onApprove(registrationId, stepId, notes)) : undefined;
  const wrappedOnReject = onReject ? ((id, stepId, notes) => onReject(registrationId, stepId, notes)) : undefined;

  return (
    <TailwindModal show={show} onHide={onHide} size="lg">
      <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-navy-100 text-navy-500">
            <User size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-bold text-neutral-900 text-sm leading-tight">Review Pendaftaran Anggota</h2>
            <div className="text-neutral-500 font-normal text-xs">Registration ID: {registrationId}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>

      <div className="pt-4 px-4 pb-4 flex-1 overflow-y-auto">
        {/* 1. Identitas & Berkas KTP/Swafoto */}
        <MemberIdentitySection data={data} />

        {/* 2. Informasi Pembayaran & Bukti Transfer */}
        <MemberPaymentProofSection
          pendingPayment={pendingPayment}
          fullName={full_name}
        />

        {/* 3 - 5. Informasi Akun, Pekerjaan & Bank */}
        <MemberDetailsSection data={data} />

        {/* 6. Timeline Approval & Aksi Persetujuan */}
        <MemberApprovalWorkflowSection
          data={data}
          currentStep={currentStep}
          note={note}
          setNote={setNote}
          isBendaharaStep={isBendaharaStep}
          hasUploadedPayment={hasUploadedPayment}
          canApprove={canApprove}
          isApproved={isApproved}
          isRejected={isRejected}
          onApprove={wrappedOnApprove}
          onReject={wrappedOnReject}
          onHide={onHide}
          processing={processing}
        />
      </div>
    </TailwindModal>
  );
}

export default RegistrationReviewModal;