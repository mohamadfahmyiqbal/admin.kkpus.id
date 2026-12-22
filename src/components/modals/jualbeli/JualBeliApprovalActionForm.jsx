import React from 'react';
import { useState, useCallback } from "react";
import { Button, Form, Alert, Card } from "react-bootstrap";

const JualBeliApprovalActionForm = ({
  transaction,
  onSubmit,
  onCancel,
  isLoading,
  error,
}) => {
  const [formData, setFormData] = useState({
    notes: "",
    status: "pending",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = useCallback(async () => {
    try {
      await onSubmit(transaction, formData);
      onCancel();
    } catch (err) {
      // Optionally capture error for display
    }
  }, [onSubmit, transaction, formData, onCancel]);

  return (
    <Card className="mb-4">
      <Card.Body>
        <Form>
          <Form.Group controlId="approval-notes">
            <Form.Label>Catatan Persetujuan</Form.Label>
            <Form.Control
              as="textarea"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
            />
          </Form.Group>

          {error && <Alert variant="danger">{error}</Alert>}

          <Button variant="primary" onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Menyimpan..." : "Simpan"}
          </Button>
          <Button variant="secondary" onClick={onCancel} className="ms-2">
            Batal
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default JualBeliApprovalActionForm;