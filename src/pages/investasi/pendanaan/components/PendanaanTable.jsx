import { Eye, Table as TableIcon, CheckCircle, SmileyMeh } from "phosphor-react";

const statusStyle = (status) => {
  switch (status) {
    case "APPROVED":
      return "border border-emerald-200/25 bg-emerald-50/50 text-emerald-700";
    case "PENDING":
      return "border border-yellow-200/25 bg-yellow-50/50 text-yellow-700";
    default:
      return "border border-neutral-200/25 bg-neutral-100 text-neutral-600";
  }
};

const PendanaanTable = ({
  items = [],
  isApproval = false,
  formatCurrency,
  onDetail,
  onSetoran,
  onApproval,
}) => {
  return (
    <div className="overflow-x-auto mt-3 border border-neutral-200 rounded-xl shadow-sm">
      <table className="custom-table-admin w-full text-sm align-middle">
        <caption className="sr-only">Daftar anggota pendanaan syariah — pembiayaan, bagi hasil, tenor, cicilan per bulan, piutang, dan status</caption>
        <thead className="bg-neutral-50">
          <tr>
            <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-500">
              Action
            </th>
            <th className="px-4 py-3 text-xs font-semibold text-neutral-500">
              Anggota
            </th>
            <th className="px-4 py-3 text-xs font-semibold text-neutral-500">
              Nama Usaha (Item)
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
              Total Pembiayaan
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
              Bagi Hasil / Margin
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-500">
              Tenor
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
              Cicilan/Bln
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
              Piutang
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
              Sisa Cicilan
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-500">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td
                colSpan="10"
                className="px-4 py-6 text-center text-neutral-500"
              >
                <div className="flex flex-col items-center">
                  <span className="mb-3 p-3 bg-neutral-100 rounded-full text-neutral-400">
                    <SmileyMeh size={32} aria-hidden="true" />
                  </span>
                  <h6 className="font-semibold text-neutral-800">
                    Tidak ada transaksi
                  </h6>
                  <p className="text-xs text-neutral-500 mt-1">
                    Belum ada data transaksi Pendanaan Syariah.
                  </p>
                </div>
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr
                key={item.id || item.financing_id}
                className="border-b border-neutral-100 last:border-b-0"
              >
                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      className="w-8 h-8 rounded-full border border-blue-500 text-blue-600 flex items-center justify-center hover:bg-blue-50"
                      title="Lihat Detail"
                      onClick={() => onDetail(item)}
                    >
                      <Eye size={16} weight="bold" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="w-8 h-8 rounded-full border border-emerald-500 text-emerald-600 flex items-center justify-center hover:bg-emerald-50"
                      title="Tabel Setoran"
                      aria-label="Tabel Setoran"
                      onClick={() => onSetoran(item)}
                    >
                      <TableIcon size={16} weight="bold" aria-hidden="true" />
                    </button>
                    {isApproval && item.status === "PENDING" && (
                      <button
                        type="button"
                        className="w-8 h-8 rounded-full border border-yellow-500 text-yellow-600 flex items-center justify-center hover:bg-yellow-50"
                        title="Proses Approval"
                        onClick={() => onApproval(item)}
                      >
                        <CheckCircle size={16} weight="bold" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-neutral-800">
                    {item.nama_nasabah ||
                      item.member_name ||
                      item.user_id ||
                      "-"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-neutral-800">
                    {item.item_name || "-"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="font-medium text-neutral-800">
                    {formatCurrency(
                      Number(item.item_price || item.amount_requested || 0) +
                        Number(item.operational_cost || 0)
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="font-bold text-emerald-500">
                    {formatCurrency(item.margin_amount || 0)}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="font-medium text-neutral-800">
                    {item.cooperation_months} Bln
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="font-medium text-neutral-800">
                    {formatCurrency(item.monthly_installment || 0)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="font-medium text-neutral-800">
                    {formatCurrency(
                      Number(item.item_price || item.amount_requested || 0) +
                        Number(item.operational_cost || 0) -
                        Number(item.down_payment || 0) +
                        Number(item.margin_amount || 0)
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className="font-medium text-neutral-800">
                    {formatCurrency(
                      Number(item.item_price || item.amount_requested || 0) +
                        Number(item.operational_cost || 0) +
                        Number(item.margin_amount || 0) -
                        Number(item.paid_amount || 0)
                    )}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`inline-block rounded-full px-3 py-1.5 text-xs font-bold border ${statusStyle(item.status)}`}
                  >
                    {item.status}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PendanaanTable;
