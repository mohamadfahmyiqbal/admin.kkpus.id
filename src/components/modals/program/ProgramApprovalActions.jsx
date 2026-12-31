import { X, CheckCircle } from "phosphor-react";

export const ProgramApprovalForm = ({
  note,
  setNote,
  requiresProof,
  onFileChange,
}) => (
  <div className="animate-fade-in border-t border-neutral-200 pt-4 mt-2">
    <div className="mb-3">
      <label className="text-xs font-bold text-neutral-500 mb-1 block">
        Catatan (Opsional)
      </label>
      <textarea
        rows={2}
        placeholder="Tambahkan catatan persetujuan..."
        className="block w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
    </div>

    {requiresProof && (
      <div className="mb-3">
        <label className="text-xs font-bold text-danger mb-1 block">
          Bukti Transfer (Wajib)
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/jpg,application/pdf"
          onChange={onFileChange}
          className="block w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
        <p className="text-neutral-500 text-xs mt-1 block">
          Format: JPG, PNG, atau PDF. Maksimal 5MB.
        </p>
      </div>
    )}
  </div>
);

export const ProgramApprovalFooter = ({
  isMyStep,
  loading,
  onApprove,
  onReject,
  onHide,
}) => (
  <div className="border-t border-neutral-200 pt-2 pb-4 px-4 w-full flex flex-col md:flex-row gap-2">
    {isMyStep ? (
      <>
        <button
          type="button"
          className="w-full md:w-1/2 font-bold py-2 rounded-xl border border-danger text-danger flex items-center justify-center gap-2 hover:bg-danger/50 transition-colors disabled:opacity-60"
          onClick={onReject}
          disabled={loading}
        >
          {loading ? (
            <span className="animate-spin inline-block h-4 w-4 border-2 border-current rounded-full" aria-hidden="true" />
          ) : (
            <>
              <X className="mr-2" aria-hidden="true" /> Tolak
            </>
          )}
        </button>
        <button
          type="button"
          className="w-full md:w-1/2 font-bold py-2 rounded-xl flex items-center justify-center gap-2 bg-success text-white shadow-sm hover:bg-emerald-700 transition-colors disabled:opacity-60 border-none"
          onClick={onApprove}
          disabled={loading}
        >
          {loading ? (
            <span className="animate-spin inline-block h-4 w-4 border-2 border-current rounded-full text-white" aria-hidden="true" />
          ) : (
            <>
              <CheckCircle className="mr-2" aria-hidden="true" /> Terima & Lanjutkan
            </>
          )}
        </button>
      </>
    ) : (
      <button
        type="button"
        className="w-full font-bold py-2 rounded-xl border border-neutral-300 text-neutral-600 bg-white hover:bg-neutral-50 transition-colors"
        onClick={onHide}
      >
        Tutup
      </button>
    )}
  </div>
);
