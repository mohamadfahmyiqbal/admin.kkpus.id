export const NeracaTab = ({ jurnal, formatRupiah }) => {
  const kasTotal = jurnal?.saldo_akhir?.kas?.total || 0;
  const piutangTotal = jurnal?.saldo_akhir?.piutang?.total || 0;
  const hibahTotal = jurnal?.saldo_akhir?.hibah?.total || 0;
  const bebanTotal = jurnal?.saldo_akhir?.beban?.total || 0;
  const hutangTotal = jurnal?.saldo_akhir?.hutang?.total || 0;
  const aktivaTetapTotal = jurnal?.saldo_akhir?.aktiva_tetap?.total || 0;

  const totalAktivaLancar = kasTotal + piutangTotal;
  const totalAktiva = totalAktivaLancar + aktivaTetapTotal;
  const totalPasiva = hutangTotal + hibahTotal - bebanTotal;

  return (
    <div className="p-3 md:p-4">
      <div className="row g-4">
        <div className="col-12">
          <div className="border border-neutral-200 shadow-sm">
            <div className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse mb-0 compact-table">
                  <caption className="visually-hidden">
                    Laporan neraca pinjaman lunak — aktiva dan kewajiban per tahun berjalan
                  </caption>
                  <thead className="bg-neutral-100 align-middle">
                    <tr>
                      <th className="border border-neutral-200">Keterangan</th>
                      <th className="border border-neutral-200 text-end">Tahun Berjalan</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-neutral-100">
                      <td colSpan="2" className="font-bold text-primary border border-neutral-200">
                        AKTIVA
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="2" className="font-medium text-neutral-900 bg-neutral-100 border border-neutral-200">
                        Aktiva Lancar
                      </td>
                    </tr>
                    <tr>
                      <td className="text-neutral-500 pl-5 border border-neutral-200">
                        Kas Pinjaman Lunak
                      </td>
                      <td className="text-end font-medium border border-neutral-200">
                        {formatRupiah(kasTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-neutral-500 pl-5 border border-neutral-200">
                        Piutang Pinjaman Lunak Anggota
                      </td>
                      <td className="text-end font-medium border border-neutral-200">
                        {formatRupiah(piutangTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-medium text-end border border-neutral-200">
                        Total Aktiva Lancar
                      </td>
                      <td className="text-end font-bold border border-neutral-200">
                        {formatRupiah(totalAktivaLancar)}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-medium text-dark bg-neutral-100 border-t border-neutral-200 text-end border border-neutral-200">
                        Total Aktiva Tetap
                      </td>
                      <td className="text-end font-bold bg-neutral-100 border-t border-neutral-200 border border-neutral-200">
                        {formatRupiah(aktivaTetapTotal)}
                      </td>
                    </tr>
                    <tr className="bg-neutral-100">
                      <td className="font-bold border border-neutral-200">Total Aktiva</td>
                      <td className="text-end font-bold text-primary border border-neutral-200">
                        {formatRupiah(totalAktiva)}
                      </td>
                    </tr>

                    <tr className="bg-neutral-100">
                      <td colSpan="2" className="font-bold text-primary border-t border-neutral-200 border border-neutral-200">
                        PASIVA
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="2" className="font-medium text-dark bg-neutral-100 border-t border-neutral-200 border border-neutral-200">
                        Hutang
                      </td>
                    </tr>
                    <tr>
                      <td className="text-neutral-500 pl-5 border border-neutral-200">
                        Hutang Kas
                      </td>
                      <td className="text-end font-medium border border-neutral-200">
                        {formatRupiah(hutangTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-medium text-end border border-neutral-200">
                        Total Hutang
                      </td>
                      <td className="text-end font-bold border border-neutral-200">
                        {formatRupiah(hutangTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="2" className="font-medium text-dark bg-neutral-100 border-t border-neutral-200 border border-neutral-200">
                        Modal
                      </td>
                    </tr>
                    <tr>
                      <td className="text-neutral-500 pl-5 border border-neutral-200">
                        Modal Pinjaman Lunak
                      </td>
                      <td className="text-end font-medium border border-neutral-200">
                        {formatRupiah(hibahTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-medium text-end border border-neutral-200">
                        Total Modal
                      </td>
                      <td className="text-end font-bold border border-neutral-200">
                        {formatRupiah(hibahTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan="2" className="font-medium text-dark bg-neutral-100 border-t border-neutral-200 border border-neutral-200">
                        Beban
                      </td>
                    </tr>
                    <tr>
                      <td className="text-neutral-500 pl-5 border border-neutral-200">
                        Beban Pinjaman Tak Tertagih
                      </td>
                      <td className="text-end font-medium border border-neutral-200">
                        -{formatRupiah(bebanTotal)}
                      </td>
                    </tr>
                    <tr>
                      <td className="font-medium text-end border border-neutral-200">
                        Total Beban
                      </td>
                      <td className="text-end font-bold border border-neutral-200">
                        -{formatRupiah(bebanTotal)}
                      </td>
                    </tr>
                    <tr className="bg-neutral-100">
                      <td className="font-bold border border-neutral-200">Total Pasiva</td>
                      <td className="text-end font-bold text-primary border border-neutral-200">
                        {formatRupiah(totalPasiva)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeracaTab;
