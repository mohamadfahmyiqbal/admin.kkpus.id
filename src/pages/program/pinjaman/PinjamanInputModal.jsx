import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FloppyDisk } from "phosphor-react";
import Swal from "sweetalert2";
import programService from "../../../utils/api/UProgram";

const PinjamanInputModal = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bulan: "",
    noTransaksi: "",
    pic: "",
    keperluan: "",
    jenis: "DEBET",
    jumlah: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "jumlah") {
      const raw = value.replace(/\D/g, "");
      const formatted = raw
        ? new Intl.NumberFormat("id-ID").format(Number(raw))
        : "";
      setFormData((prev) => ({ ...prev, [name]: formatted }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const numericAmount = parseFloat(formData.jumlah.replace(/\D/g, "")) || 0;
      if (!numericAmount || numericAmount <= 0 || numericAmount > 1e12) {
        Swal.fire({
          icon: "error",
          title: "Jumlah tidak valid",
          text: "Masukkan jumlah antara 0 dan 1.000.000.000.000",
          confirmButtonColor: "#d33",
        });
        setLoading(false);
        return;
      }

      const res = await programService.postInputModal({
        ...formData,
        jumlah: numericAmount,
        pic: "",
      });
      if (res.data?.status) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: res.data.message || "Data modal berhasil disimpan",
          confirmButtonColor: "#2563eb",
        });
        setFormData({
          bulan: "",
          noTransaksi: "",
          pic: "",
          keperluan: "",
          jenis: "DEBET",
          jumlah: "",
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal menyimpan data modal",
          confirmButtonColor: "#d33",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Terjadi Kesalahan",
        text: err?.response?.data?.message || "Koneksi ke server bermasalah",
        confirmButtonColor: "#d33",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-4 px-3 md:px-4 bg-neutral-50 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-3 animate-fade-in">
        <div>
          <p className="text-neutral-500 text-xs mb-0">
            Form input penambahan atau penarikan modal Pinjaman Lunak.
          </p>
        </div>
        <button
          type="button"
          className="border border-neutral-300 shadow-sm bg-white text-neutral-600 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-navy-600"
          onClick={() => navigate("/program/pinjaman")}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Kembali
        </button>
      </div>

      <div className="border shadow-sm rounded-xl overflow-hidden animate-fade-in">
        <div className="p-4 md:p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-900 mb-1" htmlFor="id-bulan">
                  Bulan / Tanggal <span className="text-danger">*</span>
                </label>
                <input
                  id="id-bulan"
                  type="date"
                  name="bulan"
                  value={formData.bulan}
                  onChange={handleChange}
                  required
                  className="block w-full border border-neutral-300 rounded-md shadow-sm text-lg py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-900 mb-1">
                  No Transaksi
                </label>
                <input
                  aria-label="Filter Auto-generate jika kosong"
                  type="text"
                  name="noTransaksi"
                  value={formData.noTransaksi}
                  onChange={handleChange}
                  placeholder="Auto-generate jika kosong"
                  className="block w-full border border-neutral-300 rounded-md shadow-sm text-lg py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-900 mb-1" htmlFor="id-pic">
                PIC (Person In Charge) <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="pic"
                value={formData.pic}
                readOnly
                className="block w-full border border-neutral-300 rounded-md shadow-sm bg-neutral-100 text-lg py-2 px-3 cursor-not-allowed focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium text-neutral-900 mb-1">
                Keperluan <span className="text-danger">*</span>
              </label>
              <textarea
                aria-label="Filter Contoh: Penambahan modal awal"
                rows={3}
                name="keperluan"
                value={formData.keperluan}
                onChange={handleChange}
                placeholder="Contoh: Penambahan modal awal"
                required
                className="block w-full border border-neutral-300 rounded-md shadow-sm text-lg py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-neutral-900 mb-1">
                  Jenis Transaksi <span className="text-danger">*</span>
                </label>
                <select
                  name="jenis"
                  value={formData.jenis}
                  onChange={handleChange}
                  required
                  className="block w-full border border-neutral-300 rounded-md shadow-sm text-lg py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                >
                  <option value="DEBET">Debet (Penambahan Modal)</option>
                  <option value="KREDIT">Kredit (Penarikan Modal)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-900 mb-1">
                  Jumlah (Rp) <span className="text-danger">*</span>
                </label>
                <input
                  aria-label="Filter 0"
                  type="text"
                  name="jumlah"
                  value={formData.jumlah}
                  onChange={handleChange}
                  placeholder="0"
                  required
                  className="block w-full border border-neutral-300 rounded-md shadow-sm text-lg py-2 px-3 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none"
                />
              </div>
            </div>

            <div className="grid justify-items-center pt-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-navy-600 text-white hover:bg-navy-700 shadow-sm inline-flex justify-center items-center gap-2 rounded-lg font-medium text-lg py-3 px-8 focus:outline-none focus:ring-2 focus:ring-navy-600/30 disabled:opacity-50 disabled:pointer-events-none"
              >
                <FloppyDisk size={20} aria-hidden="true" />
                {loading ? "Menyimpan..." : "Simpan Modal"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PinjamanInputModal;
