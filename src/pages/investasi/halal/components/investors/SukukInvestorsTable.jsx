import { SmileyMeh } from "phosphor-react";
import SukukInvestorRow from "./SukukInvestorRow";
import { formatCurrency } from "./SukukInvestorStatusBadge";

const filterInput = (props) => (
  <input
    className="mt-2 text-lowercase rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none"
    {...props}
  />
);

const SukukInvestorsTable = ({
  members,
  filteredMembers,
  filters,
  onFilterChange,
  loading,
  onOpenSchedule,
  onTriggerUpload,
  uploadingId,
}) => {
  return (
    <div
      className="overflow-x-auto mt-2 border border-neutral-200 rounded-xl shadow-sm bg-white"
      style={{ overflowY: "hidden" }}
    >
      <table className="min-w-full align-middle">
        <caption className="sr-only">Daftar investor sukuk — nama, total investasi, tenor, dan status</caption>
        <thead className="bg-neutral-100 text-neutral-500 uppercase sticky top-0 z-20">
          <tr>
            <th
              className="py-3 px-4 border-b border-neutral-200 text-center font-medium"
              style={{ width: "10%" }}
            >
              Aksi
            </th>
            <th className="py-3 border-b border-neutral-200 font-medium" style={{ width: "18%" }}>
              Nama Anggota
              {filterInput({
                "aria-label": "Filter Cari nama",
                size: "sm",
                placeholder: "Cari nama...",
                className: "mt-2 text-lowercase text-left rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none",
                value: filters.member_name,
                onChange: (e) => onFilterChange("member_name", e.target.value),
              })}
            </th>
            <th
              className="py-3 text-center border-b border-neutral-200 font-medium"
              style={{ width: "10%" }}
            >
              Lembar
              {filterInput({
                "aria-label": "Filter Cari",
                size: "sm",
                placeholder: "Cari...",
                className: "mt-2 text-lowercase text-center rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none",
                value: filters.lembar,
                onChange: (e) => onFilterChange("lembar", e.target.value),
              })}
            </th>
            <th className="py-3 text-end border-b border-neutral-200 font-medium" style={{ width: "16%" }}>
              Nominal Investasi
              {filterInput({
                "aria-label": "Filter Cari nominal",
                size: "sm",
                placeholder: "Cari nominal...",
                className: "mt-2 text-lowercase text-end rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none",
                value: filters.amount,
                onChange: (e) => onFilterChange("amount", e.target.value),
              })}
            </th>
            <th className="py-3 text-end border-b border-neutral-200 font-medium" style={{ width: "16%" }}>
              Pengembalian Pokok
              {filterInput({
                "aria-label": "Filter Cari",
                size: "sm",
                placeholder: "Cari...",
                className: "mt-2 text-lowercase text-end rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none",
                value: filters.pengembalian,
                onChange: (e) => onFilterChange("pengembalian", e.target.value),
              })}
            </th>
            <th className="py-3 text-end border-b border-neutral-200 font-medium" style={{ width: "16%" }}>
              Estimasi Imbal Hasil
              {filterInput({
                "aria-label": "Filter Cari",
                size: "sm",
                placeholder: "Cari...",
                className: "mt-2 text-lowercase text-end rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none",
                value: filters.imbal_hasil,
                onChange: (e) => onFilterChange("imbal_hasil", e.target.value),
              })}
            </th>
            <th
              className="py-3 text-center border-b border-neutral-200 font-medium"
              style={{ width: "14%" }}
            >
              Status
              <select
                className="mt-2 rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none text-center"
                value={filters.status}
                onChange={(e) => onFilterChange("status", e.target.value)}
              >
                <option value="">Semua</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Disetujui</option>
                <option value="PAID">Lunas</option>
                <option value="REJECTED">Ditolak</option>
              </select>
            </th>
          </tr>
        </thead>
        <tbody className="border-t border-neutral-200 divide-y divide-neutral-200">
          {loading ? (
            <tr>
              <td colSpan="7" className="text-center py-5">
                <span className="inline-block h-4 w-4 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin mr-2" role="status" aria-hidden="true" />
                <span className="text-neutral-500 font-medium">Memuat data investor...</span>
              </td>
            </tr>
          ) : filteredMembers.length === 0 ? (
            <tr>
              <td colSpan="7" className="text-center py-5 text-neutral-500">
                <div className="flex flex-col items-center">
                  <div className="bg-neutral-100 rounded-full p-4 mb-3 shadow-sm">
                    <SmileyMeh size={36} className="text-neutral-400" aria-hidden="true" />
                  </div>
                  <h6 className="font-bold text-neutral-900 text-sm">
                    {members.length === 0
                      ? "Belum Ada Investor"
                      : "Data Tidak Ditemukan"}
                  </h6>
                  <p className="mb-0 text-neutral-500">
                    {members.length === 0
                      ? "Belum ada anggota yang berinvestasi pada produk sukuk ini."
                      : "Silakan ubah kata kunci filter pencarian Anda."}
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            <>
              {filteredMembers.map((item, idx) => (
                <SukukInvestorRow
                  key={item.id || idx}
                  item={item}
                  onOpenSchedule={onOpenSchedule}
                  onTriggerUpload={onTriggerUpload}
                  uploadingId={uploadingId}
                />
              ))}
              <tr className="bg-neutral-50 border-t border-neutral-200">
                <td
                  colSpan="3"
                  className="text-end font-bold px-4 py-3 uppercase tracking-wider"
                >
                  Total (Terkumpul):
                </td>
                <td className="text-end font-bold text-neutral-900 fs-5 py-3">
                  {formatCurrency(
                    filteredMembers
                      .filter(
                        (m) =>
                          m.status === "APPROVED" || m.status === "PAID"
                      )
                      .reduce((acc, curr) => acc + (curr.amount || 0), 0)
                  )}
                </td>
                <td className="text-end font-bold text-emerald-600 fs-5 py-3">
                  {formatCurrency(
                    filteredMembers
                      .filter(
                        (m) =>
                          m.status === "APPROVED" || m.status === "PAID"
                      )
                      .reduce((acc, curr) => acc + (curr.pengembalian || 0), 0)
                  )}
                </td>
                <td className="text-end font-bold text-sky-600 fs-5 py-3">
                  {formatCurrency(
                    filteredMembers
                      .filter(
                        (m) =>
                          m.status === "APPROVED" || m.status === "PAID"
                      )
                      .reduce((acc, curr) => acc + (curr.imbal_hasil || 0), 0)
                  )}
                </td>
                <td />
              </tr>
            </>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SukukInvestorsTable;