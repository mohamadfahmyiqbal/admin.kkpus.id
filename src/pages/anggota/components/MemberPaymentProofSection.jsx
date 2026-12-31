import { WarningCircle } from "phosphor-react";
import { ProtectedImage } from "../../../components/ui/ProtectedImage";

const MemberPaymentProofSection = ({ pendingPayment, fullName }) => {
  if (!pendingPayment) {
    return (
      <>
        <h6 className="font-bold mb-3 mt-4 text-neutral-900">
          2. Informasi Transaksi & Pembayaran
        </h6>
        <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
          <p className="text-neutral-500 text-sm mb-0">
            Belum ada konfirmasi & upload bukti pembayaran simpanan pokok/wajib dari anggota.
          </p>
        </div>
      </>
    );
  }

  const proofUrl =
    pendingPayment.proof_of_transfer ||
    pendingPayment.proof_url ||
    pendingPayment.transfer_proof;

  return (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">
        2. Bukti Pembayaran Simpanan Pokok & Wajib
      </h6>
      <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        <div className="border-b border-neutral-200 pb-2 mb-2 flex justify-between last:mb-0">
          <span className="text-neutral-500 font-medium text-sm">Kategori Pembayaran</span>
          <span className="font-bold text-navy-500 text-start">
            {pendingPayment.tx_category
              ? pendingPayment.tx_category.replace(/_/g, " ")
              : "Simpanan Pokok & Wajib (Pendaftaran)"}
          </span>
        </div>
        <div className="border-b border-neutral-200 pb-2 mb-2 flex justify-between last:mb-0">
          <span className="text-neutral-500 font-medium text-sm">Nominal Transfer</span>
          <span className="font-bold text-neutral-900 text-start">
            Rp {Number(pendingPayment.amount || 0).toLocaleString("id-ID")}
          </span>
        </div>
        <div className="border-b border-neutral-200 pb-2 mb-2 flex justify-between last:mb-0">
          <span className="text-neutral-500 font-medium text-sm">
            Rekening / Bank Pengirim
          </span>
          <span className="font-semibold text-neutral-900 text-start">
            {pendingPayment.sender_bank || pendingPayment.payment_method || "-"} {" "}
            {pendingPayment.sender_account_no ? `(${pendingPayment.sender_account_no})` : ""} a.n{" "}
            {pendingPayment.sender_name || fullName || "-"}
          </span>
        </div>
        <div className="border-b border-neutral-200 pb-2 mb-2 flex justify-between last:mb-0">
          <span className="text-neutral-500 font-medium text-sm">Status Pembayaran</span>
          <span className="text-start">
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold">
              {pendingPayment.status || "PENDING_VERIFICATION"}
            </span>
          </span>
        </div>

        <div className="mt-3 text-center">
          <p className="small font-bold text-neutral-500 mb-2">
            Bukti Struk Transfer:
          </p>
          {proofUrl ? (
            <ProtectedImage
              path={proofUrl}
              asLink
              className="w-full h-auto rounded border shadow-sm cursor-pointer"
              alt="Bukti Transfer"
              style={{
                maxHeight: "260px",
                objectFit: "contain",
                width: "100%",
                backgroundColor: "#fff",
              }}
            />
          ) : (
            <div className="p-2 px-3 text-xs mb-0 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-center flex items-center justify-center gap-1">
              <WarningCircle size={16} aria-hidden="true" />
              Anggota belum mengunggah struk/screenshot bukti transfer.
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MemberPaymentProofSection;