import { X, Check } from "phosphor-react";

export const InvestasiApprovalNotes = ({ notes, setNotes }) => (
  <div className="animate-fade-in border-t pt-4 mt-2">
    <div>
      <label
        htmlFor="investasi-note"
        className="text-xs font-bold text-neutral-500 mb-2 block flex items-center gap-1"
      >
        Catatan (Opsional)
      </label>
      <textarea
        id="investasi-note"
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

export const InvestasiApprovalActions = ({
  canApprove,
  loading,
  onApprove,
  onReject,
  onHide,
}) => (
  <div className="w-full flex flex-col md:flex-row gap-2">
    {canApprove ? (
      <>
        <button
          className="flex-grow font-bold py-2 rounded-xl flex items-center justify-center border-red-500 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-60"
          onClick={onReject}
          disabled={loading}
        >
          {loading ? (
            <span className="animate-spin mr-2 block w-4 h-4 border-2 border-current rounded-full text-red-600" />
          ) : (
            <>
              <X className="mr-2" aria-hidden="true" /> Tolak
            </>
          )}
        </button>
        <button
          className="flex-grow font-bold py-2 rounded-xl flex items-center justify-center border-none shadow-sm text-white bg-green-600 hover:bg-green-700 transition-colors disabled:opacity-60"
          onClick={onApprove}
          disabled={loading}
        >
          {loading ? (
            <span className="animate-spin mr-2 block w-4 h-4 border-2 border-current rounded-full text-white" />
          ) : (
            <>
              <Check className="mr-2" aria-hidden="true" /> Terima & Lanjutkan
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
);
