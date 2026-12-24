import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const LoanProductConfigPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get("/program/pinjaman/produk");
      if (res.data?.success) {
        setProducts(res.data.data);
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal mengambil produk pinjaman",
        });
      }
    } catch (err) {
      /* console.error: "Gagal mengambil produk pinjaman:", err */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (productId, field, value) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, [field]: value } : item
      )
    );
  };

  const handleArrayChange = (productId, field, value) => {
    try {
      const arr = JSON.parse(value);
      if (Array.isArray(arr)) {
        handleChange(productId, field, arr);
      }
    } catch (e) {
      /* invalid JSON, ignore */
    }
  };

  const handleSave = async (productId) => {
    const product = products.find((p) => p.product_id === productId);
    if (!product) return;

    try {
      const payload = {
        product_name: product.name,
        loan_type: product.loan_type,
        akad_type: product.akad_type,
        default_term: product.default_term ? parseInt(product.default_term, 10) : null,
        quick_nominals: product.quick_nominals || [500000, 1000000, 2000000, 3000000],
        quick_tenors: product.quick_tenors || [1, 2, 3],
      };

      const res = await api.put(`/program/pinjaman/produk/${productId}`, payload);
      if (res.data?.success) {
        Swal.fire({
          icon: "success",
          title: "Berhasil",
          text: "Produk pinjaman berhasil diperbarui",
        });
        fetchProducts();
      } else {
        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: res.data?.message || "Gagal memperbarui produk",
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
          Konfigurasi Produk Pinjaman
        </h4>
        <button
          className="btn btn-outline-primary"
          onClick={fetchProducts}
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
          <p className="mt-2 text-muted">Memuat produk pinjaman...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center p-5">
          <p className="text-muted mb-0">Tidak ada produk pinjaman.</p>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="py-3 px-4 fw-semibold">Nama Produk</th>
                  <th className="py-3 px-4 fw-semibold">Tipe</th>
                  <th className="py-3 px-4 fw-semibold">Akad</th>
                  <th className="py-3 px-4 fw-semibold">Default Tenor (bln)</th>
                  <th className="py-3 px-4 fw-semibold">Quick Nominals (JSON)</th>
                  <th className="py-3 px-4 fw-semibold">Quick Tenors (JSON)</th>
                  <th className="py-3 px-4 text-end fw-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => (
                  <tr key={item.product_id}>
                    <td className="px-4 fw-semibold">{item.name}</td>
                    <td className="px-4">{item.loan_type || "-"}</td>
                    <td className="px-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        aria-label="Akad"
                        value={item.akad_type || ""}
                        onChange={(e) => handleChange(item.product_id, "akad_type", e.target.value)}
                        style={{ maxWidth: "180px" }}
                      />
                    </td>
                    <td className="px-4">
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        aria-label="Default Tenor (bln)"
                        value={item.default_term || ""}
                        onChange={(e) => handleChange(item.product_id, "default_term", e.target.value)}
                        style={{ maxWidth: "100px" }}
                        min="1"
                      />
                    </td>
                    <td className="px-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        aria-label="Quick Nominals (JSON)"
                        value={JSON.stringify(item.quick_nominals || [500000, 1000000, 2000000, 3000000])}
                        onChange={(e) => handleArrayChange(item.product_id, "quick_nominals", e.target.value)}
                        style={{ maxWidth: "250px" }}
                        placeholder='[500000, 1000000, 2000000, 3000000]'
                      />
                    </td>
                    <td className="px-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        aria-label="Quick Tenors (JSON)"
                        value={JSON.stringify(item.quick_tenors || [1, 2, 3])}
                        onChange={(e) => handleArrayChange(item.product_id, "quick_tenors", e.target.value)}
                        style={{ maxWidth: "150px" }}
                        placeholder='[1, 2, 3]'
                      />
                    </td>
                    <td className="px-4 text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleSave(item.product_id)}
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

export default LoanProductConfigPage;