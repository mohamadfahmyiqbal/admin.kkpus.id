import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const GlobalConfigPage = () => {
  const [saving, setSaving] = useState(false);
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetchConfigs = async () => {
    try {
      setLoading(true);
      const res = await api.get("/config/config");
      if (res.data?.success) {
        setConfigs(res.data.data);
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal mengambil konfigurasi global",
        });
      }
    } catch (err) {
      /* console.error: "Gagal mengambil konfigurasi global:", err */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleChange = (configKey, field, value) => {
    setConfigs((prev) =>
      prev.map((item) =>
        item.config_key === configKey
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const payload = configs.map((c) => ({
        ...c,
        config_value:
          c.config_type === "number" ? parseNumber(c.config_value) : c.config_value,
      }));
      const res = await api.put("/config/config", { configs: payload });
      if (res.data?.success) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Konfigurasi global berhasil diperbarui.",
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
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Terjadi kesalahan saat menyimpan konfigurasi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const formatInputNumber = (val) => {
    if (!val) return "";
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const parseNumber = (rawVal) => {
    return rawVal.replace(/[^0-9]/g, "");
  };

  return (
    <div className="container-fluid py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="fw-bold mb-0 text-primary">
          Konfigurasi Global Aplikasi
        </h4>
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={fetchConfigs}
          disabled={loading}
        >
          {loading ? "Memuat..." : "Refresh"}
        </button>
      </div>

      {configs.length === 0 && !loading && (
        <div className="text-center p-5">
          <p className="text-muted mb-0">Belum ada data konfigurasi global.</p>
        </div>
      )}

      {loading ? (
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Memuat...</span>
          </div>
          <p className="mt-2 text-muted">Memuat konfigurasi...</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                  <th className="py-3 px-4 fw-semibold">Modul</th>
                  <th className="py-3 px-4 fw-semibold">Kunci Konfigurasi</th>
                  <th className="py-3 px-4 fw-semibold">Tipe</th>
                  <th className="py-3 px-4 fw-semibold">Nilai</th>
                  <th className="py-3 px-4 fw-semibold">Deskripsi</th>
                  <th className="py-3 px-4 text-end fw-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {configs.map((item) => (
                  <tr key={item.config_key}>
                    <td className="px-4">{item.module}</td>
                    <td className="px-4 fw-semibold">{item.config_key}</td>
                    <td className="px-4">
                      <span className="badge bg-secondary">{item.config_type}</span>
                    </td>
                    <td className="px-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        aria-label={`Nilai konfigurasi ${item.config_key}`}
                        value={formatInputNumber(item.config_value)}
                        onChange={(e) =>
                          handleChange(item.config_key, "config_value", e.target.value)
                        }
                        style={{ maxWidth: "220px" }}
                      />
                    </td>
                    <td className="px-4 text-muted small">{item.description}</td>
                    <td className="px-4 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          const payload = configs.map((c) =>
                            c.config_key === item.config_key
                              ? {
                                  ...c,
                                  config_value: parseNumber(item.config_value),
                                }
                              : c
                          );
                          api
                            .put("/config/config", { configs: payload })
                            .then((res) => {
                              if (res.data?.success) {
                                Swal.fire({
                                  icon: "success",
                                  title: "Berhasil",
                                  text: "Konfigurasi berhasil disimpan.",
                                });
                                fetchConfigs();
                              }
                            });
                        }}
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
          <div className="card-footer bg-white border-top p-4 d-flex justify-content-end">
            <button
              type="button"
              className="btn btn-primary px-4 rounded-pill"
              onClick={handleSaveAll}
              disabled={loading || saving || configs.length === 0}
            >
              {saving ? "Menyimpan..." : "Simpan Semua Perubahan"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalConfigPage;
