import { useState } from "react";
import { Plus } from "phosphor-react";
import Swal from "sweetalert2";
import jualBeliService from "../../../../utils/api/UJualBeli";
import TailwindModal from "../../../../components/ui/TailwindModal";

const AktivaTetapTab = ({ loading, aktivaTetapData, formatRupiah, refreshData }) => {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    tanggal: "",
    no_transaksi: "",
    pic: "",
    keperluan: "",
    jenis: "DEBET",
    jumlah: "",
  });
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setShowModal(false);
    setForm({
      tanggal: "",
      no_transaksi: "",
      pic: "",
      keperluan: "",
      jenis: "DEBET",
      jumlah: "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await jualBeliService.createPinjamanAktivaTetap(form);
      if (res.data?.status) {
        Swal.fire("Berhasil", "Data Aktiva Tetap berhasil ditambahkan", "success");
        resetForm();
        if (refreshData) refreshData();
      } else {
        Swal.fire("Gagal", res.data?.message || "Gagal menambahkan data", "error");
      }
    } catch (err) {
      Swal.fire(
        "Gagal",
        err.response?.data?.message || err.message || "Terjadi kesalahan",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-3 md:p-4">
      <div className="flex justify-between items-center mb-3">
        <h5 className="mb-0 font-bold">Daftar Transaksi Aktiva Tetap</h5>
        <button
          type="button"
          className="bg-navy-600 text-white hover:bg-navy-700 shadow-sm inline-flex items-center rounded-md px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-navy-600/30"
          onClick={() => setShowModal(true)}
        >
          <Plus className="mr-1" aria-hidden="true" /> Tambah Transaksi
        </button>
      </div>

      <div className="overflow-x-auto border border-neutral-200 rounded-lg shadow-sm">
        <table className="w-full border-collapse text-nowrap compact-table custom-table-admin">
          <caption className="visually-hidden">
            Daftar aktiva tetap pinjaman — bulan, detail, jumlah, dan status penyusutan
          </caption>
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
                <td colSpan="8" className="border text-center py-4 text-muted small">
                  Memuat data...
                </td>
              </tr>
            ) : !aktivaTetapData || aktivaTetapData.length === 0 ? (
              <tr>
                <td colSpan="8" className="border text-center text-muted py-4">
                  Belum ada data laporan aktiva tetap
                </td>
              </tr>
            ) : (
              aktivaTetapData.map((item, idx) => (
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

      <TailwindModal show={showModal} onHide={resetForm} size="lg">
        <div className="px-6 py-4">
          <h2 className="text-lg font-semibold text-neutral-900 mb-2">
            Tambah Transaksi Aktiva Tetap
          </h2>
          <button
            type="button"
            className="absolute right-3 top-3 text-neutral-400 hover:text-neutral-600 focus:outline-none"
            onClick={resetForm}
            aria-label="Tutup"
          >
            &times;
          </button>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Tanggal
              </label>
              <input
                type="date"
                name="tanggal"
                value={form.tanggal}
                onChange={handleChange}
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                No Transaksi
              </label>
              <input
                type="text"
                aria-label="Filter AKT-001"
                name="no_transaksi"
                value={form.no_transaksi}
                onChange={handleChange}
                placeholder="AKT-001"
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                PIC
              </label>
              <input
                type="text"
                aria-label="Filter Nama Penanggung Jawab"
                name="pic"
                value={form.pic}
                onChange={handleChange}
                placeholder="Nama Penanggung Jawab"
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Keperluan
              </label>
              <textarea
                rows={2}
                name="keperluan"
                value={form.keperluan}
                onChange={handleChange}
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Jenis Transaksi
              </label>
              <select
                name="jenis"
                value={form.jenis}
                onChange={handleChange}
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              >
                <option value="DEBET">Debet (Penambahan Aktiva/Aset)</option>
                <option value="KREDIT">Kredit (Pengurangan Aktiva/Aset)</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Jumlah (Rp)
              </label>
              <input
                type="number"
                name="jumlah"
                value={form.jumlah}
                onChange={handleChange}
                min="1"
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-2">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="px-4 py-2 text-neutral-600 border border-neutral-300 rounded-md font-medium disabled:opacity-50 disabled:pointer-events-none hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-navy-600 text-white hover:bg-navy-700 shadow-sm px-4 py-2 rounded-md font-medium disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-navy-600/30"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      </TailwindModal>
    </div>
  );
};

export default AktivaTetapTab;
