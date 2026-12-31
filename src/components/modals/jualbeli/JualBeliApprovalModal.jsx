import React from "react";
import JualBeliModalHeader from "./jualbeli/JualBeliModalHeader";
import JualBeliInfoCard from "./jualbeli/JualBeliInfoCard";
import JualBeliDPProofCard from "./jualbeli/JualBeliDPProofCard";
import JualBeliApprovalFlow from "./jualbeli/JualBeliApprovalFlow";
import ApprovalActionForm from "./jualbeli/ApprovalActionForm";
import JualBeliModalFooter from "./jualbeli/JualBeliModalFooter";
import { useJualBeliApproval } from "./jualbeli/hooks/useJualBeliApproval";
import TailwindModal from "../../ui/TailwindModal";

const JualBeliApprovalModal = ({
  show,
  onHide,
  transaction,
  formatRp,
  viewOnly = false,
}) => {
  const approval = useJualBeliApproval({
    transaction,
    show,
    onHide,
    formatRp,
    viewOnly,
  });

  if (!transaction) return null;

  return (
    <TailwindModal
      show={show}
      onHide={onHide}
      size="md"
      className="rounded-2xl shadow-xl border-none"
    >
      <div className="border-b border-neutral-200 px-4 pt-4 pb-2 flex items-center justify-between">
        <h2 className="font-bold text-neutral-900 flex items-center gap-3">
          <span />
          Persetujuan Jual Beli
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
      <div className="pt-3 px-4 pb-4 flex-1 overflow-y-auto">
        <JualBeliInfoCard
          transaction={transaction}
          formatCurrency={approval.formatCurrency}
          isPelunasan={approval.isPelunasan}
        />

        {approval.hasDownPayment && (
          <JualBeliDPProofCard
            downPayment={approval.downPayment}
            hasUploadedDP={approval.hasUploadedDP}
            dpProofUrl={approval.dpProofUrl}
            dpPayment={transaction.dp_payment}
            formatCurrency={approval.formatCurrency}
            isBendaharaStep={approval.isBendaharaStep}
          />
        )}

        <JualBeliApprovalFlow
          transaction={transaction}
          isApproved={approval.isApproved}
          isRejected={approval.isRejected}
        />

        {approval.canApprove && (
          <ApprovalActionForm
            verifierRole={approval.verifierRole}
            isPelunasan={approval.isPelunasan}
            operationalCost={approval.operationalCost}
            setOperationalCost={approval.setOperationalCost}
            discount={approval.discount}
            setDiscount={approval.setDiscount}
            notes={approval.notes}
            setNotes={approval.setNotes}
          />
        )}
      </div>

      <div className="border-t border-neutral-200 px-4 pb-4 pt-1 flex gap-2 flex-col md:flex-row">
        {approval.canApprove ? (
          <>
            <button
              className="flex-grow font-bold py-2 rounded-xl flex items-center justify-center border-red-500 text-red-600 hover:bg-red-50 transition-colors"
              onClick={approval.handleReject}
              disabled={approval.loading}
            >
              {approval.loading ? (
                <span className="animate-spin mr-2 block w-4 h-4 border-2 border-current rounded-full text-red-600" />
              ) : (
                <>
                  <span className="mr-2" aria-hidden="true" /> Tolak
                </>
              )}
            </button>
            <button
              className="flex-grow font-bold py-2 rounded-xl flex items-center justify-center border-none shadow-sm text-white bg-green-600 hover:bg-green-700 transition-colors disabled:opacity-60"
              onClick={approval.handleApprove}
              disabled={approval.loading}
            >
              {approval.loading ? (
                <span className="animate-spin mr-2 block w-4 h-4 border-2 border-current rounded-full text-white" />
              ) : (
                <>
                  <span className="mr-2" aria-hidden="true" /> Terima & Lanjutkan
                </>
              )}
            </button>
          </>
        ) : (
          <button
            className="w-full font-bold py-2 rounded-xl border text-neutral-500 transition-all bg-white hover:bg-neutral-100"
            onClick={onHide}
          >
            Tutup
          </button>
        )}
      </div>
    </TailwindModal>
  );
};

export default React.memo(JualBeliApprovalModal);
