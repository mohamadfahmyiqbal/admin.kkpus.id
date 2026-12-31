const renderValue = (v, formatRupiah) => {
  if (typeof v === "string") return v;
  return formatRupiah(v);
};

const JurnalCardTable = ({ title, caption, rows, saldoAkhir, formatRupiah }) => (
  <div className="col-12">
    <h6 className="mb-0 font-bold text-neutral-900 border-bottom border-neutral-200 px-2 py-2">
      {title}
    </h6>
    <div className="p-3 overflow-x-auto border-b border-neutral-200 rounded-lg shadow-sm">
      <table className="w-full text-nowrap compact-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead className="bg-neutral-100">
          <tr>
            <th rowSpan="2" className="border border-neutral-200 align-middle">
              No
            </th>
            <th rowSpan="2" className="border border-neutral-200 align-middle">
              Keterangan
            </th>
            <th colSpan="3" className="border border-neutral-200 text-center border-bottom-0">
              Tahun Berjalan
            </th>
          </tr>
          <tr>
            <th className="border border-neutral-200 text-end">Debet</th>
            <th className="border border-neutral-200 text-end">Kredit</th>
            <th className="border border-neutral-200 text-end">Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx}>
              <td className="border text-center">{row.no}</td>
              <td className="border">{row.keterangan}</td>
              <td className="border text-end text-success">
                {renderValue(row.debet, formatRupiah)}
              </td>
              <td className="border text-end text-danger">
                {renderValue(row.kredit, formatRupiah)}
              </td>
              <td className="border text-end font-medium text-primary">
                {renderValue(row.total, formatRupiah)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan="4" className="border text-end text-primary">
              Saldo Akhir
            </td>
            <td className="border text-end font-medium text-primary">
              {renderValue(saldoAkhir, formatRupiah)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
);

const JurnalTab = ({ jurnal, formatRupiah }) => {
  return (
    <div className="p-3 md:p-4">
      <div className="row g-4">
        {/* 1. Kas Pinjaman Lunak */}
        <JurnalCardTable
          title="1. Kas Pinjaman Lunak"
          caption="Ringkasan kas pinjaman lunak yang mencakup saldo awal, hibah SHU CSR, pengembalian, penyaluran, dan kerugian pinjaman lunak"
          rows={[
            {
              no: 1,
              keterangan: "Saldo Awal",
              debet: jurnal?.saldo_awal?.kas?.debet || 0,
              kredit: jurnal?.saldo_awal?.kas?.kredit || 0,
              total: jurnal?.saldo_awal?.kas?.total || 0,
            },
            {
              no: 2,
              keterangan: "Hibah SHU CSR",
              debet: jurnal?.mutasi?.hibah?.total || 0,
              kredit: 0,
              total: jurnal?.mutasi?.hibah?.total || 0,
            },
            {
              no: 3,
              keterangan: "Pengembalian Pinjaman Lunak dari Anggota",
              debet: 0,
              kredit: jurnal?.mutasi?.piutang?.kredit || 0,
              total: jurnal?.mutasi?.piutang?.kredit || 0,
            },
            {
              no: 4,
              keterangan: "Penyaluran Pinjaman Lunak",
              debet: 0,
              kredit: jurnal?.mutasi?.piutang?.debet || 0,
              total: jurnal?.mutasi?.piutang?.debet || 0,
            },
            {
              no: 5,
              keterangan: "Kerugian Pinjaman Lunak",
              debet: "Tidak tersedia",
              kredit: "Tidak tersedia",
              total: "Tidak tersedia",
            },
          ]}
          saldoAkhir={jurnal?.saldo_akhir?.kas?.total || 0}
          formatRupiah={formatRupiah}
        />

        {/* 2. Piutang Pinjaman Anggota */}
        <JurnalCardTable
          title="2. Piutang Pinjaman Anggota"
          caption="Ringkasan piutang pinjaman anggota yang mencakup saldo awal, penyaluran, pengembalian, dan kerugian pinjaman lunak"
          rows={[
            {
              no: 1,
              keterangan: "Saldo Awal",
              debet: jurnal?.saldo_awal?.piutang?.debet || 0,
              kredit: jurnal?.saldo_awal?.piutang?.kredit || 0,
              total: jurnal?.saldo_awal?.piutang?.total || 0,
            },
            {
              no: 2,
              keterangan: "Penyaluran Pinjaman Lunak",
              debet: jurnal?.mutasi?.piutang?.debet || 0,
              kredit: 0,
              total: jurnal?.mutasi?.piutang?.debet || 0,
            },
            {
              no: 3,
              keterangan: "Pengembalian Pinjaman Lunak dari Anggota",
              debet: 0,
              kredit: jurnal?.mutasi?.piutang?.kredit || 0,
              total: jurnal?.mutasi?.piutang?.kredit || 0,
            },
            {
              no: 4,
              keterangan: "Kerugian Pinjaman Lunak",
              debet: "Tidak tersedia",
              kredit: jurnal?.mutasi?.beban?.total || 0,
              total: jurnal?.mutasi?.beban?.total || 0,
            },
          ]}
          saldoAkhir={jurnal?.saldo_akhir?.piutang?.total || 0}
          formatRupiah={formatRupiah}
        />

        {/* 3. Hibah dari SHU (CSR Modal) */}
        <JurnalCardTable
          title="3. Hibah dari SHU (CSR Modal)"
          caption="Ringkasan hibah dari SHU CSR modal yang mencakup saldo awal dan mutasi hibah SHU CSR"
          rows={[
            {
              no: 1,
              keterangan: "Saldo Awal",
              debet: jurnal?.saldo_awal?.hibah?.debet || 0,
              kredit: jurnal?.saldo_awal?.hibah?.kredit || 0,
              total: jurnal?.saldo_awal?.hibah?.total || 0,
            },
            {
              no: 2,
              keterangan: "Hibah SHU CSR",
              debet: jurnal?.mutasi?.hibah?.debet || 0,
              kredit: jurnal?.mutasi?.hibah?.kredit || 0,
              total: jurnal?.mutasi?.hibah?.total || 0,
            },
          ]}
          saldoAkhir={jurnal?.saldo_akhir?.hibah?.total || 0}
          formatRupiah={formatRupiah}
        />

        {/* 4. Beban Hutang Pinjaman Tak Tertagih */}
        <JurnalCardTable
          title="4. Beban Hutang Pinjaman Tak Tertagih"
          caption="Ringkasan beban hutang pinjaman tak tertagih yang mencakup saldo awal dan kerugian pinjaman lunak"
          rows={[
            {
              no: 1,
              keterangan: "Saldo Awal",
              debet: jurnal?.saldo_awal?.beban?.debet || 0,
              kredit: jurnal?.saldo_awal?.beban?.kredit || 0,
              total: jurnal?.saldo_awal?.beban?.total || 0,
            },
            {
              no: 2,
              keterangan: "Kerugian Pinjaman Lunak",
              debet: jurnal?.mutasi?.beban?.debet || 0,
              kredit: jurnal?.mutasi?.beban?.kredit || 0,
              total: jurnal?.mutasi?.beban?.total || 0,
            },
          ]}
          saldoAkhir={jurnal?.saldo_akhir?.beban?.total || 0}
          formatRupiah={formatRupiah}
        />
      </div>
    </div>
  );
};

export { JurnalTab };
export default JurnalTab;
