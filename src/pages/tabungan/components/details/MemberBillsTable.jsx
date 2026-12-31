import { CheckCircle, Eye } from "phosphor-react";
import TablePagination from "../../../../components/ui/TablePagination";

export const MemberBillsTable = ({
  bills,
  search,
  onFilterChange,
  member,
  formatRupiah,
  onViewInvoice,
  onVerifyPayment,
}) => {
  return (
    <div className="overflow-x-auto" style={{ minHeight: "350px" }}>
      <table className="w-full text-sm">
        <caption className="sr-only">Daftar tagihan dan setoran anggota meliputi periode, tanggal, nama anggota, nama setoran, jumlah, dan status pembayaran</caption>
        <thead className="bg-surface-50 sticky top-0 z-10">
          <tr>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
              Action
            </th>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
              Periode
            </th>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
              Tanggal
            </th>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
              Nama Anggota
            </th>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
              Nama Setoran
            </th>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap text-end" scope="col">
              Jumlah
            </th>
            <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap text-center" scope="col">
              Status
            </th>
          </tr>
          <tr className="bg-surface-50">
            <th scope="col" />
            <th scope="col">
              <input
                type="text"
                className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                placeholder="Cari..."
                aria-label="Filter periode"
                value={search.periode}
                onChange={(e) => onFilterChange("periode", e.target.value)}
              />
            </th>
            <th scope="col">
              <input
                type="text"
                className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                placeholder="Cari..."
                aria-label="Filter tanggal"
                value={search.tanggal}
                onChange={(e) => onFilterChange("tanggal", e.target.value)}
              />
            </th>
            <th scope="col">
              <input
                type="text"
                className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                placeholder="Cari..."
                aria-label="Filter nama anggota"
                value={search.namaAnggota}
                onChange={(e) => onFilterChange("namaAnggota", e.target.value)}
              />
            </th>
            <th scope="col">
              <input
                type="text"
                className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                placeholder="Cari..."
                aria-label="Filter nama setoran"
                value={search.namaSetoran}
                onChange={(e) => onFilterChange("namaSetoran", e.target.value)}
              />
            </th>
            <th scope="col">
              <input
                type="text"
                className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                placeholder="Cari..."
                aria-label="Filter jumlah"
                value={search.jumlah}
                onChange={(e) => onFilterChange("jumlah", e.target.value)}
              />
            </th>
            <th scope="col">
              <input
                type="text"
                className="rounded-xl border border-neutral-200 bg-surface-50 text-xs block w-full p-1 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                placeholder="Cari..."
                aria-label="Filter status"
                value={search.status}
                onChange={(e) => onFilterChange("status", e.target.value)}
              />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {bills.length > 0 ? (
            bills.map((b, i) => {
              const pri = b.due_date
                ? new Date(b.due_date).toLocaleDateString("id-ID", {
                    month: "long",
                    year: "numeric",
                  })
                : "-";
              const tg = b.due_date
                ? new Date(b.due_date).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "-";
              const isPendingVerification = b.status === "PENDING_VERIFICATION";

              return (
                <tr key={b.id || i}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {isPendingVerification && (
                        <button
                          onClick={() =>
                            onVerifyPayment({
                              id: b.transaction_id,
                              transaction_id: b.transaction_id,
                              amount: formatRupiah(b.amount),
                              proof_of_transfer: b.proof_of_transfer,
                              sender_name: b.sender_name,
                              sender_bank: b.sender_bank,
                              member: member?.nama,
                              member_id: member?.member_id,
                              created_at: b.due_date,
                            })
                          }
                          className="p-1.5 rounded-full border border-neutral-200 text-neutral-500 hover:bg-warning hover:text-warning transition-colors"
                          title="Verifikasi Pembayaran"
                          style={{ width: "32px", height: "32px" }}
                        >
                          <CheckCircle size={16} weight="bold" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        onClick={() => onViewInvoice(b)}
                        className="p-1.5 rounded-full border border-neutral-200 text-neutral-500 hover:bg-info hover:text-white transition-colors"
                        title="Detail Tagihan"
                        style={{ width: "32px", height: "32px" }}
                      >
                        <Eye size={16} weight="bold" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-neutral-500 text-sm">{pri}</td>
                  <td className="px-4 py-3 text-neutral-500 text-sm">{tg}</td>
                  <td className="px-4 py-3 font-medium text-neutral-900 text-sm">
                    {member?.nama}
                  </td>
                  <td className="px-4 py-3 text-neutral-500 text-sm">
                    {b.item_name || "Setoran Tabungan"}
                  </td>
                  <td className="px-4 py-3 font-medium text-emerald-600 text-end text-sm">
                    {formatRupiah(b.amount)}
                  </td>
                  <td className="px-4 py-3 text-center text-sm">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                      isPendingVerification
                        ? "bg-info/10 text-info"
                        : b.status === "PAID"
                          ? "bg-neutral-100 text-neutral-600"
                          : b.status === "UNPAID"
                            ? "bg-neutral-100 text-neutral-600"
                            : "bg-neutral-100 text-neutral-600"
                    }`}>
                      {isPendingVerification ? "Menunggu Verifikasi" : b.status}
                    </span>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="7" className="px-4 py-8 text-center text-neutral-500">
                Data tidak ditemukan.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export const MemberBillsPagination = ({
  page,
  totalPages,
  totalItems,
  onPageChange,
}) => {
  if (totalItems === 0) return null;

  return (
    <TablePagination
      currentPage={page}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={5}
      onPageChange={onPageChange}
      entityLabel="entri"
      ariaLabel="Pagination tagihan anggota"
    />
  );
};