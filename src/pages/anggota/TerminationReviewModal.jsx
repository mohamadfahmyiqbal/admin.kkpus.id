import { useState, useEffect } from "react";
import TailwindModal from "../../components/ui/TailwindModal";
import { UserMinus } from "phosphor-react";
import Swal from "sweetalert2";
import TerminationMemberInfoSection from "./components/TerminationMemberInfoSection";
import TerminationReasonSection from "./components/TerminationReasonSection";
import TerminationFinancialSummarySection from "./components/TerminationFinancialSummarySection";
import TerminationApprovalWorkflowSection from "./components/TerminationApprovalWorkflowSection";

function TerminationReviewModal({
  show,
  onHide,
  data,
  onApprove,
  onReject,
  processing,
}) {
  const [note, setNote] = useState("");
  const [transferProof, setTransferProof] = useState(null);

  useEffect(() => {
    if (show) {
      setNote("");
      setTransferProof(null);
    }
  }, [show]);

  const currentUser = (() => {
    try {
      const stored = localStorage.getItem("userData");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed) return parsed;
      }
    } catch (e) { /* ignore */ }
    return null;
  })();

  if (!data) return null;

  const {
    termination_id,
    reason,
    supporting_document_path,
    currentStep,
    member,
  } = data || {};

  const financialSummary = member?.financial_summary || {};

  const formatRp = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const targetRole = currentStep?.verifierRole?.role_name || currentStep?.step_name || "";
  const finalStatus = data?.final_status?.toUpperCase() || data?.status?.toUpperCase() || "";
  const isApproved = finalStatus === "APPROVED" || finalStatus === "DISETUJUI";
  const isRejected = finalStatus === "REJECTED" || finalStatus === "DITOLAK";

  const canApprove = (() => {
    if (isApproved || isRejected) return false;
    if (!targetRole) return true;
    if (!currentUser) return true;

    const target = targetRole.toLowerCase();
    const userRole = typeof currentUser.role === "string" ? currentUser.role.toLowerCase() : "";
    const userRoles = Array.isArray(currentUser.roles)
      ? currentUser.roles.map((r) => (typeof r === "string" ? r.toLowerCase() : (r.role_name || "").toLowerCase()))
      : [];
    const userRoleAssignments = Array.isArray(currentUser.roleAssignments)
      ? currentUser.roleAssignments.map((r) => (r.role?.role_name || r.role_name || "").toLowerCase())
      : [];
    const userFullName = typeof currentUser.full_name === "string" ? currentUser.full_name.toLowerCase() : "";

    const allRoles = [userRole, ...userRoles, ...userRoleAssignments, userFullName].filter(Boolean);

    return allRoles.some((r) => r.includes(target) || target.includes(r));
  })();

  const isBendaharaStep = targetRole?.toLowerCase().includes("bendahara") && canApprove;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire("Error", "Ukuran file maksimal 5MB", "error");
        e.target.value = "";
        setTransferProof(null);
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setTransferProof(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setTransferProof(null);
    }
  };

  const handleApproveClick = () => {
    if (isBendaharaStep && !transferProof) {
      Swal.fire("Perhatian", "Bukti transfer wajib diupload oleh Bendahara!", "warning");
      return;
    }
    onApprove(termination_id, currentStep?.step_id, note, transferProof);
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="xl">
      <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-red-100 text-red-500">
            <UserMinus size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-bold text-neutral-900 text-sm leading-tight">Review Berhenti Keanggotaan</h2>
            <div className="text-neutral-500 font-normal text-xs">
              ID: {termination_id?.substring(0, 8)}...
            </div>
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
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Kolom Kiri: Informasi Anggota & Alasan Berhenti */}
          <div className="w-full lg:w-7/12">
            <TerminationMemberInfoSection data={data} />
            <TerminationReasonSection
              reason={reason}
              supportingDocumentPath={supporting_document_path}
            />
          </div>

          {/* Kolom Kanan: Ringkasan Hak & Kewajiban Finansial & Timeline Approval */}
          <div className="w-full lg:w-5/12">
            <TerminationFinancialSummarySection
              financialSummary={financialSummary}
              formatRp={formatRp}
            />
            <TerminationApprovalWorkflowSection
              data={data}
              currentStep={currentStep}
              note={note}
              setNote={setNote}
              isBendaharaStep={isBendaharaStep}
              handleFileChange={handleFileChange}
              canApprove={canApprove}
              isApproved={isApproved}
              isRejected={isRejected}
              onApproveClick={handleApproveClick}
              onReject={onReject}
              onHide={onHide}
              processing={processing}
              terminationId={termination_id}
            />
          </div>
        </div>
      </div>
    </TailwindModal>
  );
}

export default TerminationReviewModal;