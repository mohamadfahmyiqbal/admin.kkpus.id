import { useState, useEffect, useCallback } from "react";
import { FaPlus, FaSave, FaEdit, FaTrash, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import Swal from "sweetalert2";
import billingService from "../../utils/api/UBilling";
import TailwindModal from "../../components/ui/TailwindModal";

const CooperativeBankConfigPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    bank_code: "",
    bank_name: "",
    account_number: "",
    account_holder: "",
    branch: "",
    instructions: "",
    is_active: true,
  });

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await billingService.getCooperativeBanks();
      if (res.data?.status) {
        setAccounts(res.data.data || []);
      } else {
        setError(res.data?.message || "Gagal mengambil data rekening koperasi.");
      }
    } catch (err) {
      setError("Gagal mengambil data rekening koperasi. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const resetForm = () => {
    setForm({
      bank_code: "",
      bank_name: "",
      account_number: "",
      account_holder: "",
      branch: "",
      instructions: "",
      is_active: true,
    });
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!form.bank_code.trim()) errors.bank_code = "Kode bank wajib diisi";
    if (!form.bank_name.trim()) errors.bank_name = "Nama bank wajib diisi";
    if (!form.account_number.trim()) errors.account_number = "Nomor rekening wajib diisi";
    if (!form.account_holder.trim()) errors.account_holder = "Nama pemilik rekening wajib diisi";
    return errors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      Swal.fire({ icon: "warning", title: "Validasi Gagal", text: "Lengkapi semua field wajib." });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await billingService.updateCooperativeBank(editingId, {
          bank_code: form.bank_code.toUpperCase(),
          bank_name: form.bank_name,
          account_number: form.account_number,
          account_holder: form.account_holder,
          branch: form.branch || null,
          instructions: form.instructions || null,
          is_active: form.is_active,
        });
        Swal.fire({ icon: "success", title: "Berhasil", text: "Rekening bank berhasil diperbarui." });
      } else {
        await billingService.createCooperativeBank({
          bank_code: form.bank_code.toUpperCase(),
          bank_name: form.bank_name,
          account_number: form.account_number,
          account_holder: form.account_holder,
          branch: form.branch || null,
          instructions: form.instructions || null,
          is_active: form.is_active,
        });
        Swal.fire({ icon: "success", title: "Berhasil", text: "Rekening bank berhasil ditambahkan." });
      }
      setShowModal(false);
      resetForm();
      await fetchAccounts();
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menyimpan rekening bank.";
      Swal.fire({ icon: "error", title: "Gagal", text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (account) => {
    setEditingId(account.id);
    setForm({
      bank_code: account.bank_code || "",
      bank_name: account.bank_name || "",
      account_number: account.account_number || "",
      account_holder: account.account_holder || "",
      branch: account.branch || "",
      instructions: account.instructions || "",
      is_active: account.is_active !== false,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Nonaktifkan Rekening?",
      text: "Rekening akan dinonaktifkan dan tidak akan tersedia untuk pembayaran anggota. Data transaksi lama tetap aman.",
      showCancelButton: true,
      confirmButtonText: "Ya, Nonaktifkan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#dc3545",
    });

    if (!result.isConfirmed) return;

    try {
      await billingService.deleteCooperativeBank(id);
      Swal.fire({ icon: "success", title: "Berhasil", text: "Rekening bank telah dinonaktifkan." });
      await fetchAccounts();
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal menonaktifkan rekening bank.";
      Swal.fire({ icon: "error", title: "Gagal", text: msg });
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10">
        <svg
          className="animate-spin h-8 w-8 text-primary mb-3"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
        <p className="mt-3 text-gray-400 font-semibold">Memuat data rekening koperasi...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl p-4 shadow-sm border border-red-200 bg-red-50 text-red-800 flex items-start gap-3">
        <svg className="flex-shrink-0 w-6 h-6 text-red-700" fill="currentColor" viewBox="0 0 20 20"><path d="M2.93 6l1.07-1.07a1.998 1.998 0 012.83 0L8.9 4.1a1.998 1.998 0 012.83 0l1.07 1.07L10 8.4l-2.83 2.83a1.998 1.998 0 010 2.83l-1.07.93a1.998 1.998 0 01-2.83 0l-1.07-1.07a1.998 1.998 0 010-2.83l2.16-2.16L2.93 6zM8 10a2 2 0 11-4 0 2 2 0 014 0zm7.06-4.94a1.996 1.996 0 012.83 0l1.07 1.07a2 2 0 11-2.83 2.83l-1.07-1.07a1.996 1.996 0 010-2.83l1.07-1.07zM2 4.99a2 2 0 012.02 0L10 15.01l6.98-7.02a2 2 0 010 2.83L14.02 22 2 4.99z"/></svg>
        <div>
          <h5 className="font-bold mb-1">Gagal Memuat Data</h5>
          <p className="mb-0">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-full py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h4 className="font-bold mb-0 text-primary flex items-center gap-2">
            <svg className="h-4 w-4 text-emerald-600" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
            Kelola Rekening Koperasi
          </h4>
          <p className="text-gray-500 mb-0 text-sm">
            Daftar rekening bank resmi koperasi yang ditampilkan kepada anggota saat pembayaran tagihan.
          </p>
        </div>
        <button
          type="button"
          className="px-4 py-2 bg-primary text-white rounded-full shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2"
          onClick={() => { resetForm(); setShowModal(true); }}
        >
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
          Tambah Rekening
        </button>
      </div>

      {accounts.length === 0 && (
        <div className="text-center p-8">
          <p className="text-gray-500 mb-0">Belum ada rekening bank koperasi terdaftar.</p>
          <button
            type="button"
            className="mt-4 px-4 py-2 border border-primary rounded-full shadow-sm text-primary hover:bg-primary/10 transition-colors flex items-center gap-2 mx-auto"
            onClick={() => { resetForm(); setShowModal(true); }}
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            Tambah Rekening Pertama
          </button>
        </div>
      )}

      {accounts.length > 0 && (
        <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm caption-bottom">
              <caption className="sr-only text-sm text-gray-500 mb-4">Daftar rekening bank koperasi — kode bank, nama, nomor rekening, pemilik, cabang, status, dan aksi</caption>
              <thead className="bg-gray-100 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-500">Kode Bank</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Nama Bank</th>
                  <th className="px-4 py-3 font-medium text-gray-500 text-center">Nomor Rekening</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Pemilik Rekening</th>
                  <th className="px-4 py-3 font-medium text-gray-500 text-center">Cabang</th>
                  <th className="px-4 py-3 font-medium text-gray-500 text-center">Status</th>
                  <th className="px-4 py-3 font-medium text-gray-500 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary text-white uppercase tracking-tighter">
                        {acc.bank_code || "-"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{acc.bank_name || "-"}</td>
                    <td className="px-4 py-3 text-center font-bold text-primary font-mono">
                      {acc.account_number || "-"}
                    </td>
                    <td className="px-4 py-3">{acc.account_holder || "-"}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs text-gray-400">{acc.branch || "-"}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${acc.is_active ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                        {acc.is_active ? "Aktif" : "Tidak Aktif"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          className="w-7 h-7 rounded-full border border-primary text-primary flex items-center justify-center hover:bg-primary/10 transition-colors"
                          onClick={() => handleEdit(acc)}
                        >
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
                        </button>
                        <button
                          className="w-7 h-7 rounded-full border border-red-500 text-red-500 flex items-center justify-center hover:bg-red-50 transition-colors ml-1"
                          onClick={() => handleDelete(acc.id)}
                        >
                          <svg className="h-3 w-3 fill-current text-red-500" viewBox="0 0 20 20"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Rekening */}
      <TailwindModal show={showModal} onHide={() => { setShowModal(false); resetForm(); }} centered className="shadow-2xl border-none">
        <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-2xl flex flex-col pointer-events-auto w-full max-w-lg">
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-700">
            <h3 className="text-lg font-bold text-primary">{editingId ? "Edit Rekening Bank" : "Tambah Rekening Bank"}</h3>
          </div>
          <div className="px-6 py-4 flex-1 overflow-y-auto">
            <form onSubmit={handleSave}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kode Bank
                  </label>
                  <input
                    type="text"
                    name="bank_code"
                    value={form.bank_code}
                    onChange={handleChange}
                    placeholder="Contoh: BCA"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Bank
                  </label>
                  <input
                    type="text"
                    name="bank_name"
                    value={form.bank_name}
                    onChange={handleChange}
                    placeholder="Contoh: Bank Central Asia (BCA)"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nomor Rekening
                </label>
                <input
                  type="text"
                  name="account_number"
                  value={form.account_number}
                  onChange={handleChange}
                  placeholder="Contoh: 8830192831"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Pemilik Rekening
                </label>
                <input
                  type="text"
                  name="account_holder"
                  value={form.account_holder}
                  onChange={handleChange}
                  placeholder="Contoh: KOPERASI KKPUS MANDIRI"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cabang (Opsional)
                </label>
                <input
                  type="text"
                  name="branch"
                  value={form.branch}
                  onChange={handleChange}
                  placeholder="Contoh: Cabang Utama Jakarta"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Instruksi Transfer (Opsional)
                </label>
                <textarea
                  rows={3}
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  placeholder="Contoh: Transfer ke rekening ini dengan keterangan Nama Lengkap"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
              <div className="mt-4">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                    disabled={accounts.length === 1 && accounts[0].id === editingId && form.is_active === false}
                  />
                  <span className="text-sm text-gray-700">Aktifkan rekening ini untuk pembayaran anggota</span>
                </label>
                {accounts.length === 1 && editingId && (
                  <p className="mt-1 text-xs text-gray-500">Minimal satu rekening harus tetap aktif.</p>
                )}
              </div>
            </form>
          </div>
          <div className="px-6 py-3 border-t border-neutral-200 dark:border-neutral-700 flex justify-end gap-2">
            <button
              type="button"
              className="px-3 py-1 border border-gray-300 rounded-md shadow-sm text-gray-700 hover:bg-gray-100 transition-colors"
              onClick={() => { setShowModal(false); resetForm(); }}
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-1 bg-primary text-white rounded-full shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSave} disabled={saving}
            >
              {saving ? (
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>
              ) : (
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
              )}
              <span>{editingId ? "Simpan Perubahan" : "Simpan Rekening"}</span>
            </button>
          </div>
        </div>
      </TailwindModal>
    </div>
  );
};

export default CooperativeBankConfigPage;