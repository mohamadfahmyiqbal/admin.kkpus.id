import React from 'react';
import { Button } from "react-bootstrap";
import { Eye, Coins } from "phosphor-react";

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
          className={index % 2 === 0 ? "bg-white" : "bg-light"}
        >
          {/* Checkbox */}
          <td className="px-3 py-2 text-center">
            <input
              type="checkbox"
              checked={selectedIds.includes(item.id || item.financing_id)}
              onChange={() => onToggleSelect(item.id || item.financing_id)}
            />
          </td>

          {/* Action column */}
          <td className="px-3 py-2 text-center">
            {item.status === "pending" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onViewDetail(item.id || item.financing_id)}
                title="Lihat Detail"
              >
                <Eye />
              </Button>
            )}
            {item.status === "setoran" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onViewSetoran(item.id || item.financing_id)}
                title="Lihat Setoran"
              >
                <Coins />
              </Button>
            )}
          </td>

          {/* Anggota */}
          <td className="px-3 py-2 text-center">{item.anggota}</td>

          {/* Category */}
          <td className="px-3 py-2 text-center">{item.category}</td>

          {/* Nama Barang */}
          <td className="px-3 py-2 text-center">{item.namaBarang}</td>

          {/* Total Jual Beli */}
          <td className="px-3 py-2 text-end">{formatRp(item.totalJualBeli)}</td>

          {/* DP */}
          <td className="px-3 py-2 text-end">{formatRp(item.dp)}</td>

          {/* Tenor */}
          <td className="px-3 py-2 text-center">{item.cooperation_months}</td>

          {/* Sisa Tenor */}
          <td className="px-3 py-2 text-center">{item.sisaTenor}</td>

          {/* Cicilan */}
          <td className="px-3 py-2 text-end">{formatRp(item.cicilan)}</td>

          {/* Piutang */}
          <td className="px-3 py-2 text-end">{formatRp(item.piutang)}</td>

          {/* Diskon Pelunasan */}
          <td className="px-3 py-2 text-end">
            {formatRp(item.diskonPelunasan)}
          </td>

          {/* Sisa Cicilan */}
          <td className="px-3 py-2 text-end">{formatRp(item.sisaCicilan)}</td>

          {/* Status Cicilan */}
          <td className="px-3 py-2 text-center">{item.status}</td>
        </tr>
      ))}
    </>
  );
};

export default PurchaseListRows;
