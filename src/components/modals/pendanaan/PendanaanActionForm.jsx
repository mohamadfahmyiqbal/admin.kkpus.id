
const PendanaanActionForm = ({
  currentRole,
  transaction,
  setTransferProof,
  notes,
  setNotes,
}) => {
  return (
    <div className="animate-fade-in border-top pt-4 mt-2">
      {currentRole?.toLowerCase() === "bendahara" &&
        transaction?.metode_pencairan !== "Tunai" && (
          <div className="mb-3">
            <label htmlFor="pendanaan-transfer-proof" className="text-xs font-bold text-neutral-500 mb-2 block flex items-center gap-1">
              Bukti Transfer <span className="text-red-600">*</span>
            </label>
            <input
              type="file"
              id="pendanaan-transfer-proof"
              accept="image/jpeg,image/png,application/pdf"
              onChange={(e) => setTransferProof(e.target.files[0])}
              className="rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 transition-all text-sm block w-full p-2"
            />
            <p className="text-neutral-500 text-xs mt-1">Format: JPG, PNG, PDF (Maks 5MB)</p>
          </div>
        )}
      <div>
        <label htmlFor="pendanaan-note" className="text-xs font-bold text-neutral-500 mb-2 block flex items-center gap-1">
          Catatan (Opsional)
        </label>
        <textarea
          id="pendanaan-note"
          aria-label="Tambahkan catatan persetujuan di sini"
          rows={3}
          placeholder="Tambahkan catatan persetujuan di sini..."
          className="rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 transition-all p-3 text-sm block w-full"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          style={{ resize: "none" }}
        />
      </div>
    </div>
  );
};

export default PendanaanActionForm;
