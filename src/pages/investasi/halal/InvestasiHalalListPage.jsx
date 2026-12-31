import { useState } from "react";
import { FileXls } from "phosphor-react";
import SukukCatalogTab from "./components/SukukCatalogTab";
import SukukManagementTab from "./components/SukukManagementTab";
import ImportInvestasiModal from "./components/ImportInvestasiModal";
import { exportToExcel } from "../../../utils/helpers/exportToExcel";
import api from "../../../utils/api/common";
import Swal from "sweetalert2";

const InvestasiHalalListPage = () => {
  const [activeTab, setActiveTab] = useState("katalog");
  const [showImport, setShowImport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      if (activeTab === "katalog") {
        const res = await api.get("/financing/sukuk/catalog");
        const catalogData = res?.data?.data || [];
        if (!catalogData.length) {
          Swal.fire("Info", "Tidak ada data katalog investasi untuk diexport", "info");
          return;
        }
        const exportRows = catalogData.map((item, idx) => ({
          No: idx + 1,
          Jenis: item.type || "-",
          "Nama Sukuk": item.issue_name || item.name || "-",
          Penerbit: item.issuer || "-",
          "Min Investasi": item.min_investment || 0,
          "Total Target Pendanaan": item.total_amount || 0,
          "Tenor (Bulan)": item.tenor || "-",
          "Proyeksi Kupon / Imbal Hasil": item.coupon || "-",
          "Harga Per Unit": item.price || 0,
          Status: item.status || "-",
        }));
        exportToExcel(exportRows, `Katalog_Investasi_Halal_${new Date().toISOString().split("T")[0]}`);
      } else {
        const res = await api.get("/financing/sukuk/issue/all");
        const issueData = res?.data?.data || [];
        if (!issueData.length) {
          Swal.fire("Info", "Tidak ada data manajemen investasi untuk diexport", "info");
          return;
        }
        const exportRows = issueData.map((item, idx) => ({
          No: idx + 1,
          "Nama Produk": item.name || item.issue_name || "-",
          "Target Pendanaan": item.total_amount || item.target_amount || 0,
          "Tenor (Bulan)": item.tenor || "-",
          "Imbal Hasil": item.coupon || item.profit_sharing || "-",
          "Minimal Investasi": item.min_investment || 0,
          "Total Terkumpul": item.collected_amount || 0,
          "Jumlah Investor": item.total_investors || 0,
          Status: item.status || "-",
        }));
        exportToExcel(exportRows, `Manajemen_Investasi_Halal_${new Date().toISOString().split("T")[0]}`);
      }
    } catch (err) {
      /* console.error: "Export error:", err */
      Swal.fire("Error", "Gagal melakukan export data investasi", "error");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="page-content">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-bold mb-0 text-neutral-900">Investasi Halal</h4>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-emerald-700 font-medium border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-colors"
            onClick={handleExport}
            disabled={isExporting}
            aria-label={`Export Excel (${activeTab === "katalog" ? "Katalog" : "Manajemen"})`}
          >
            <FileXls size={18} className="text-emerald-600" aria-hidden="true" />
            {isExporting ? "Exporting..." : `Export Excel (${activeTab === "katalog" ? "Katalog" : "Manajemen"})`}
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 bg-emerald-600 text-white font-medium shadow-sm hover:bg-emerald-700 transition-colors"
            onClick={() => setShowImport(true)}
          >
            Import Excel
          </button>
        </div>
      </div>

      <div className="bg-white p-2 rounded-full shadow-sm mb-4 inline-flex border border-neutral-200">
        <div className="flex gap-1 flex-nowrap">
          <button
            type="button"
            className={`rounded-full px-4 py-2 font-medium transition-all ${activeTab === "katalog" ? "bg-navy-600 text-white shadow-sm" : "text-neutral-500 bg-transparent"}`}
            style={{ cursor: "pointer", transition: "all 0.3s ease" }}
            onClick={() => setActiveTab("katalog")}
          >
            Katalog Produk
          </button>
          <button
            type="button"
            className={`rounded-full px-4 py-2 font-medium transition-all ${activeTab === "manajemen" ? "bg-navy-600 text-white shadow-sm" : "text-neutral-500 bg-transparent"}`}
            style={{ cursor: "pointer", transition: "all 0.3s ease" }}
            onClick={() => setActiveTab("manajemen")}
          >
            Manajemen
          </button>
        </div>
      </div>

      <div>
        {activeTab === "katalog" && <SukukCatalogTab />}
        {activeTab === "manajemen" && <SukukManagementTab />}
      </div>

      <ImportInvestasiModal
        show={showImport}
        onHide={() => setShowImport(false)}
        onSuccess={() => setShowImport(false)}
      />
    </div>
  );
};

export default InvestasiHalalListPage;