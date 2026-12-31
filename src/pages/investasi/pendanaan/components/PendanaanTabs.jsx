import { useState } from "react";
import PendanaanTable from "./PendanaanTable";

const PendanaanTabs = ({
  transactions = [],
  pendingCount = 0,
  formatCurrency,
  onDetail,
  onSetoran,
  onApproval,
}) => {
  const [activeKey, setActiveKey] = useState("transaksi");

  const tab = (key, label, badge) => {
    const active = activeKey === key;
    return (
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onClick={() => setActiveKey(key)}
        className={`py-2 px-1 text-sm font-medium border-b-2 ${
          active
            ? "border-emerald-600 text-emerald-600"
            : "border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-200"
        }`}
      >
        {label}
        {badge}
      </button>
    );
  };

  return (
    <div className="bg-white border border-neutral-200 shadow-sm rounded-xl overflow-hidden">
      <div className="border-b border-neutral-200">
        <div className="flex flex-nowrap gap-3 overflow-x-auto pb-1" role="tablist" aria-label="Kategori transaksi pendanaan syariah">
          {tab(
            "transaksi",
            "Daftar Transaksi",
            null
          )}
          {tab(
            "approval",
            "Approval Pengajuan",
            pendingCount > 0 && (
              <span className="ml-1 inline-block rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-700">
                {pendingCount}
              </span>
            )
          )}
        </div>
      </div>
      <div className="p-4">
        {activeKey === "transaksi" ? (
          <PendanaanTable
            items={transactions.filter((i) => i.status !== "PENDING")}
            isApproval={false}
            formatCurrency={formatCurrency}
            onDetail={onDetail}
            onSetoran={onSetoran}
            onApproval={onApproval}
          />
        ) : (
          <PendanaanTable
            items={transactions.filter((i) => i.status === "PENDING")}
            isApproval={true}
            formatCurrency={formatCurrency}
            onDetail={onDetail}
            onSetoran={onSetoran}
            onApproval={onApproval}
          />
        )}
      </div>
    </div>
  );
};

export default PendanaanTabs;
