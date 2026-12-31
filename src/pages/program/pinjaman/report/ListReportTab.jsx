export const ListReportTab = ({
  loading,
  listData,
  listTotals,
  formatRupiah,
}) => {
  return (
    <div className="p-3 md:p-4">
      <div className="overflow-x-auto border border-neutral-200 rounded-lg shadow-sm">
        <table className="w-full border-collapse text-nowrap compact-table custom-table-admin">
          <caption className="visually-hidden">
            Laporan data pinjaman meliputi nama, keperluan, jumlah pinjaman,
            termin, pembayaran cicilan, sisa cicilan, cicilan tak tertagih, dan
            status
          </caption>
          <thead className="bg-neutral-100 text-center sticky z-20 top-0" style={{ zIndex: 2 }}>
            <tr>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle"
                style={{ width: "5%" }}
              >
                No
              </th>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle text-start"
                style={{ width: "20%" }}
              >
                Nama
              </th>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle text-start"
                style={{ width: "20%" }}
              >
                Keperluan
              </th>
              <th colSpan="3" className="border border-neutral-200 text-center">
                Jumlah Pinjaman
              </th>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle text-center"
                style={{ width: "5%" }}
              >
                Termin
              </th>
              <th colSpan="3" className="border border-neutral-200 text-center">
                Pembayaran Cicilan
              </th>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle text-end"
                style={{ width: "10%" }}
              >
                Sisa Cicilan
              </th>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle text-end"
                style={{ width: "10%" }}
              >
                Cicilan Tak Tertagih
              </th>
              <th
                rowSpan="2"
                className="border border-neutral-200 align-middle text-center"
                style={{ width: "10%" }}
              >
                Status
              </th>
            </tr>
            <tr>
              <th className="border border-neutral-200 text-end">Tahun Ini</th>
              <th className="border border-neutral-200 text-end">Thn Lalu</th>
              <th className="border border-neutral-200 text-end">
                2 Thn Lalu
              </th>
              <th className="border border-neutral-200 text-end">Tahun Ini</th>
              <th className="border border-neutral-200 text-end">Thn Lalu</th>
              <th className="border border-neutral-200 text-end">
                2 Thn Lalu
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="13" className="border text-center py-4 text-muted">
                  Memuat data...
                </td>
              </tr>
            ) : !listData || listData.length === 0 ? (
              <tr>
                <td colSpan="13" className="border text-center text-muted py-4">
                  Belum ada data laporan
                </td>
              </tr>
            ) : (
              listData.map((item, idx) => {
                const totalPinjaman =
                  (item.tahun_ini?.total || 0) +
                  (item.tahun_lalu?.total || 0) +
                  (item.tahun_lalu2?.total || 0);
                const totalCicilan =
                  (item.tahun_ini?.cicilan || 0) +
                  (item.tahun_lalu?.cicilan || 0) +
                  (item.tahun_lalu2?.cicilan || 0);
                const sisaCicilan = totalPinjaman - totalCicilan;

                return (
                  <tr key={idx}>
                    <td
                      className="border text-center"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      className="border font-medium"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {item.nama}
                    </td>
                    <td
                      className="border text-wrap"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {item.keperluan}
                    </td>
                    <td className="border text-end">
                      {formatRupiah(item.tahun_ini?.total || 0)}
                    </td>
                    <td className="border text-end">
                      {formatRupiah(item.tahun_lalu?.total || 0)}
                    </td>
                    <td
                      className="border text-end"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {formatRupiah(item.tahun_lalu2?.total || 0)}
                    </td>
                    <td
                      className="border text-center"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {item.termin ? `${item.termin} Bln` : "-"}
                    </td>
                    <td className="border text-end">
                      {formatRupiah(item.tahun_ini?.cicilan || 0)}
                    </td>
                    <td className="border text-end">
                      {formatRupiah(item.tahun_lalu?.cicilan || 0)}
                    </td>
                    <td
                      className="border text-end"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {formatRupiah(item.tahun_lalu2?.cicilan || 0)}
                    </td>
                    <td
                      className="border text-end"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      {formatRupiah(sisaCicilan)}
                    </td>
                    <td
                      className="border text-end"
                      style={{ borderRight: "1px solid #dee2e6" }}
                    >
                      Tidak tersedia
                    </td>
                    <td
                      className="border text-center"
                      style={{ borderRight: "2px solid #dee2e6" }}
                    >
                      <span
                        className={`badge ${item.status === "COMPLETED" ? "bg-success text-black" : "bg-warning text-black"} px-2.5 py-1 inline-flex items-center gap-1 text-[11px] font-semibold rounded`}
                      >
                        {item.status === "COMPLETED" ? "Lunas" : "Belum Lunas"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {listData && listData.length > 0 && (
            <tfoot className="bg-neutral-50 fw-bold sticky bottom-0" style={{ zIndex: 2 }}>
              <tr>
                <td
                  colSpan="3"
                  className="border text-center"
                  style={{ borderRight: "1px solid #dee2e6" }}
                >
                  Total Keseluruhan
                </td>
                <td className="border text-end text-primary">
                  {formatRupiah(listTotals?.tahun_ini?.total || 0)}
                </td>
                <td className="border text-end text-primary">
                  {formatRupiah(listTotals?.tahun_lalu?.total || 0)}
                </td>
                <td
                  className="border text-end text-primary"
                  style={{ borderRight: "1px solid #dee2e6" }}
                >
                  {formatRupiah(listTotals?.tahun_lalu2?.total || 0)}
                </td>
                <td
                  className="border text-center"
                  style={{ borderRight: "1px solid #dee2e6" }}
                >
                  -
                </td>
                <td className="border text-end text-primary">
                  {formatRupiah(listTotals?.tahun_ini?.cicilan || 0)}
                </td>
                <td className="border text-end text-primary">
                  {formatRupiah(listTotals?.tahun_lalu?.cicilan || 0)}
                </td>
                <td
                  className="border text-end text-primary"
                  style={{ borderRight: "1px solid #dee2e6" }}
                >
                  {formatRupiah(listTotals?.tahun_lalu2?.cicilan || 0)}
                </td>
                <td
                  className="border text-end text-danger"
                  style={{ borderRight: "1px solid #dee2e6" }}
                >
                  {formatRupiah(
                    (listTotals?.tahun_ini?.total || 0) +
                      (listTotals?.tahun_lalu?.total || 0) +
                      (listTotals?.tahun_lalu2?.total || 0) -
                      ((listTotals?.tahun_ini?.cicilan || 0) +
                        (listTotals?.tahun_lalu?.cicilan || 0) +
                        (listTotals?.tahun_lalu2?.cicilan || 0)),
                  )}
                </td>
                <td
                  className="border text-end text-danger"
                  style={{ borderRight: "1px solid #dee2e6" }}
                >
                  Tidak tersedia
                </td>
                <td
                  className="border text-center"
                  style={{ borderRight: "2px solid #dee2e6" }}
                >
                  -
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

export default ListReportTab;
