import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const JualBeliMarginConfigPage = () => {
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTerms = async () => {
    try {
      setLoading(true);
      const res = await api.get("/financial/options");
      if (res.data?.status) {
        setTerms(res.data.data.terms || []);
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal mengambil data tenor",
        });
      }
    } catch (err) {
      /* console.error: "Gagal mengambil data tenor:", err */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTerms();
  }, []);

  const handleChange = (termId, field, value) => {
    setTerms((prev) =>
      prev.map((item) =>
        item.term_id === termId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleSave = async (termId) => {
    const term = terms.find((t) => t.term_id === termId);
    if (!term) return;

    try {
      const payload = {
        label: term.label,
        value_months: parseInt(term.value, 10),
        persentase_anggota: term.persentase_anggota || 0,
        persentase_reguler: term.persentase_reguler || 0,
      };

      const res = await api.put(`/financial/terms/${termId}`, payload);
      if (res.data?.success) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Tenor berhasil diperbarui",
        });
        fetchTerms();
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal memperbarui tenor",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Terjadi kesalahan saat menyimpan",
      });
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0 text-primary">
          Konfigurasi Margin Jual Beli per Tenor
        </h4>
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={fetchTerms}
          disabled={loading}
        >
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Memuat...</span>
          </div>
          <p className="mt-2 text-muted">Memuat data tenor...</p>
        </div>
      ) : terms.length === 0 ? (
        <div className="text-center p-5">
          <p className="text-muted mb-0">Tidak ada data tenor.</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="py-3 px-4 fw-semibold">Tenor</th>
                  <th className="py-3 px-4 fw-semibold">Margin Anggota (%)</th>
                  <th className="py-3 px-4 fw-semibold">Margin Reguler (%)</th>
                  <th className="py-3 px-4 text-end fw-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {terms.map((item) => (
                  <tr key={item.term_id || item.label}>
                    <td className="px-4 fw-semibold">{item.label}</td>
                    <td className="px-4">
                      <input
                        type="number"
                        step="0.01"
                        className="form-control form-control-sm"
                        aria-label="Margin Anggota (%)"
                        value={item.persentase_anggota || 0}
                        onChange={(e) =>
                          handleChange(item.term_id, "persentase_anggota", parseFloat(e.target.value) || 0)
                        }
                        style={{ maxWidth: "140px" }}
                        min="0"
                      />
                    </td>
                    <td className="px-4">
                      <input
                        type="number"
                        step="0.01"
                        className="form-control form-control-sm"
                        aria-label="Margin Reguler (%)"
                        value={item.persentase_reguler || 0}
                        onChange={(e) =>
                          handleChange(item.term_id, "persentase_reguler", parseFloat(e.target.value) || 0)
                        }
                        style={{ maxWidth: "140px" }}
                        min="0"
                      />
                    </td>
                    <td className="px-4 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleSave(item.term_id)}
                      >
                        Simpan
                      </button>
                    </td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JualBeliMarginConfigPage;
