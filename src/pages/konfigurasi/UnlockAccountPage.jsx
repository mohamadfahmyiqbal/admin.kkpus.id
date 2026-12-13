import { useState } from "react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const UnlockAccountPage = () => {
  const [loading, setLoading] = useState(false);
  const [emailHp, setEmailHp] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!emailHp || emailHp.trim() === "") {
      Swal.fire({
        icon: "warning",
        title: "Input wajib diisi",
        text: "Masukkan email atau nomor HP.",
      });
      return;
    }

    setLoading(true);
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
        setEmailHp("");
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
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-4">
          <h4 className="fw-bold mb-4 text-primary">Buka Kunci Akun</h4>
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="emailHp" className="form-label">
                Email atau Nomor HP
              </label>
              <input
                type="text"
                className="form-control"
                id="emailHp"
                value={emailHp}
                onChange={(e) => setEmailHp(e.target.value)}
                placeholder="Masukkan email atau nomor HP"
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Memproses..." : "Buka Kunci Akun"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UnlockAccountPage;
