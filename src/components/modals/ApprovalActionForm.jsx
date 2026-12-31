import { useState, useCallback } from "react";
const ApprovalActionForm = ({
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
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    <div className="mb-4 border rounded-xl bg-white p-4 shadow-sm">
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div className="mb-3">
          <label className="block text-sm font-medium text-neutral-700 mb-1">
            Catatan Persetujuan
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 transition-all p-2 text-sm"
          />
        </div>

        {error && (
          <div className="mb-3 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {isLoading ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="ml-2 px-4 py-2 rounded-xl font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApprovalActionForm;
