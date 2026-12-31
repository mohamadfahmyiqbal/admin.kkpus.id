export const ArisanJurnalTab = ({ loading, jurnal = {}, formatRupiah }) => {
  const debitTotal =
    (jurnal.totalSetoran || 0) +
    (jurnal.totalPenarikan || 0) +
    (jurnal.totalProgram || 0);
  const kreditTotal = debitTotal;

  return (
    <div className="p-3 p-md-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left align-middle border-collapse custom-table-admin compact-table">
          <caption className="sr-only">
            Jurnal arisan meliputi akun, deskripsi, debet, dan kredit untuk setoran, penarikan, dan program arisan
          </caption>
          <thead className="bg-neutral-50 sticky-top z-20" style={{ zIndex: 2 }}>
            <tr>
              <th
                className="align-middle font-medium text-neutral-500 text-xs text-start border-b border-r w-24"
                style={{ width: "100px" }}
              >
                Akun
              </th>
              <th className="align-middle font-medium text-neutral-500 text-xs text-start border-b border-r">
                Deskripsi
              </th>
              <th className="align-middle font-medium text-neutral-500 text-xs text-end border-b">
                Debit
              </th>
              <th className="align-middle font-medium text-neutral-500 text-xs text-end border-b">
                Kredit
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2" />
                  <div className="mt-2 text-neutral-500 font-medium text-xs">
                    Memuat data jurnal...
                  </div>
                </td>
              </tr>
            ) : Object.keys(jurnal).length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center bg-neutral-50 py-12">
                  <div className="flex flex-col items-center justify-center">
                    <h6 className="font-bold text-neutral-900 mb-1">
                      Belum ada data jurnal
                    </h6>
                    <p className="small text-neutral-500 mb-0">
                      Data jurnal arisan akan muncul di sini
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              <>
                <tr className="align-middle border-b" style={{ borderColor: "#f8fafc" }}>
                  <td className="text-neutral-500 border-r text-center" style={{ backgroundColor: "#fff" }}>
                    -
                  </td>
                  <td className="font-medium text-neutral-900 border-r" style={{ backgroundColor: "#fff" }}>
                    Setoran Cicilan Arisan
                  </td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatRupiah(jurnal.totalSetoran || 0)}
                  </td>
                  <td className="text-end text-neutral-500">-</td>
                </tr>
                <tr className="align-middle border-b" style={{ borderColor: "#f8fafc" }}>
                  <td className="text-neutral-500 border-r text-center" style={{ backgroundColor: "#fff" }}>
                    -
                  </td>
                  <td className="ps-5 font-medium text-neutral-500 border-r" style={{ backgroundColor: "#fff" }}>
                    Kas
                  </td>
                  <td className="text-end text-neutral-500">-</td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatRupiah(jurnal.totalSetoran || 0)}
                  </td>
                </tr>
                <tr className="align-middle border-b" style={{ borderColor: "#f8fafc" }}>
                  <td className="text-neutral-500 border-r text-center" style={{ backgroundColor: "#fff" }}>
                    -
                  </td>
                  <td className="font-medium text-neutral-900 border-r" style={{ backgroundColor: "#fff" }}>
                    Program Arisan
                  </td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatRupiah(jurnal.totalPenarikan || 0)}
                  </td>
                  <td className="text-end text-neutral-500">-</td>
                </tr>
                <tr className="align-middle border-b" style={{ borderColor: "#f8fafc" }}>
                  <td className="text-neutral-500 border-r text-center" style={{ backgroundColor: "#fff" }}>
                    -
                  </td>
                  <td className="ps-5 font-medium text-neutral-500 border-r" style={{ backgroundColor: "#fff" }}>
                    Penarikan Dana Arisan
                  </td>
                  <td className="text-end text-neutral-500">-</td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatRupiah(jurnal.totalPenarikan || 0)}
                  </td>
                </tr>
                <tr className="align-middle border-b" style={{ borderColor: "#f8fafc" }}>
                  <td className="text-neutral-500 border-r text-center" style={{ backgroundColor: "#fff" }}>
                    -
                  </td>
                  <td className="font-medium text-neutral-900 border-r" style={{ backgroundColor: "#fff" }}>
                    Program Arisan
                  </td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatRupiah(jurnal.totalProgram || 0)}
                  </td>
                  <td className="text-end text-neutral-500">-</td>
                </tr>
                <tr className="align-middle border-b" style={{ borderColor: "#f8fafc" }}>
                  <td className="text-neutral-500 border-r text-center" style={{ backgroundColor: "#fff" }}>
                    -
                  </td>
                  <td className="ps-5 font-medium text-neutral-500 border-r" style={{ backgroundColor: "#fff" }}>
                    Kas
                  </td>
                  <td className="text-end text-neutral-500">-</td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatRupiah(jurnal.totalProgram || 0)}
                  </td>
                </tr>
              </>
            )}
          </tbody>
          {Object.keys(jurnal).length > 0 && (
            <tfoot className="font-bold bg-neutral-100">
              <tr>
                <td colSpan="2" className="text-end text-uppercase text-xs text-neutral-500 tracking-widest border-r">
                  Total Keseluruhan
                </td>
                <td className="text-end text-neutral-900 text-sm">
                  {formatRupiah(debitTotal)}
                </td>
                <td className="text-end text-neutral-900 text-sm">
                  {formatRupiah(kreditTotal)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default ArisanJurnalTab;
