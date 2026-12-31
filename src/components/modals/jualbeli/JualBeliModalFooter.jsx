import React from "react";
// PATH: src/components/modals/jualbeli/JualBeliModalFooter.jsx

import { Check, X } from "phosphor-react";

const JualBeliModalFooter = ({
  isBendaharaStep,
  hasDownPayment,
  hasUploadedDP,
  viewOnly,
  isApproved,
  isRejected,
  canApprove,
  loading,
  handleReject,
  handleApprove,
  onHide,
}) => {
  const showDPAwaitingWarning =
    isBendaharaStep &&
    hasDownPayment &&
    !hasUploadedDP &&
    !viewOnly &&
    !isApproved &&
    !isRejected;

  return (
    <div className="border-t border-neutral-200 px-4 pb-4 pt-1 flex gap-2 flex-col md:flex-row">
      {showDPAwaitingWarning && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 py-2 px-3 text-xs mb-3 w-full rounded-xl text-center shadow-sm">
          ⚠️ Anggota belum melakukan konfirmasi & upload bukti pembayaran Uang Tanda Keseriusan (DP). Tombol persetujuan Bendahara akan aktif setelah bukti transfer diunggah.
        </div>
      )}
      <div className="w-full flex flex-col md:flex-row gap-2">
        {canApprove ? (
          <>
            <button
              className="flex-grow font-bold py-2 rounded-xl flex items-center justify-center border-red-500 text-red-600 hover:bg-red-50 transition-colors"
              onClick={handleReject}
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
              onClick={handleApprove}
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
    </div>
  );
};

export default React.memo(JualBeliModalFooter);
