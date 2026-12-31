import { Receipt } from "phosphor-react";
import TailwindModal from "../../../../components/ui/TailwindModal";

const ArisanInstallmentsModal = ({
  show,
  onHide,
  loading,
  participant,
  installments = [],
  formatCurrency,
  onOpenInvoice,
  onVerify,
}) => {
  return (
    <TailwindModal show={show} onHide={onHide} size="lg">
      <div className="px-4 pt-4 bg-neutral-50">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
              Daftar Setoran
            </span>
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold text-neutral-900">
              {participant?.member_name}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="h-32 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : installments.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-neutral-500 text-sm">
            Belum ada data setoran.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left align-middle border-collapse whitespace-nowrap">
              <caption className="sr-only">
                Daftar cicilan arisan peserta — periode, jumlah cicilan, dan status pembayaran
              </caption>
              <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase sticky-top z-20">
                <tr>
                  <th className="px-3 py-3 text-center sticky left-0 z-10 bg-white border-r border-neutral-200 w-20">
                    Aksi
                  </th>
                  <th className="px-4 py-3 text-center">Periode</th>
                  <th className="px-4 py-3 text-center">Tanggal</th>
                  <th className="px-4 py-3">Nama Anggota</th>
                  <th className="px-4 py-3">Nama Setoran</th>
                  <th className="px-4 py-3 text-end">Jumlah</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {installments.map((inst, i) => {
                  const isPaid =
                    inst.status === "PAID" || inst.status === "COMPLETED";
                  const isPendingVerification =
                    inst.status === "PENDING_VERIFICATION";

                  return (
                    <tr
                      key={inst.id || i}
                      className="border-b"
                      style={{ borderColor: "#f8fafc" }}
                    >
                      <td
                        className="px-3 py-3 text-center sticky left-0 z-10 bg-white border-r border-neutral-200"
                      >
                        <div className="flex justify-center gap-1">
                          {isPendingVerification && (
                            <button
                              type="button"
                              className="p-1 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-500 text-xs hover:bg-amber-500/10 transition-colors"
                              title="Verifikasi Pembayaran"
                              aria-label="Verifikasi Pembayaran"
                              onClick={() => onVerify && onVerify(inst)}
                            >
                              <Receipt size={18} aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            className="p-1 rounded-full border border-blue-600/20 bg-blue-600/5 text-blue-600 text-xs hover:bg-blue-600/10 transition-colors"
                            title="Lihat Invoice"
                            aria-label="Lihat Invoice"
                            onClick={() => onOpenInvoice(inst)}
                          >
                            <Receipt size={18} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-neutral-900">
                        {inst.installment_number}
                      </td>
                      <td className="px-4 py-3 text-center text-neutral-500 text-xs">
                        {inst.payment_date
                          ? new Date(inst.payment_date).toLocaleDateString("id-ID")
                          : "-"}
                      </td>
                      <td className="px-4 py-3 text-neutral-900">
                        {participant?.member_name || "-"}
                      </td>
                      <td className="px-4 py-3 text-neutral-500">
                        {inst.description || "-"}
                      </td>
                      <td className="px-4 py-3 text-end font-bold text-emerald-600">
                        {formatCurrency(inst.amount)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-normal tracking-widest small ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-700"
                              : isPendingVerification
                              ? "bg-blue-100 text-blue-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {isPaid
                            ? "Lunas"
                            : isPendingVerification
                            ? "Menunggu Verifikasi"
                            : "Belum Lunas"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </TailwindModal>
  );
};

export default ArisanInstallmentsModal;
