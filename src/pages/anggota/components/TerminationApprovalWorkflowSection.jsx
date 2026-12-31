import { Check, X } from "phosphor-react";
import ApprovalPlaceholder from "../../../components/ui/ApprovalPlaceholder";

const Spinner = ({ className = "" }) => (
  <div
    className={`w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin ${className}`}
    role="status"
    aria-hidden="true"
  />
);

const TerminationApprovalWorkflowSection = ({
  data,
  currentStep,
  note,
  setNote,
  isBendaharaStep,
  handleFileChange,
  canApprove,
  isApproved,
  isRejected,
  onApproveClick,
  onReject,
  onHide,
  processing,
  terminationId,
}) => {
  const steps =
    data?.flow?.steps?.length > 0
      ? [...data.flow.steps].sort((a, b) => a.step_order - b.step_order)
      : [
          { verifierRole: { role_name: "Pengawas" }, step_order: 1 },
          { verifierRole: { role_name: "Ketua" }, step_order: 2 },
          { verifierRole: { role_name: "Bendahara" }, step_order: 3 },
        ];

  return (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">4. Persetujuan</h6>
      <div className="border rounded-xl shadow-sm p-4 mb-2 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        <div className="text-center mb-4">
          <h6 className="font-bold text-xs uppercase tracking-wider mb-1 text-neutral-500" style={{ letterSpacing: "2px" }}>
            Alur Persetujuan
          </h6>
          <div className="mx-auto w-8 h-[2px] bg-neutral-300 dark:bg-neutral-600" />
        </div>

        <div className="relative mb-5 mt-2">
          <div
            className="absolute hidden md:block"
            style={{
              top: "32px",
              left: "15%",
              right: "15%",
              height: "2px",
              background: "linear-gradient(90deg, #e2e8f0 0%, #e2e8f0 100%)",
              zIndex: 0,
            }}
          />
          <div className="flex justify-between items-start relative z-10 w-full">
            {steps.map((step, idx) => {
              const roleName = step.verifierRole?.role_name || `Langkah ${step.step_order}`;
              const isStepApproved =
                isApproved || (currentStep?.step_order > step.step_order && !isRejected);
              const isStepRejected = isRejected && currentStep?.step_order === step.step_order;
              const approvalItem = data?.approvals?.find(
                (a) => a.approval_step_id === (step.approval_step_id || step.id)
              );
              const approvalNote = approvalItem ? approvalItem.note : undefined;

              return (
                <ApprovalPlaceholder
                  key={step.id || step.step_id || idx}
                  role={roleName}
                  isApproved={isStepApproved || (approvalItem && approvalItem.decision === "APPROVED")}
                  isRejected={isStepRejected || (approvalItem && approvalItem.decision === "REJECTED")}
                  note={approvalNote}
                />
              );
            })}
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-2">
            <label htmlFor="termination-note" className="text-xs font-bold text-neutral-900 block mb-1">
              Catatan / Pesan
            </label>
            <textarea
              id="termination-note"
              aria-label="Tambahkan catatan persetujuan atau penolakan"
              rows={3}
              placeholder="Tambahkan catatan persetujuan atau penolakan..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-navy-500 outline-none transition-colors"
            />
          </div>
          {isBendaharaStep && (
            <div className="mt-3">
              <label htmlFor="termination-transfer-proof" className="text-xs font-bold text-red-600 block mb-1">
                Bukti Transfer (Wajib)
              </label>
              <input
                type="file"
                id="termination-transfer-proof"
                accept="image/jpeg,image/png,image/jpg,application/pdf"
                onChange={handleFileChange}
                className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
              />
              <p className="mt-1 text-xs text-neutral-500">Format: JPG, PNG, atau PDF. Maksimal 5MB.</p>
            </div>
          )}
        </div>

        <div className="mt-4 border-t pt-4 border-neutral-200 dark:border-neutral-700">
          <span className="text-neutral-500 text-xs font-medium block mb-3 text-center">
            Tahap Verifikasi Saat Ini:{" "}
            <span className="font-bold text-navy-500">
              {currentStep?.step_name || "Menunggu Persetujuan"}
            </span>
          </span>
          <div className="w-full flex flex-col md:flex-row">
            {canApprove ? (
              <>
                <div className="w-full md:w-1/2 md:pr-1 mb-2 md:mb-0">
                  <button
                    type="button"
                    className="w-full font-bold py-2 rounded-lg flex items-center justify-center border border-red-500 text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                    onClick={() => onReject(terminationId, currentStep?.step_id, note)}
                    disabled={processing}
                  >
                    {processing ? (
                      <Spinner />
                    ) : (
                      <>
                        <X className="me-2 w-4 h-4" aria-hidden="true" />
                        Tolak
                      </>
                    )}
                  </button>
                </div>
                <div className="w-full md:w-1/2 md:pl-1">
                  <button
                    type="button"
                    className="w-full font-bold py-2 rounded-lg flex items-center justify-center bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-colors"
                    onClick={onApproveClick}
                    disabled={processing}
                  >
                    {processing ? (
                      <Spinner />
                    ) : (
                      <>
                        <Check className="me-2 w-4 h-4" aria-hidden="true" />
                        Terima & Lanjutkan
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full">
                <button
                  type="button"
                  className="w-full font-bold py-2 rounded-lg border text-neutral-500 transition-all disabled:opacity-50 disabled:pointer-events-none"
                  onClick={onHide}
                >
                  Tutup
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TerminationApprovalWorkflowSection;