import { Info, Receipt } from "phosphor-react";

const iconButton = ({ children, onClick, title, color }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`p-1 rounded-full border shadow-sm text-xs ${color}`}
    aria-label={title}
  >
    {children}
  </button>
);

const statusBadge = (status) => {
  const variants = {
    APPROVED: "bg-emerald-100 text-emerald-700",
    REJECTED: "bg-rose-100 text-rose-700",
    PAID: "bg-blue-100 text-blue-700",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-normal tracking-widest small ${
        variants[status] || "bg-amber-100 text-amber-700"
      }`}
    >
      {status}
    </span>
  );
};

const ArisanParticipantsTable = ({
  loading,
  filtered = [],
  filter,
  onFilterChange,
  formatCurrency,
  onOpenApproval,
  onOpenInstallments,
}) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left align-middle border-collapse whitespace-nowrap min-w-[800px]">
        <caption className="sr-only">
          Daftar peserta arisan meliputi arisan, anggota, saldo, piutang cicilan, target, dan status
        </caption>
        <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase sticky-top z-20">
          <tr>
            <th
              className="px-3 py-3 text-center sticky left-0 z-20 bg-neutral-50 border-r border-neutral-200 w-24"
              style={{
                position: "sticky",
                left: 0,
                zIndex: 2,
                backgroundColor: "#f8f9fa",
                borderRight: "1px solid #e2e8f0",
                width: "100px",
              }}
            >
              Aksi
            </th>
            <th className="px-4 py-3">Arisan</th>
            <th className="px-4 py-3">Anggota</th>
            <th className="px-4 py-3">Nama Anggota 2</th>
            <th className="px-4 py-3 text-end">Saldo</th>
            <th className="px-4 py-3 text-end">Piutang Cicilan</th>
            <th className="px-4 py-3 text-end">Target</th>
            <th className="px-4 py-3 text-center">Status</th>
          </tr>
          <tr className="bg-neutral-100 border-b border-neutral-200">
            <th
              className="px-2 py-2 sticky left-0 z-20 bg-neutral-50 border-r border-neutral-200"
              style={{
                position: "sticky",
                left: 0,
                zIndex: 2,
                backgroundColor: "#f8f9fa",
                borderRight: "1px solid #e2e8f0",
              }}
            />
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter arisan"
                placeholder="Cari..."
                value={filter.arisan}
                onChange={(e) => onFilterChange("arisan", e.target.value)}
              />
            </th>
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter anggota"
                placeholder="Cari..."
                value={filter.anggota}
                onChange={(e) => onFilterChange("anggota", e.target.value)}
              />
            </th>
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter nama anggota 2"
                placeholder="Cari..."
                value={filter.anggota2}
                onChange={(e) => onFilterChange("anggota2", e.target.value)}
              />
            </th>
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter saldo"
                placeholder="Cari..."
                value={filter.saldo}
                onChange={(e) => onFilterChange("saldo", e.target.value)}
              />
            </th>
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter piutang cicilan"
                placeholder="Cari..."
                value={filter.piutang}
                onChange={(e) => onFilterChange("piutang", e.target.value)}
              />
            </th>
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter target"
                placeholder="Cari..."
                value={filter.target}
                onChange={(e) => onFilterChange("target", e.target.value)}
              />
            </th>
            <th className="px-2 py-2">
              <input
                type="text"
                className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-1 text-xs"
                aria-label="Filter status"
                placeholder="Cari..."
                value={filter.status}
                onChange={(e) => onFilterChange("status", e.target.value)}
              />
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {loading ? (
            <tr>
              <td colSpan="8" className="text-center py-12">
                <div className="inline-flex items-center gap-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
              </td>
            </tr>
          ) : filtered.length === 0 ? (
            <tr>
              <td colSpan="8" className="text-center py-12 text-neutral-500">
                Data tidak ditemukan atau belum ada peserta.
              </td>
            </tr>
          ) : (
            filtered.map((item) => {
              const saldoVal =
                item.paid_installment_amount || item.paid_amount || 0;
              const piutangVal = item.unpaid_amount || 0;
              const targetVal =
                item.amount_requested || item.item_price || 0;

              return (
                <tr
                  key={item.id || item.financing_id}
                  className="border-b"
                  style={{ borderColor: "#f8fafc" }}
                >
                  <td
                    className="px-3 py-3 text-center sticky left-0 z-10 bg-white border-r border-neutral-200"
                    style={{
                      position: "sticky",
                      left: 0,
                      zIndex: 1,
                      backgroundColor: "#fff",
                      borderRight: "1px solid #e2e8f0",
                    }}
                  >
                    <div className="flex justify-center gap-1">
                      <iconButton
                        color="text-blue-600 border-blue-600/20 bg-blue-600/5 hover:bg-blue-600/10"
                        title="Informasi Pendaftaran"
                        onClick={() => onOpenApproval(item)}
                      >
                        <Info size={18} aria-hidden="true" />
                      </iconButton>
                      <iconButton
                        color="text-emerald-600 border-emerald-600/20 bg-emerald-600/5 hover:bg-emerald-600/10"
                        title="Daftar Setoran"
                        onClick={() => onOpenInstallments(item)}
                      >
                        <Receipt size={18} aria-hidden="true" />
                      </iconButton>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-neutral-900">
                    {item.purpose || item.category || "-"}
                  </td>
                  <td className="px-4 py-3 text-neutral-900">
                    {item.member_name || "-"}
                  </td>
                  <td className="px-4 py-3 text-neutral-500">
                    {item.nama_peserta_2 || "-"}
                  </td>
                  <td className="px-4 py-3 text-end font-bold text-emerald-600">
                    {formatCurrency(saldoVal)}
                  </td>
                  <td className="px-4 py-3 text-end font-bold text-rose-500">
                    {formatCurrency(piutangVal)}
                  </td>
                  <td className="px-4 py-3 text-end font-medium">
                    {formatCurrency(targetVal)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {statusBadge(item.status)}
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

export default ArisanParticipantsTable;
