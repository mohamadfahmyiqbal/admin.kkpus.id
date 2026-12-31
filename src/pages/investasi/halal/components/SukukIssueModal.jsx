import { useState, useEffect } from "react";
import TailwindModal from "../../../../components/ui/TailwindModal";
import Swal from "sweetalert2";
import api from "../../../../utils/api/common";

const inputClass =
  "block w-full px-3 py-2 text-neutral-900 placeholder:text-neutral-400 bg-white border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none";

const SukukIssueModal = ({ show, onHide, data, onSuccess }) => {
  const isEdit = !!data;
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    issue_name: "",
    issuer: "Koperasi Syariah",
    type: "Sukuk Mudharabah",
    total_amount: "",
    min_investment: "",
    coupon: "",
    tenor: "12 Bulan",
    price: 100,
    start_date: "",
    end_date: "",
    status: "OPEN",
  });

  useEffect(() => {
    if (data) {
      setForm({
        issue_name: data.issue_name || "",
        issuer: data.issuer || "Koperasi Syariah",
        type: data.type || "Sukuk Mudharabah",
        total_amount: data.total_amount || "",
        min_investment: data.min_investment || "",
        coupon: data.coupon || "",
        tenor: data.tenor || "12 Bulan",
        price: data.price || 100,
        start_date: data.start_date || "",
        end_date: data.end_date || "",
        status: data.status || "OPEN",
      });
    } else {
      setForm({
        issue_name: "",
        issuer: "Koperasi Syariah",
        type: "Sukuk Mudharabah",
        total_amount: "",
        min_investment: "",
        coupon: "",
        tenor: "12 Bulan",
        price: 100,
        start_date: "",
        end_date: "",
        status: "OPEN",
      });
    }
  }, [data, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/financing/sukuk/issue/${data.issue_id}`, form);
      } else {
        await api.post(`/financing/sukuk/issue`, form);
      }
      Swal.fire(
        "Berhasil",
        `Data investasi berhasil ${isEdit ? "diperbarui" : "disimpan"}`,
        "success"
      );
      if (onSuccess) onSuccess();
      onHide();
    } catch (err) {
      /* console.error: err */
      Swal.fire(
        "Gagal",
        err?.response?.data?.message || "Terjadi kesalahan",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" centered>
      <form onSubmit={handleSubmit}>
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
          <h2 className="font-bold text-neutral-900 text-lg">
            {isEdit ? "Edit" : "Tambah"} Investasi Halal (Sukuk)
          </h2>
          <button
            type="button"
            onClick={onHide}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Tutup"
          >
            &times;
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sukuk-issue-name" className="block text-sm font-medium text-neutral-700 mb-1">
                Nama Produk
              </label>
              <input
                id="sukuk-issue-name"
                type="text"
                name="issue_name"
                value={form.issue_name}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-issuer" className="block text-sm font-medium text-neutral-700 mb-1">
                Penerbit
              </label>
              <input
                id="sukuk-issuer"
                type="text"
                name="issuer"
                value={form.issuer}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-type" className="block text-sm font-medium text-neutral-700 mb-1">
                Kategori / Jenis
              </label>
              <input
                id="sukuk-type"
                type="text"
                name="type"
                value={form.type}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-total-amount" className="block text-sm font-medium text-neutral-700 mb-1">
                Target Pendanaan (Rp)
              </label>
              <input
                id="sukuk-total-amount"
                type="number"
                name="total_amount"
                value={form.total_amount}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-min-investment" className="block text-sm font-medium text-neutral-700 mb-1">
                Minimum Investasi (Rp)
              </label>
              <input
                id="sukuk-min-investment"
                type="number"
                name="min_investment"
                value={form.min_investment}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-coupon" className="block text-sm font-medium text-neutral-700 mb-1">
                Proyeksi Imbal Hasil (Kupon)
              </label>
              <input
                id="sukuk-coupon"
                type="text"
                name="coupon"
                placeholder="Cth: 8.0% p.a."
                value={form.coupon}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-tenor" className="block text-sm font-medium text-neutral-700 mb-1">
                Tenor
              </label>
              <input
                id="sukuk-tenor"
                type="text"
                name="tenor"
                value={form.tenor}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-price" className="block text-sm font-medium text-neutral-700 mb-1">
                Harga Sukuk per Lembar (Rp)
              </label>
              <input
                id="sukuk-price"
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-status" className="block text-sm font-medium text-neutral-700 mb-1">
                Status
              </label>
              <select
                id="sukuk-status"
                name="status"
                value={form.status}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="OPEN">OPEN</option>
                <option value="CLOSED">CLOSED</option>
                <option value="FULLY_PAID">FULLY_PAID</option>
              </select>
            </div>
            <div>
              <label htmlFor="sukuk-start-date" className="block text-sm font-medium text-neutral-700 mb-1">
                Tanggal Mulai
              </label>
              <input
                id="sukuk-start-date"
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sukuk-end-date" className="block text-sm font-medium text-neutral-700 mb-1">
                Tanggal Berakhir
              </label>
              <input
                id="sukuk-end-date"
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-neutral-200 pt-3 mt-3 px-4 pb-4">
          <button
            type="button"
            onClick={onHide}
            disabled={loading}
            className="bg-neutral-200 text-neutral-800 font-medium rounded-full px-4 py-2 hover:bg-neutral-300 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 text-white font-medium rounded-full px-4 py-2 hover:bg-emerald-700 transition-colors"
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </TailwindModal>
  );
};

export default SukukIssueModal;