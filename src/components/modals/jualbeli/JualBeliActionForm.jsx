import { Info } from "phosphor-react";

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
            <div className="mb-4">
              <label htmlFor="operational-cost" className="block text-xs font-bold text-neutral-500 mb-2">
                Input Biaya Operasional
              </label>
              <div className="rounded-xl overflow-hidden border border-neutral-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <input
                  type="number"
                  id="operational-cost"
                  className="block w-full p-2 text-sm border-none bg-transparent focus:ring-0"
                  value={operationalCost}
                  onChange={(e) => setOperationalCost(e.target.value)}
                  aria-label="Biaya operasional"
                />
              </div>
            </div>
          )}

          {isPelunasan && (
            <div className="mb-4">
              <label htmlFor="discount-amount" className="block text-xs font-bold text-neutral-500 mb-2">
                Input Diskon Pelunasan
              </label>
              <div className="rounded-xl overflow-hidden border border-neutral-200 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                <input
                  type="number"
                  id="discount-amount"
                  className="block w-full p-2 text-sm border-none bg-transparent focus:ring-0"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  aria-label="Diskon pelunasan"
                />
              </div>
              <p className="text-neutral-500 text-xs mt-1 flex items-center gap-1">
                <Info size={14} aria-hidden="true" /> Diskon ini akan mengurangi total pembayaran pelunasan.
              </p>
            </div>
          )}
        </>
      )}

      <div>
        <label
          htmlFor="jualbeli-note"
          className="text-xs font-bold text-neutral-500 mb-2 block flex items-center gap-1"
        >
          Catatan (Opsional)
        </label>
        <input
          id="jualbeli-note"
          aria-label="Tambahkan catatan persetujuan di sini"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 transition-all p-2 text-sm"
        />
      </div>
    </div>
  );
};

export default JualBeliActionForm;
