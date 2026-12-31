
export const ModalTab = ({ loading, modalData, formatRupiah }) => (
  <div className="p-3 md:p-4">
    <div className="overflow-x-auto border border-neutral-200 rounded-lg shadow-sm">
      <table
        className="w-full border-collapse text-nowrap compact-table custom-table-admin"
      >
        <caption className="visually-hidden">Laporan modal pinjaman — data anggota, keperluan, jumlah, termin, pembayaran cicilan, dan status</caption>
        <thead className="bg-neutral-100 text-center sticky z-20 top-0">
          <tr>
            <th rowSpan="2" className="border border-neutral-200 align-middle">
              No
            </th>
            <th rowSpan="2" className="border border-neutral-200 align-middle text-start">
              Bulan
            </th>
            <th rowSpan="2" className="border border-neutral-200 align-middle text-start">
              No Transaksi
            </th>
            <th rowSpan="2" className="border border-neutral-200 align-middle text-start">
              PIC
            </th>
            <th rowSpan="2" className="border border-neutral-200 align-middle text-start">
              Keperluan
            </th>
            <th colSpan="3" className="border border-neutral-200">Jumlah</th>
          </tr>
            <tr>
              <th className="border border-neutral-200 text-end">Debet</th>
              <th className="border border-neutral-200 text-end">Kredit</th>
              <th className="border border-neutral-200 text-end">Saldo</th>
            </tr>
        </thead>
        <tbody>
          {loading ? (
              <tr>
                <td colSpan="8" className="border text-center py-4 text-muted">
                  Memuat data...
                </td>
              </tr>
          ) : !modalData || modalData.length === 0 ? (
              <tr>
                <td colSpan="8" className="border text-center text-muted py-4">
                  Belum ada data laporan modal
                </td>
              </tr>
          ) : (
            modalData.map((item, idx) => (
              <tr key={item.id || idx}>
                <td className="border text-center">{idx + 1}</td>
                <td className="border">
                  {item.tanggal
                    ? new Date(item.tanggal).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "-"}
                </td>
                <td className="border">{item.no_transaksi}</td>
                <td className="border">{item.pic}</td>
                <td className="border text-wrap" style={{ minWidth: "200px" }}>
                  {item.keperluan}
                </td>
                <td className="border text-end text-success">
                  {item.jenis === "DEBET" ? formatRupiah(item.jumlah) : "-"}
                </td>
                <td className="border text-end text-danger">
                  {item.jenis === "KREDIT" ? formatRupiah(item.jumlah) : "-"}
                </td>
                <td className="border text-end font-bold text-primary">
                  {formatRupiah(item.saldo)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default ModalTab;
