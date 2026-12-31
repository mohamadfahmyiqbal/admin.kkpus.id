import { Receipt } from "phosphor-react";
import TailwindModal from "../../ui/TailwindModal";

export const formatDate = (d, withTime = false) => {
  if (!d) return "-";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      ...(withTime && { hour: "2-digit", minute: "2-digit" }),
    });
  } catch {
    return String(d);
  }
};

const SetoranInvoiceModal = ({
  show,
  onHide,
  invoice,
  transaction,
  formatRp,
}) => {
  if (!invoice) return null;

  return (
    <TailwindModal show={show} onHide={onHide} size="md" className="shadow-lg">
      <div className="border-b border-neutral-200 pb-3 flex items-center justify-between">
        <h3 className="font-bold text-neutral-900 flex items-center gap-2">
          <Receipt size={28} className="text-success" weight="fill" aria-hidden="true" />
          Invoice Setoran
        </h3>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>
      <div className="p-4">
        <div className="invoice-content">
          <div className="text-center mb-4">
            <h5 className="font-bold mb-1 text-lg">Bukti Pembayaran</h5>
            <p className="text-neutral-500 text-xs mb-0">
              No. Ref: INV-{invoice.id || invoice.installment_number}
            </p>
          </div>

          <div className="bg-surface-100 p-3 rounded-xl border border-neutral-200 mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-xs">Tanggal</span>
              <span className="font-bold text-xs">
                {formatDate(invoice.payment_date, true)}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-xs">Anggota</span>
              <span className="font-bold text-xs">
                {transaction?.nama_nasabah ||
                  transaction?.member_name ||
                  transaction?.user_id ||
                  "-"}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-xs">Produk</span>
              <span className="font-bold text-xs">
                {transaction?.item_name || transaction?.item || "-"}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-xs">Setoran</span>
              <span className="font-bold text-xs">
                {invoice.description ||
                  `Bulan ke-${invoice.installment_number}`}
              </span>
            </div>
            <div className="border-t pt-2 mt-2 flex justify-between">
              <span className="text-neutral-500 font-bold text-xs">Total Bayar</span>
              <span className="text-success font-bold text-sm">
                {formatRp ? formatRp(invoice.amount) : invoice.amount}
              </span>
            </div>
          </div>

          <div className="text-center">
            <span
              className="bg-success bg-opacity-10 text-success border border-success border-opacity-25 rounded-full px-4 py-2 text-xs font-bold"
            >
              LUNAS
            </span>
          </div>
        </div>
      </div>
      <div className="pt-0 pb-4 px-4 w-full flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          className="w-full sm:w-1/2 font-bold py-2 rounded-xl border border-neutral-300 text-neutral-600 bg-white hover:bg-neutral-50 transition-colors"
          onClick={() => window.print()}
        >
          Cetak
        </button>
        <button
          type="button"
          className="w-full sm:w-1/2 font-bold py-2 rounded-xl border border-neutral-300 text-neutral-500 bg-white hover:bg-neutral-50 transition-colors"
          onClick={onHide}
        >
          Tutup
        </button>
      </div>
    </TailwindModal>
  );
};

export default SetoranInvoiceModal;
