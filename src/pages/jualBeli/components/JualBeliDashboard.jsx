import { useState, useEffect } from "react";
import { Plus, FileXls } from "phosphor-react";
import Swal from "sweetalert2";
import UJualBeli from "../../../utils/api/UJualBeli";

const tabBtn = (active) =>
  `rounded-full px-3 px-md-4 py-2 font-medium text-nowrap transition-colors ${
    active
      ? "bg-white border border-navy-600 text-navy-600 shadow-sm"
      : "border border-transparent text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
  }`;

const actionBtn = (variant = "outline-success") => {
  const base =
    "inline-flex items-center justify-center gap-1 gap-sm-2 text-nowrap rounded-xl shadow-sm font-medium text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    "outline-success": `${base} border border-emerald-500 text-emerald-500 bg-white hover:bg-emerald-50 focus:ring-emerald-500`,
    success: `${base} bg-emerald-500 text-white hover:bg-emerald-600 focus:ring-emerald-600`,
    "outline-primary": `${base} border border-navy-600 text-navy-600 bg-white hover:bg-navy-50 focus:ring-navy-600`,
  };
  return variants[variant];
};

const JualBeliDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [masterData, setMasterData] = useState(null);
  const [, setShowModal] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const overviewRes = await UJualBeli.getOverview();

      if (overviewRes.data?.success) {
        setMasterData(overviewRes.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat data", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ minHeight: "40vh" }}
      >
        <div className="relative h-8 w-8">
          <div className="animate-spin absolute h-8 w-8 rounded-full border-b-2 border-navy-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4 px-3 px-md-4">
      <div className="flex flex-col sm:flex-row justify-between items-center sm:items-center mb-3 gap-3">
        <div>
          <p className="text-neutral-500 text-xs mb-0">
            Kelola transaksi jual beli dan approval.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeTab === "overview" && (
            <>
              <button
                onClick={() => setActiveTab("transactions")}
                className={actionBtn("outline-success")}
                disabled={loading || !loading}
                title="Lihat Transaksi"
              >
                <FileXls size={18} weight="bold" className="text-emerald-600" aria-hidden="true" />
                <span>Lihat Transaksi</span>
              </button>
              <button
                onClick={() => setShowModal(true)}
                className={actionBtn("success")}
              >
                <Plus size={18} weight="bold" aria-hidden="true" />
                <span>Tambah Transaksi</span>
              </button>
            </>
          )}
          {activeTab === "transactions" && (
            <>
              <button
                onClick={() => setActiveTab("overview")}
                className={actionBtn("outline-success")}
                disabled={loading || !loading}
                title="Kembali ke Ringkasan"
              >
                <FileXls size={18} weight="bold" className="text-emerald-600" aria-hidden="true" />
                <span>Kembali ke Ringkasan</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Kategori Transaksi Jual Beli"
        className="inline-flex min-w-[max-content] p-1 rounded-2xl bg-white border border-neutral-200 shadow-sm mb-4"
        style={{ width: "fit-content" }}
      >
        <button
          onClick={() => setActiveTab("overview")}
          role="tab"
          aria-selected={activeTab === "overview"}
          aria-controls="pane-overview"
          className={tabBtn(activeTab === "overview")}
        >
          Ringkasan
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          role="tab"
          aria-selected={activeTab === "transactions"}
          aria-controls="pane-transactions"
          className={tabBtn(activeTab === "transactions")}
        >
          Transaksi & Persetujuan
        </button>
      </div>

      <div className="tab-content">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm">
              <div className="p-4">
                <h3 className="font-bold text-neutral-900">
                  Ringkasan Jual Beli
                </h3>
                <p className="text-neutral-500 text-sm">
                  Total transaksi: {masterData?.totalTransactions || 0} |
                  Total omzet: Rp {masterData?.totalRevenue || 0}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm">
              <div className="p-4">
                <h3 className="font-bold text-neutral-900">Filter & Actions</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className={actionBtn("outline-primary")}
                    size="sm"
                  >
                    <FileXls size={18} weight="bold" className="text-navy-600" aria-hidden="true" />
                    <span>Export</span>
                  </button>
                  <button
                    onClick={() => setShowModal(true)}
                    className={actionBtn("success")}
                    size="sm"
                  >
                    <Plus size={18} weight="bold" aria-hidden="true" />
                    <span>Tambah Transaksi</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "transactions" && (
          <div className="p-4">
            <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm">
              <div className="p-4">
                <h3 className="font-bold text-neutral-900">Transaksi Jual Beli</h3>
                <p className="text-neutral-500 text-sm">
                  Data transaksi jual beli belum diimplementasikan.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JualBeliDashboard;
