import { Info, User, Tag, CurrencyDollar, Clock } from "phosphor-react";

const JualBeliInfoCard = ({ transaction, formatCurrency, isPelunasan }) => {
  return (
    <div className="mb-4">
      <h6 className="text-sm font-bold text-neutral-900 mb-3 flex items-center gap-2">
        <Info size={18} className="text-neutral-500" aria-hidden="true" />
        Informasi Pengajuan
      </h6>
      <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <User size={18} aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Nama Anggota</span>
          </div>
          <div className="text-right">
            <p className="mb-0 font-bold text-neutral-900 text-xs">
              {transaction.member_name || transaction.name}
            </p>
            <span className="text-xs text-neutral-500">
              ID:{" "}
              {transaction.member_id?.substring(0, 8) ||
                transaction.id?.substring(0, 8)}
            </span>
          </div>
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <Tag size={18} weight="fill" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Nama Barang</span>
          </div>
          <div className="text-right">
            <p className="mb-0 font-bold text-neutral-900 text-xs">
              {transaction.item_name ||
                transaction.item ||
                transaction.category}
            </p>
            {transaction.category &&
              transaction.category !==
                (transaction.item_name || transaction.item) && (
                <span className="text-xs text-neutral-500 block mt-0.5">
                  {transaction.category}
                </span>
              )}
          </div>
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <CurrencyDollar size={18} weight="fill" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">Harga & DP</span>
          </div>
          <div className="text-right">
            <p className="mb-0 font-bold text-neutral-900 text-xs">
              {formatCurrency(transaction.amount_requested)}
            </p>
            <span className="text-success font-bold text-xs block mt-0.5">
              DP: {formatCurrency(transaction.down_payment)}
            </span>
          </div>
        </div>

        <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-200 bg-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
              <CurrencyDollar size={18} weight="fill" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-neutral-500">
              Biaya Operasional
            </span>
          </div>
          <div className="text-right">
            <p className="mb-0 font-bold text-neutral-900 text-xs">
              {formatCurrency(transaction.operational_cost || 0)}
            </p>
          </div>
        </div>

        {!isPelunasan && (
          <div className="px-4 py-3 flex items-center justify-between bg-transparent">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-surface-100 p-2 rounded-full text-neutral-500 flex items-center justify-center">
                <Clock size={18} weight="fill" aria-hidden="true" />
              </div>
              <span className="text-xs font-medium text-neutral-500">Tenor</span>
            </div>
            <div className="text-right">
              <span
                className="bg-info bg-opacity-10 text-info border border-info border-opacity-25 rounded-full px-3 py-2 text-xs font-bold"
              >
                {transaction.tenure} Bulan
              </span>
              <span className="text-neutral-500 text-xs block mt-1">
                {formatCurrency(transaction.monthly_installment)}/bln
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JualBeliInfoCard;
