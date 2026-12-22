import React from 'react';
import { Form } from "react-bootstrap";

const JualBeliActionForm = ({
  verifierRole,
  isPelunasan,
  operationalCost,
  setOperationalCost,
  discount,
  setDiscount,
  notes,
  setNotes,
}) => {
  const isTreasurer = verifierRole?.toLowerCase() === "bendahara";

  return (
    <div className="animate-fade-in border-top pt-4 mt-2">
      {isTreasurer && (
        <>
          {!isPelunasan && (
            <Form.Group className="mb-4">
              <Form.Label
                htmlFor="operational-cost"
                className="small fw-bold text-muted mb-2"
              >
                Input Biaya Operasional
              </Form.Label>
              <div className="input-group input-group-merge rounded-3 overflow-hidden border border-light focus-ring-primary transition-all">
                <input
                  type="number"
                  id="operational-cost"
                  className="form-control"
                  value={operationalCost}
                  onChange={(e) => setOperationalCost(e.target.value)}
                  aria-label="Biaya operasional"
                />
              </div>
            </Form.Group>
          )}

          {isPelunasan && (
            <Form.Group className="mb-4">
              <Form.Label
                htmlFor="discount-amount"
                className="small fw-bold text-muted mb-2"
              >
                Input Diskon Pelunasan
              </Form.Label>
              <div className="input-group input-group-merge rounded-3 overflow-hidden border border-light focus-ring-primary transition-all">
                <input
                  type="number"
                  id="discount-amount"
                  className="form-control"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  aria-label="Diskon pelunasan"
                />
              </div>
            </Form.Group>
          )}
        </>
      )}

      <Form.Group>
        <Form.Label
          htmlFor="jualbeli-note"
          className="small fw-bold text-muted mb-2 d-flex align-items-center gap-1"
        >
          Catatan (Opsional)
        </Form.Label>
        <Form.Control
          aria-label="Filter Tambahkan catatan persetujuan di sini"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Form.Group>
    </div>
  );
};

export default JualBeliActionForm;
