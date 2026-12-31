import { useState, useCallback } from "react";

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
    <div className="border border-neutral-200 rounded-xl bg-white shadow-sm mb-4 p-4">
      <form>
        <div className="mb-3">
          <label htmlFor="approval-notes" className="text-xs font-bold text-neutral-700 mb-1 block">
            Catatan Persetujuan
          </label>
          <textarea
            id="approval-notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="block w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-danger bg-danger/50 text-danger px-3 py-2 text-sm">
            {error}
          </div>
        )}

        <button
          type="button"
          className="font-bold py-2 rounded-xl bg-success text-white shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-60"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? "Menyimpan..." : "Simpan"}
        </button>
        <button
          type="button"
          className="ml-2 font-bold py-2 rounded-xl border border-neutral-300 text-neutral-600 bg-white hover:bg-neutral-50 transition-colors"
          onClick={onCancel}
        >
          Batal
        </button>
      </form>
    </div>
  );
};

export default JualBeliApprovalActionForm;
