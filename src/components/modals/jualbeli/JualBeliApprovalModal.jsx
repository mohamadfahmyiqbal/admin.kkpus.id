import React from "react";
import { Modal } from "react-bootstrap";
import JualBeliModalHeader from "./jualbeli/JualBeliModalHeader";
import JualBeliNominalHeader from "./jualbeli/JualBeliNominalHeader";
import JualBeliInfoCard from "./jualbeli/JualBeliInfoCard";
import JualBeliDPProofCard from "./jualbeli/JualBeliDPProofCard";
import JualBeliApprovalFlow from "./jualbeli/JualBeliApprovalFlow";
import ApprovalActionForm from "./jualbeli/ApprovalActionForm";
import JualBeliModalFooter from "./jualbeli/JualBeliModalFooter";
import { useJualBeliApproval } from "./jualbeli/hooks/useJualBeliApproval";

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
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="md"
      contentClassName="border-0 rounded-4 shadow-xl"
    >
      <JualBeliModalHeader />
      <Modal.Body className="pt-3 px-4 pb-4">
        <JualBeliInfoCard />
        <JualBeliDPProofCard />
        <JualBeliApprovalFlow />
        <ApprovalActionForm
          transaction={transaction}
          formatRp={formatRp}
          onSubmit={approval.onSubmit}
          onCancel={approval.onCancel}
          isLoading={approval.isLoading}
          error={approval.error}
        />
        <JualBeliModalFooter
          onApprove={approval.onApprove}
          onReject={approval.onReject}
        />
      </Modal.Body>
    </Modal>
  );
};

export default React.memo(JualBeliApprovalModal);