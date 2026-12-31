import { useState, useEffect } from "react";
import { FaSyncAlt, FaSave } from "react-icons/fa";
import Swal from "sweetalert2";
import billingService from "../../utils/api/UBilling";

const PaymentFeeConfigPage = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  const fetchConfigs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await billingService.getPaymentFeeConfigs();
      if (res.data?.success) {
        setConfigs(res.data.data);
      } else {
        setError(res.data?.message || "Failed to fetch configurations.");
      }
    } catch (err) {
      /* console.error: err */
      setError("Gagal mengambil data konfigurasi. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const validateConfigs = () => {
    const errors = {};
    configs.forEach((item) => {
      const rowErrors = {};

      // Validate flat_fee
      if (item.fee_type !== "PERCENTAGE") {
        const flatFee = parseFloat(item.flat_fee);
        if (isNaN(flatFee) || item.flat_fee === "" || item.flat_fee === null) {
          rowErrors.flat_fee = "Biaya flat wajib diisi";
        } else if (flatFee < 0) {
          rowErrors.flat_fee = "Biaya flat tidak boleh negatif";
        }
      }

      // Validate percentage_fee
      if (item.fee_type !== "FLAT") {
        const pctFee = parseFloat(item.percentage_fee);
        if (isNaN(pctFee) || item.percentage_fee === "" || item.percentage_fee === null) {
          rowErrors.percentage_fee = "Biaya persentase wajib diisi";
        } else if (pctFee < 0) {
          rowErrors.percentage_fee = "Biaya persentase tidak boleh negatif";
        } else if (pctFee > 100) {
          rowErrors.percentage_fee = "Biaya persentase maksimal 100%";
        }
      }

      if (Object.keys(rowErrors).length > 0) {
        errors[item.id] = rowErrors;
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (id, field, value) => {
    // Sanitize input - only allow numbers and decimal point
    let sanitized = value;
    if (field === "flat_fee") {
      // Allow numbers only (no negative during typing, validation catches it)
      sanitized = value.replace(/[^0-9.]/g, "");
      // Only one decimal point
      const parts = sanitized.split(".");
      if (parts.length > 2) sanitized = parts[0] + "." + parts.slice(1).join("");
    } else if (field === "percentage_fee") {
      // Allow numbers and decimal point
      sanitized = value.replace(/[^0-9.]/g, "");
      const parts = sanitized.split(".");
      if (parts.length > 2) sanitized = parts[0] + "." + parts.slice(1).join("");
    }

    setConfigs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: sanitized } : item))
    );

    // Clear validation error for this field when user types
    if (validationErrors[id]?.[field]) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        if (next[id]) {
          next[id] = { ...next[id], [field]: undefined };
          if (Object.keys(next[id]).length === 0) delete next[id];
        }
        return next;
      });
    }
  };

  const handleSaveAll = async () => {
    // Validate before saving
    if (!validateConfigs()) {
      Swal.fire({
        icon: "warning",
        title: "Validasi Gagal",
        text: "Perbaiki kesalahan pada tabel sebelum menyimpan.",
      });
      return;
    }

    // Prepare clean data for API
    const payload = {
      configs: configs.map((item) => ({
        id: item.id,
        fee_type: item.fee_type,
        flat_fee: item.fee_type === "PERCENTAGE" ? 0 : parseFloat(item.flat_fee) || 0,
        percentage_fee: item.fee_type === "FLAT" ? 0 : parseFloat(item.percentage_fee) || 0,
      })),
    };

    setSaving(true);
    try {
      const res = await billingService.updatePaymentFeeConfigs(payload);
      if (res.data?.success) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Konfigurasi biaya admin berhasil diperbarui.",
        });
        fetchConfigs();
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal memperbarui konfigurasi.",
        });
      }
    } catch (err) {
      /* console.error: err */
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Terjadi kesalahan saat menyimpan konfigurasi.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container max-w-full py-8">
      <div className="flex justify-between items-center mb-6">
        <h4 className="font-bold mb-0 text-primary">Konfigurasi Biaya Admin Pembayaran</h4>
        <button
          type="button"
          className="px-4 py-2 border border-primary rounded-md shadow-sm text-primary hover:bg-primary hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          onClick={fetchConfigs} disabled={loading}
        >
          <svg className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          Refresh
        </button>
      </div>

      {error && <div className="rounded-md bg-red-100 p-3 mb-6 flex items-start gap-2"><svg className="flex-shrink-0 w-5 h-5 text-red-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 6l1.07-1.07a1.998 1.998 0 012.83 0L8.9 4.1a1.998 1.998 0 012.83 0l1.07 1.07L10 8.4l-2.83 2.83a1.998 1.998 0 010 2.83l-1.07.93a1.998 1.998 0 01-2.83 0l-1.07-1.07a1.998 1.998 0 010-2.83l2.16-2.16L2.93 6zM8 10a2 2 0 11-4 0 2 2 0 014 0zm7.06-4.94a1.996 1.996 0 012.83 0l1.07 1.07a2 2 0 11-2.83 2.83l-1.07-1.07a1.996 1.996 0 010-2.83l1.07-1.07zM2 4.99a2 2 0 012.02 0L10 15.01l6.98-7.02a2 2 0 010 2.83L14.02 22 2 4.99z"/></svg><span className="text-sm text-red-700">{error}</span></div>}

      <div className="rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center p-10">
              <svg className="animate-spin h-8 w-8 text-primary mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>
              <p className="mt-2 text-gray-400">Memuat data...</p>
            </div>
          ) : configs.length === 0 ? (
            <div className="text-center p-10">
              <p className="text-gray-500 mb-0">Belum ada data konfigurasi pembayaran.</p>
              <p className="text-gray-400 text-sm mt-2">
                Data akan dibuat otomatis jika belum ada atau perlu inisialisasi di database.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm caption-bottom">
              <caption className="sr-only text-sm text-gray-500 mb-4">Konfigurasi biaya admin pembayaran meliputi metode pembayaran, tipe biaya, biaya flat, dan biaya persentase</caption>
              <thead className="bg-gray-100 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 font-medium text-gray-500">Metode Pembayaran</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Tipe Biaya</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Biaya Flat (Rp)</th>
                  <th className="px-4 py-3 font-medium text-gray-500">Biaya Persen (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {configs.map((item) => {
                  const rowErrors = validationErrors[item.id] || {};
                  return (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium">{item.payment_name}</div>
                        <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                          {item.payment_type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label="Tipe biaya"
                          value={item.fee_type}
                          onChange={(e) => handleChange(item.id, "fee_type", e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-white"
                        >
                          <option value="FLAT">Flat (Nominal Tetap)</option>
                          <option value="PERCENTAGE">Persentase (%)</option>
                          <option value="FLAT_AND_PERCENTAGE">Flat & Persentase</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="1"
                          min="0"
                          aria-label="Biaya flat (nominal tetap)"
                          value={item.flat_fee}
                          onChange={(e) => handleChange(item.id, "flat_fee", e.target.value)}
                          onBlur={(e) => handleChange(item.id, "flat_fee", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${rowErrors.flat_fee ? "border-red-500" : "border-gray-300"}`}
                          disabled={item.fee_type === "PERCENTAGE"}
                          placeholder="0"
                        />
                        {rowErrors.flat_fee && (
                          <div className="mt-1 text-xs text-red-600">{rowErrors.flat_fee}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          aria-label="Biaya persentase (%)"
                          value={item.percentage_fee}
                          onChange={(e) => handleChange(item.id, "percentage_fee", e.target.value)}
                          onBlur={(e) => handleChange(item.id, "percentage_fee", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${rowErrors.percentage_fee ? "border-red-500" : "border-gray-300"}`}
                          disabled={item.fee_type === "FLAT"}
                          placeholder="0"
                        />
                        {rowErrors.percentage_fee && (
                          <div className="mt-1 text-xs text-red-600">{rowErrors.percentage_fee}</div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
        <div className="bg-white border-t border-gray-200 p-4 flex justify-end">
          <button
            type="button"
            className="px-4 py-2 bg-primary text-white rounded-full shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            onClick={handleSaveAll} disabled={loading || saving || configs.length === 0}
          >
            {saving ? (
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>
            ) : (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            )}
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentFeeConfigPage;