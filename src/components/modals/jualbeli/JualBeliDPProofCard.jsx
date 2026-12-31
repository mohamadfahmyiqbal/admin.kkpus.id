// PATH: src/components/modals/jualbeli/JualBeliDPProofCard.jsx
import { useState } from "react";
import { ShieldCheck, WarningCircle, Eye } from "phosphor-react";
import { ProtectedImage } from "../../ui/ProtectedImage";
import TailwindModal from "../../ui/TailwindModal";

const JualBeliDPProofCard = ({
  downPayment,
  hasUploadedDP,
  dpProofUrl,
  dpPayment,
  formatCurrency,
  isBendaharaStep,
}) => {
  const [showImageModal, setShowImageModal] = useState(false);

  if (!downPayment || downPayment <= 0) return null;

  const proofPath = dpProofUrl || null;

  return (
    <div className="mb-4">
      <h6 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
        <ShieldCheck size={18} className="text-blue-600" weight="fill" aria-hidden="true" />
        Uang Tanda Keseriusan (DP)
      </h6>

      <div className="border-none shadow-sm rounded-2xl p-3 bg-white" style={{ border: "1px solid #f1f5f9" }}>
        <div className="flex justify-between items-center mb-2 pb-2 border-b border-neutral-200">
          <span className="text-neutral-500 text-xs font-medium">Nominal Tanda Keseriusan</span>
          <span className="font-bold text-blue-600 text-sm">{formatCurrency(downPayment)}</span>
        </div>

        {hasUploadedDP && proofPath ? (
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-neutral-500 text-xs">Status Bukti Transfer:</span>
              <span className="px-3 py-1 rounded-full font-semibold bg-green-100 text-green-600 border border-green-200 border-opacity-25">
                Bukti Transfer Terlampir
              </span>
            </div>

            {dpPayment && (
              <div className="text-xs text-neutral-500 mb-2 gap-1 bg-neutral-100 p-2 rounded-xl flex flex-wrap">
                {dpPayment.sender_bank && (
                  <div className="w-full">
                    <span className="block text-neutral-600 text-[11px]">Bank Pengirim:</span>
                    <span className="font-semibold text-neutral-900">{dpPayment.sender_bank}</span>
                  </div>
                )}
                {dpPayment.sender_name && (
                  <div className="w-full">
                    <span className="block text-neutral-600 text-[11px]">Atas Nama:</span>
                    <span className="font-semibold text-neutral-900">{dpPayment.sender_name}</span>
                  </div>
                )}
              </div>
            )}

            <div
              className="relative border rounded-xl overflow-hidden flex justify-center items-center bg-neutral-100 mt-2"
              style={{ maxHeight: "160px", cursor: "pointer" }}
              onClick={() => setShowImageModal(true)}
              title="Klik untuk memperbesar gambar"
            >
              <ProtectedImage
                path={proofPath}
                alt="Bukti Transfer DP"
                className="block max-h-full"
                style={{ maxHeight: "160px", objectFit: "contain" }}
                fallback="https://placehold.co/400x250?text=Bukti+Transfer"
              />
              <div
                className="absolute bottom-0 left-0 right-0 text-center py-1 text-white bg-black/50 text-xs flex items-center justify-center gap-1"
                style={{ fontSize: "12px" }}
              >
                <Eye size={14} aria-hidden="true" /> Klik untuk perbesar
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-3 py-2 text-xs rounded-lg mb-0 flex items-center gap-2 text-center">
            <WarningCircle size={20} className="text-yellow-600 shrink-0" weight="fill" aria-hidden="true" />
            <div className="text-start">
              <strong>Belum Ada Bukti Pembayaran:</strong> Anggota belum mengunggah bukti transfer Uang Tanda Keseriusan.
              {isBendaharaStep && (
                <div className="text-xs text-neutral-500 mt-1">
                  Tombol persetujuan Bendahara akan aktif setelah bukti transfer diunggah oleh anggota.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modal Preview Full Image */}
      {proofPath && (
        <TailwindModal show={showImageModal} onHide={() => setShowImageModal(false)} size="lg" className="bg-black">
          <div className="flex items-center justify-between border-b border-neutral-700 pb-2 mb-3 px-4 bg-black">
            <h2 className="font-bold text-white text-sm">Bukti Transfer Uang Tanda Keseriusan</h2>
            <button
              type="button"
              onClick={() => setShowImageModal(false)}
              className="text-neutral-400 hover:text-white transition-colors"
              aria-label="Tutup"
            >
              &times;
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 text-center bg-black">
            <ProtectedImage
              path={proofPath}
              alt="Bukti Transfer Penuh"
              className="block rounded-lg mx-auto"
              style={{ maxHeight: "80vh" }}
            />
          </div>
        </TailwindModal>
      )}
    </div>
  );
};

export default JualBeliDPProofCard;
