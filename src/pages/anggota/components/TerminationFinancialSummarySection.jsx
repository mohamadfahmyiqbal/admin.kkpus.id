import { ArrowDownLeft, ArrowUpRight } from "phosphor-react";

const TerminationFinancialSummarySection = ({ financialSummary = {}, formatRp }) => {
  const totalHak =
    Number(financialSummary.simpanan_pokok || 0) +
    Number(financialSummary.simpanan_wajib || 0) +
    Number(financialSummary.simpanan_sukarela || 0) +
    Number(financialSummary.tabungan_reguler || 0);

  const totalKewajiban =
    Number(financialSummary.jual_beli_sisa_cicilan || 0) +
    Number(financialSummary.pinjaman_sisa_cicilan || 0) +
    Number(financialSummary.arisan_sisa_cicilan || 0);

  const row = (label, value, colorClass) => (
    <div className="mb-2 flex justify-between">
      <span className="text-neutral-500 font-medium text-sm">{label}</span>
      <span className={`font-bold ${colorClass} text-right`}>
        {formatRp(value)}
      </span>
    </div>
  );

  return (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">
        3. Ringkasan Hak & Kewajiban
      </h6>
      <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        {/* Hak / Aset Anggota */}
        <div>
          <div className="flex items-center mb-3">
            <ArrowDownLeft className="mr-2 text-emerald-500 text-sm" size={20} aria-hidden="true" />
            <h6 className="font-bold mb-0 text-emerald-600">Aset / Hak Anggota (Akan Dikembalikan)</h6>
          </div>
          <div className="bg-emerald-500/10 p-3 rounded-3">
            {row("Simpanan Pokok", financialSummary.simpanan_pokok, "text-emerald-600")}
            {row("Simpanan Wajib", financialSummary.simpanan_wajib, "text-emerald-600")}
            {row("Simpanan Sukarela", financialSummary.simpanan_sukarela, "text-emerald-600")}
            {row("Total Tabungan", financialSummary.tabungan_reguler, "text-emerald-600")}
            <hr className="my-2 border-emerald-500 border-opacity-25" />
            <div className="flex justify-between">
              <span className="font-bold text-neutral-900">Total Hak</span>
              <span className="font-bold text-emerald-600 text-right">{formatRp(totalHak)}</span>
            </div>
          </div>
        </div>

        {/* Kewajiban / Tagihan */}
        <div>
          <div className="flex items-center mb-3">
            <ArrowUpRight className="mr-2 text-red-500 text-sm" size={20} aria-hidden="true" />
            <h6 className="font-bold mb-0 text-red-600">Kewajiban / Tagihan (Harus Dilunasi)</h6>
          </div>
          <div className="bg-red-500/10 p-3 rounded-3">
            {row("Sisa Cicilan Jual Beli", financialSummary.jual_beli_sisa_cicilan, "text-red-600")}
            {row("Sisa Cicilan Pinjaman", financialSummary.pinjaman_sisa_cicilan, "text-red-600")}
            {row("Sisa Cicilan Arisan", financialSummary.arisan_sisa_cicilan, "text-red-600")}
            <hr className="my-2 border-red-500 border-opacity-25" />
            <div className="flex justify-between">
              <span className="font-bold text-neutral-900">Total Kewajiban</span>
              <span className="font-bold text-red-600 text-right">{formatRp(totalKewajiban)}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TerminationFinancialSummarySection;