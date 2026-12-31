import { Eye, Coins } from "phosphor-react";

const actionBtn = (variant = "primary") => {
  const base =
    "inline-flex items-center justify-center rounded-md text-sm font-medium shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: `${base} bg-navy-600 text-white hover:bg-navy-700 focus:ring-navy-600`,
  };
  return variants[variant];
};

const PurchaseListRows = ({
  items,
  formatRp,
  onViewDetail,
  onViewSetoran,
  selectedIds,
  onToggleSelect,
}) => {
  return (
    <>
      {items.map((item, index) => (
        <tr
          key={item.id || item.financing_id}
          className={index % 2 === 0 ? "bg-white" : "bg-neutral-50"}
        >
          {/* Checkbox */}
          <td className="px-3 py-2 text-center">
            <input
              type="checkbox"
              checked={selectedIds.includes(item.id || item.financing_id)}
              onChange={() => onToggleSelect(item.id || item.financing_id)}
              className="rounded border-neutral-300 text-navy-600 focus:ring-navy-600 hover:bg-neutral-50"
            />
          </td>

          {/* Action column */}
          <td className="px-3 py-2 text-center">
            {item.status === "pending" && (
              <button
                className={actionBtn("primary")}
                onClick={() => onViewDetail(item.id || item.financing_id)}
                title="Lihat Detail"
              >
                <Eye size={16} weight="bold" aria-hidden="true" />
              </button>
            )}
            {item.status === "setoran" && (
              <button
                className={actionBtn("primary")}
                onClick={() => onViewSetoran(item.id || item.financing_id)}
                title="Lihat Setoran"
              >
                <Coins size={16} weight="bold" aria-hidden="true" />
              </button>
            )}
          </td>

          {/* Anggota */}
          <td className="px-3 py-2 text-center">{item.anggota}</td>

          {/* Category */}
          <td className="px-3 py-2 text-center">{item.category}</td>

          {/* Nama Barang */}
          <td className="px-3 py-2 text-center">{item.namaBarang}</td>

          {/* Total Jual Beli */}
          <td className="px-3 py-2 text-right">{formatRp(item.totalJualBeli)}</td>

          {/* DP */}
          <td className="px-3 py-2 text-right">{formatRp(item.dp)}</td>

          {/* Tenor */}
          <td className="px-3 py-2 text-center">{item.cooperation_months}</td>

          {/* Sisa Tenor */}
          <td className="px-3 py-2 text-center">{item.sisaTenor}</td>

          {/* Cicilan */}
          <td className="px-3 py-2 text-right">{formatRp(item.cicilan)}</td>

          {/* Piutang */}
          <td className="px-3 py-2 text-right">{formatRp(item.piutang)}</td>

          {/* Diskon Pelunasan */}
          <td className="px-3 py-2 text-right">
            {formatRp(item.diskonPelunasan)}
          </td>

          {/* Sisa Cicilan */}
          <td className="px-3 py-2 text-right">{formatRp(item.sisaCicilan)}</td>

          {/* Status Cicilan */}
          <td className="px-3 py-2 text-center">{item.status}</td>
        </tr>
      ))}
    </>
  );
};

export default PurchaseListRows;
