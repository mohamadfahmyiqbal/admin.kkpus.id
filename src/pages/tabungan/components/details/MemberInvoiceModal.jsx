import TailwindModal from "../../../../components/ui/TailwindModal";
import { Receipt } from "phosphor-react";

export const MemberInvoiceModal = ({
  show,
  onHide,
  invoice,
  member,
  formatRupiah,
}) => (
  <TailwindModal show={show} onHide={onHide} size="md" className="border-none shadow-lg">
    <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
      <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
        <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
          <Receipt size={22} className="text-info" weight="fill" aria-hidden="true" />
        </div>
        Invoice Tabungan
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

    <div className="p-4 px-4 pb-4">
      {invoice && (
        <div className="grid gap-4">
          <div className="p-4 bg-surface-50 rounded-xl text-center">
            <p className="text-neutral-500 text-xs mb-1">Total Tagihan</p>
            <p className="font-bold text-2xl text-emerald-600 mb-2">
              {formatRupiah(invoice.amount)}
            </p>
            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
              invoice.status === "PAID"
                ? "bg-emerald-50 text-emerald-600"
                : invoice.status === "UNPAID"
                  ? "bg-neutral-100 text-neutral-600"
                  : "bg-neutral-100 text-neutral-600"
            }`}>
              {invoice.status}
            </span>
          </div>

          <div className="border border-neutral-200 rounded-xl shadow-sm bg-white overflow-hidden">
            <div className="divide-y divide-neutral-200">
              <div className="flex justify-between items-center p-3">
                <span className="text-neutral-500 text-xs">ID Transaksi</span>
                <span className="font-medium text-neutral-900">{invoice.bill_id || "-"}</span>
              </div>
              <div className="flex justify-between items-center p-3">
                <span className="text-neutral-500 text-xs">Nama Anggota</span>
                <span className="font-medium text-neutral-900">{member?.nama}</span>
              </div>
              <div className="flex justify-between items-center p-3">
                <span className="text-neutral-500 text-xs">Nama Setoran</span>
                <span className="font-medium text-neutral-900">{invoice.item_name || "Setoran Tabungan"}</span>
              </div>
              <div className="flex justify-between items-center p-3">
                <span className="text-neutral-500 text-xs">Periode</span>
                <span className="font-medium text-neutral-900">
                  {invoice.due_date
                    ? new Date(invoice.due_date).toLocaleDateString("id-ID", {
                        month: "long",
                        year: "numeric",
                      })
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between items-center p-3">
                <span className="text-neutral-500 text-xs">Jatuh Tempo</span>
                <span className="font-medium text-neutral-900">
                  {invoice.due_date
                    ? new Date(invoice.due_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>

    <div className="border-t border-neutral-200 pt-3 px-4 pb-4">
      <button
        type="button"
        onClick={onHide}
        className="w-full py-2 rounded-xl font-bold bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200"
      >
        Tutup
      </button>
    </div>
  </TailwindModal>
);

export default MemberInvoiceModal;