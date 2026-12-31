const InvestasiJurnalReportTab = ({ summaryData, loading, formatRupiah }) => {
  const { totalSetoran = 0, totalImbalHasil = 0, totalPengembalian = 0 } =
    summaryData || {};

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="inline-block h-4 w-4 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin mr-2" role="status" aria-hidden="true" />
        <span className="text-neutral-500 font-medium">Memuat data jurnal...</span>
      </div>
    );
  }

  return (
    <div className="jurnal-tab-wrapper p-4">
      <div className="mb-4">
        <h5 className="font-bold text-neutral-900 mb-1">Rekapitulasi Jurnal Investasi</h5>
        <p className="text-neutral-500 text-sm">
          Ringkasan total dana investasi terkumpul, proyeksi keuntungan, dan total liabilitas pengembalian dana.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:translate-y-2 hover:shadow-md transition-transform">
          <div className="p-4 flex align-items-center">
            <div className="bg-emerald-50 rounded-circle flex-shrink-0 text-emerald-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-neutral-500 text-xs uppercase tracking-wider mb-1">Total Investasi (Pokok)</p>
              <h4 className="font-bold text-neutral-900">
                {formatRupiah(totalSetoran)}
              </h4>
            </div>
          </div>
        </div>

        <div className="bg-info rounded-xl shadow-sm overflow-hidden hover:translate-y-2 hover:shadow-md transition-transform">
          <div className="p-4 flex align-items-center">
            <div className="bg-sky-50 rounded-circle flex-shrink-0 text-sky-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-neutral-500 text-xs uppercase tracking-wider mb-1">Total Proyeksi Imbal Hasil</p>
              <h4 className="font-bold text-neutral-900">
                {formatRupiah(totalImbalHasil)}
              </h4>
            </div>
          </div>
        </div>

        <div className="bg-emerald-50 text-emerald-600 rounded-xl shadow-sm overflow-hidden hover:translate-y-2 hover:shadow-md transition-transform">
          <div className="p-4 flex align-items-center">
            <div className="rounded-circle flex-shrink-0">
              <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-neutral-500 text-xs uppercase tracking-wider mb-1">Total Liabilitas (Pengembalian)</p>
              <h4 className="font-bold text-white">
                {formatRupiah(totalPengembalian)}
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="border-b border-neutral-200 p-4">
          <h6 className="font-bold text-neutral-700 text-sm">Detail Akuntansi</h6>
        </div>
        <div className="p-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200">
            <tbody>
              <tr>
                <td className="text-neutral-500 text-sm font-medium" style={{ width: "30%" }}>
                  Debit (Kas/Bank Masuk)
                </td>
                <td className="font-bold text-neutral-900 text-end">
                  {formatRupiah(totalSetoran)}
                </td>
              </tr>
              <tr className="border-b border-neutral-200">
                <td className="text-neutral-500 py-3 font-medium">
                  Kredit (Liabilitas Sukuk)
                </td>
                <td className="font-bold text-navy-600 text-end">
                  {formatRupiah(totalSetoran)}
                </td>
              </tr>
              <tr>
                <td className="text-neutral-500 text-sm pt-3 font-medium">
                  Proyeksi Beban Imbal Hasil
                </td>
                <td className="font-bold text-neutral-900 pt-3 text-end">
                  {formatRupiah(totalImbalHasil)}
                </td>
              </tr>
              <tr className="border-b border-neutral-200">
                <td className="text-neutral-500 py-3 font-medium">
                  Kredit (Utang Bagi Hasil)
                </td>
                <td className="font-bold text-info text-end">
                  {formatRupiah(totalImbalHasil)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvestasiJurnalReportTab;