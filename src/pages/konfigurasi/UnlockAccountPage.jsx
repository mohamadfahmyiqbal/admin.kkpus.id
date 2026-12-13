import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const UnlockAccountPage = () => {
  const [lockouts, setLockouts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [unlocking, setUnlocking] = useState(new Set());

  const fetchLockouts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/auth/lockouts");

      if (res.data?.status) {
        setLockouts(res.data.data || []);
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal mengambil daftar akun terkunci.",
        });
        setLockouts([]);
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan saat mengambil daftar akun terkunci.",
      });
      setLockouts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (emailHp) => {
    setUnlocking((prev) => new Set(prev).add(emailHp));
    try {
      const res = await api.put("/api/auth/unlock-account", {
        emailHp: emailHp.trim(),
      });

      if (res.data?.status) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: res.data?.message || "Akun berhasil dibuka kunci.",
        });
        await fetchLockouts();
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal membuka kunci akun.",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan saat membuka kunci akun.",
        });
    } finally {
      setUnlocking((prev) => {
        const next = new Set(prev);
        next.delete(emailHp);
        return next;
      });
    }
  };

  useEffect(() => {
    fetchLockouts();
  }, []);

  return (
    <div className="container-fluid py-4">
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">
          <h4 className="fw-bold mb-4 text-primary">Daftar Akun Terkunci</h4>
          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Memuat...</span>
              </div>
            </div>
          ) : lockouts.length === 0 ? (
            <div className="text-center py-4 text-muted">
              Tidak ada akun yang terkunci.
            </div>
          ) : (
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th className="text-center" style={{ width: 40 }}>No</th>
                  <th>Email/Nomor HP</th>
                  <th>Alasan</th>
                  <th>Mulai Kunci</th>
                  <th>Berakhir Kunci</th>
                  <th className="text-center" style={{ width: 100 }}>Gagal Login</th>
                  <th className="text-end" style={{ width: 140 }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {lockouts.map((row, index) => (
                  <tr key={row.lockout_id}>
                    <td className="text-center">{index + 1}</td>
                    <td>{row.email_or_phone}</td>
                    <td>{row.lockout_reason || "-"}</td>
                    <td>{row.lockout_start ? new Date(row.lockout_start).toLocaleString("id-ID") : "-"}</td>
                    <td>{row.lockout_end ? new Date(row.lockout_end).toLocaleString("id-ID") : "-"}</td>
                    <td className="text-center">{row.failed_attempts ?? "-"}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className={`btn btn-sm btn-primary ${unlocking.has(row.email_or_phone) ? "disabled" : ""}`}
                        disabled={unlocking.has(row.email_or_phone)}
                        onClick={() => handleUnlock(row.email_or_phone)}
                      >
                        {unlocking.has(row.email_or_phone) ? "Memproses..." : "Buka Kunci"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default UnlockAccountPage;
