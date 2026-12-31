import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../../../utils/api/common";
import SukukIssueModal from "./SukukIssueModal";

const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const SukukManagementTab = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const res = await api.get("/financing/sukuk/issue/all");
      if (res.data && res.data.data) {
        setData(res.data.data);
      } else {
        setData([]);
      }
    } catch (err) {
      /* console.error: "Gagal mengambil data manajemen investasi:", err */
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleAdd = () => {
    setEditData(null);
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditData(item);
    setShowModal(true);
  };

  const handleDelete = (issueId) => {
    Swal.fire({
      title: "Hapus Data Investasi?",
      text: "Data yang sudah dihapus tidak dapat dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Ya, Hapus!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.delete(`/financing/sukuk/issue/${issueId}`);
          Swal.fire("Terhapus!", "Data berhasil dihapus.", "success");
          fetchIssues();
        } catch (err) {
          Swal.fire(
            "Gagal",
            err?.response?.data?.message ||
              "Terjadi kesalahan saat menghapus data.",
            "error"
          );
        }
      }
    });
  };

  const statusVariant = (status) => {
    if (status === "OPEN") return "bg-emerald-600 text-white";
    if (status === "CLOSED") return "bg-neutral-200 text-neutral-800";
    return "bg-navy-600 text-white";
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden mt-3">
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h5 className="font-bold mb-1 text-neutral-900">
              Manajemen Produk Investasi
            </h5>
            <p className="text-neutral-500 mb-0 text-sm">
              Kelola penawaran sukuk dan produk investasi lainnya.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={fetchIssues}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium border border-neutral-300 text-neutral-700 shadow-sm bg-white hover:bg-neutral-50 transition-colors"
            >
              <svg
                className="w-4 h-4 text-neutral-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium bg-navy-600 text-white shadow-sm hover:bg-navy-700 transition-colors"
            >
              <svg
                className="w-4 h-4 font-bold"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Tambah Produk
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full align-middle divide-y divide-neutral-200">
            <caption className="sr-only">Manajemen sukuk — data produk, jadwal, dan aksi kelola</caption>
            <thead className="bg-neutral-100 sticky top-0 z-20 text-neutral-500 uppercase">
              <tr>
                <th className="py-3 px-4 border-b border-neutral-200">No</th>
                <th className="py-3 border-b border-neutral-200">Nama Produk</th>
                <th className="py-3 text-end border-b border-neutral-200">Target Pendanaan</th>
                <th className="py-3 text-center border-b border-neutral-200">Tenor</th>
                <th className="py-3 text-center border-b border-neutral-200">Kupon</th>
                <th className="py-3 text-center border-b border-neutral-200">Status</th>
                <th className="py-3 text-center border-b border-neutral-200">Aksi</th>
              </tr>
            </thead>
            <tbody className="border-t border-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <span className="inline-block h-4 w-4 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin mr-2" role="status" aria-hidden="true" />
                    <span className="text-neutral-500 font-medium">Memuat data produk...</span>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-5 text-neutral-500">
                    <div className="flex flex-col items-center">
                      <div className="bg-neutral-100 rounded-full p-3 mb-3">
                        <svg
                          className="w-10 h-10 text-neutral-400"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                        </svg>
                      </div>
                      <h6 className="font-semibold text-neutral-900">
                        Belum ada Data
                      </h6>
                      <p className="mb-0 text-neutral-500 text-sm">
                        Mulai tambahkan produk investasi baru.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((item, idx) => (
                  <tr key={item.issue_id} className="border-b border-neutral-200 hover:bg-neutral-50 transition-colors">
                    <td className="px-4 text-neutral-500">{idx + 1}</td>
                    <td>
                      <div>
                        <span className="font-bold text-neutral-900 block">
                          {item.issue_name}
                        </span>
                        <span className="text-neutral-500 text-sm block">{item.type}</span>
                      </div>
                    </td>
                    <td className="font-bold text-end text-emerald-600">
                      {formatCurrency(item.total_amount)}
                    </td>
                    <td className="text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded border border-neutral-300 text-neutral-800 text-xs bg-neutral-100">
                        {item.tenor}
                      </span>
                    </td>
                    <td className="text-center font-bold text-emerald-600">
                      {item.coupon}
                    </td>
                    <td className="text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusVariant(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="text-center">
                      <div className="flex gap-2 justify-center">
                        <button
                          type="button"
                          className="text-navy-600 inline-flex items-center justify-center rounded-full border border-neutral-300 bg-neutral-50 shadow-sm p-2 hover:bg-neutral-100 transition-colors"
                          style={{ width: "32px", height: "32px" }}
                          aria-label="Edit data sukuk"
                          onClick={() => handleEdit(item)}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="text-danger inline-flex items-center justify-center rounded-full border border-neutral-300 bg-neutral-50 shadow-sm p-2 hover:bg-red-50 transition-colors"
                          style={{ width: "32px", height: "32px" }}
                          aria-label="Hapus data sukuk"
                          onClick={() => handleDelete(item.issue_id)}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <SukukIssueModal
          show={showModal}
          onHide={() => setShowModal(false)}
          data={editData}
          onSuccess={fetchIssues}
        />
      </div>
    </div>
  );
};

export default SukukManagementTab;