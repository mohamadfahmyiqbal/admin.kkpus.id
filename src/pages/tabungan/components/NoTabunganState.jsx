import { useState, useEffect } from "react";
import { Coins, FileArrowDown, Plus } from "phosphor-react";
import api from "../../utils/api/common";
import Swal from "sweetalert2";

const SpinnerIcon = ({ size = "w-5 h-5", className = "" }) => (
  <svg
    className={`${size} text-current animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const NoTabunganState = ({
  setShowImportModal,
  setShowProgramModal,
}) => {
  const [loading, setLoading] = useState(true);
  const [tabunganData, setTabunganData] = useState(null);

  const fetchTabunganData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/tabungan/admin");
      if (res.data?.data?.summary) {
        setTabunganData(res.data.data.summary);
      } else {
        setTabunganData(null);
      }
    } catch (err) {
      Swal.error("Gagal memuat data tabungan", err.message);
      setTabunganData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTabunganData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <SpinnerIcon className="text-primary" />
      </div>
    );
  }

  if (!tabunganData || Object.keys(tabunganData).length === 0) {
    return (
      <div className="p-4 px-4 pb-4">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-surface-50 rounded-xl p-6 border border-neutral-200 mb-4">
            <div className="text-emerald-600 mb-3">
              <Coins size={32} weight="bold" aria-hidden="true" />
            </div>
            <h3 className="font-bold text-neutral-900 mb-2">Tidak Ada Tabungan</h3>
            <p className="text-neutral-500 mb-6">
              Belum ada data tabungan untuk ditampilkan. Klik tombol di bawah ini
              untuk mengimpor data atau membuat program tabungan baru.
            </p>
            <div className="flex gap-3 flex-wrap justify-center">
              <button
                type="button"
                onClick={() => setShowImportModal(true)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-emerald-500 text-emerald-600 font-medium text-sm shadow-sm transition-colors hover:bg-emerald-50"
              >
                <FileArrowDown size={16} aria-hidden="true" />
                <span>Import Data</span>
              </button>
              <button
                type="button"
                onClick={() => setShowProgramModal(true)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 text-white font-medium text-sm shadow-sm transition-colors hover:bg-emerald-600"
              >
                <Plus size={16} aria-hidden="true" />
                <span>Buat Program</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default NoTabunganState;