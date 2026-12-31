import { Eye, Receipt } from "phosphor-react";
import { formatDate } from "./SetoranInvoiceModal";

const SetoranInstallmentsTable = ({
  installments = [],
  filters,
  onFilterChange,
  loading,
  formatRp,
  transaction,
  onViewInvoice,
  onVerify,
}) => {
  return (
    <div className="overflow-x-auto mt-3 border border-neutral-200 rounded-xl bg-white jb-table-wrapper">
      <table className="w-full text-sm border-collapse">
        <caption className="sr-only">Daftar cicilan setoran jual beli — nomor, tanggal jatuh tempo, nominal, status, bukti, dan aksi</caption>
        <thead className="bg-surface-100">
          <tr>
            <th className="px-3 py-3 text-left text-xs font-bold text-neutral-500">
              Periode
              <input
                aria-label="Filter Cari"
                type="text"
                placeholder="Cari..."
                className="block w-full mt-2 text-xs rounded border border-neutral-300 bg-white px-2 py-1.5 text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={filters.periode}
                onChange={(e) => onFilterChange(e, "periode")}
              />
            </th>
            <th className="px-3 py-3 text-left text-xs font-bold text-neutral-500">
              Tanggal Setor
              <input
                aria-label="Filter Cari"
                type="text"
                placeholder="Cari..."
                className="block w-full mt-2 text-xs rounded border border-neutral-300 bg-white px-2 py-1.5 text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={filters.tanggal}
                onChange={(e) => onFilterChange(e, "tanggal")}
              />
            </th>
            <th className="px-3 py-3 text-left text-xs font-bold text-neutral-500">
              Nama Setoran
              <input
                aria-label="Filter Cari"
                type="text"
                placeholder="Cari..."
                className="block w-full mt-2 text-xs rounded border border-neutral-300 bg-white px-2 py-1.5 text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={filters.nama}
                onChange={(e) => onFilterChange(e, "nama")}
              />
            </th>
            <th className="px-3 py-3 text-right text-xs font-bold text-neutral-500">
              <div className="text-right">Jumlah</div>
              <input
                aria-label="Filter Cari"
                type="text"
                placeholder="Cari..."
                className="block w-full mt-2 text-xs rounded border border-neutral-300 bg-white px-2 py-1.5 text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={filters.jumlah}
                onChange={(e) => onFilterChange(e, "jumlah")}
              />
            </th>
            <th className="px-3 py-3 text-center text-xs font-bold text-neutral-500">
              <div className="text-center">Status</div>
              <input
                aria-label="Filter Cari"
                type="text"
                placeholder="Cari..."
                className="block w-full mt-2 text-xs rounded border border-neutral-300 bg-white px-2 py-1.5 text-neutral-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={filters.status}
                onChange={(e) => onFilterChange(e, "status")}
              />
            </th>
            <th className="px-3 py-3 text-center align-top text-xs font-bold text-neutral-500">
              <div className="text-center">Aksi</div>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6} className="text-center py-5">
                <div className="flex flex-col items-center">
                  <span
                    className="animate-spin inline-block h-5 w-5 border-2 border-success rounded-full mb-2"
                    aria-hidden="true"
                  />
                  <p className="text-neutral-500 text-xs mb-0">
                    Memuat data setoran...
                  </p>
                </div>
              </td>
            </tr>
          ) : installments.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-4 text-neutral-500 text-xs">
                <div className="flex flex-col items-center">
                  <Eye size={24} className="mb-2 opacity-50" aria-hidden="true" />
                  <p className="mb-0">
                    Belum ada data setoran yang cocok.
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            installments.map((item, idx) => {
              const isPaid =
                item.status === "PAID" || item.status === "COMPLETED";
              const isPendingVerification =
                item.status === "PENDING_VERIFICATION";
              const badgeVariant = isPaid
                ? "success"
                : isPendingVerification
                ? "info"
                : "warning";

              return (
                <tr
                  key={item.id || idx}
                  className="border-b border-neutral-200 hover:bg-neutral-50"
                >
                  <td className="px-3 py-3 text-left text-xs">
                    Bulan {item.installment_number || idx + 1}
                  </td>
                  <td className="px-3 py-3 text-left text-xs">
                    {formatDate(item.payment_date)}
                  </td>
                  <td className="px-3 py-3 text-left text-xs">
                    {item.description ||
                      `Setoran ${item.installment_number || idx + 1}`}
                  </td>
                  <td className="px-3 py-3 text-right text-xs font-bold">
                    {formatRp ? formatRp(item.amount) : item.amount}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border border-opacity-25 bg-${badgeVariant} bg-opacity-10 text-${badgeVariant} border-${badgeVariant} border-opacity-25`}
                    >
                      {isPendingVerification
                        ? "Menunggu Verifikasi"
                        : item.status || "PENDING"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {isPendingVerification && (
                        <button
                          type="button"
                          className="rounded-full px-2 py-1 text-xs font-bold border border-warning text-warning hover:bg-warning/50 transition-colors"
                          onClick={() =>
                            onVerify({
                              id: item.transaction_id,
                              transaction_id: item.transaction_id,
                              amount: formatRp
                                ? formatRp(item.amount)
                                : item.amount,
                              proof_of_transfer: item.proof_of_transfer,
                              sender_name: item.sender_name,
                              sender_bank: item.sender_bank,
                              member:
                                transaction?.nama_nasabah ||
                                transaction?.member_name ||
                                transaction?.user_id,
                              member_id: transaction?.member_id,
                              created_at: item.payment_date,
                            })
                          }
                        >
                          Verifikasi
                        </button>
                      )}
                      <button
                        type="button"
                        className="rounded-full px-3 py-1 text-xs border border-neutral-300 text-neutral-600 hover:bg-neutral-50 transition-colors"
                        onClick={() => onViewInvoice(item)}
                      >
                        <Receipt size={16} className="mr-1" aria-hidden="true" /> Invoice
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SetoranInstallmentsTable;
