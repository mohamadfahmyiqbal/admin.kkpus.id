import { useState, useEffect, useMemo } from "react";
import jualBeliService from "../../utils/api/UJualBeli";
import { exportToExcel } from "../../utils/helpers/exportToExcel";
import Swal from "sweetalert2";

import JualBeliReportHeader from "./report/JualBeliReportHeader";
import JualBeliReportListTable from "./report/JualBeliReportListTable";
import JualBeliReportJurnalTable from "./report/JualBeliReportJurnalTable";

const tabBtn = (active) =>
  `rounded-full px-3 px-md-4 py-2 font-medium text-nowrap transition-colors ${
    active
      ? "bg-white border border-navy-600 text-navy-600 shadow-sm"
      : "border border-transparent text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700"
  }`;

const JualBeliReport = () => {
  const [activeTab, setActiveTab] = useState("list");
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState([]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await jualBeliService.getJualBeliReport();
      if (res.data?.status) {
        setReportData(res.data.data || []);
      }
    } catch (err) {
      Swal.fire({ icon: "error", title: "Error", text: "Gagal memuat laporan" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const formatRupiah = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const { listData, listTotals, jurnal } = useMemo(() => {
    const list = reportData;
    const totals = list.reduce(
      (acc, item) => {
        ["tahun_ini", "tahun_lalu", "tahun_lalu2"].forEach((yearKey) => {
          if (item[yearKey]) {
            acc[yearKey].total += Number(item[yearKey].total || 0);
            acc[yearKey].pokok += Number(item[yearKey].pokok || 0);
            acc[yearKey].dp += Number(item[yearKey].dp || 0);
            acc[yearKey].margin += Number(item[yearKey].margin || 0);
            acc[yearKey].cicilan += Number(item[yearKey].cicilan || 0);
          }
        });
        return acc;
      },
      {
        tahun_ini: { total: 0, pokok: 0, dp: 0, margin: 0, cicilan: 0 },
        tahun_lalu: { total: 0, pokok: 0, dp: 0, margin: 0, cicilan: 0 },
        tahun_lalu2: { total: 0, pokok: 0, dp: 0, margin: 0, cicilan: 0 },
      }
    );

    const piutangPokok =
      totals.tahun_ini.pokok +
      totals.tahun_lalu.pokok +
      totals.tahun_lalu2.pokok;
    const marginDitangguhkan =
      totals.tahun_ini.margin +
      totals.tahun_lalu.margin +
      totals.tahun_lalu2.margin;
    const kasDp =
      totals.tahun_ini.dp + totals.tahun_lalu.dp + totals.tahun_lalu2.dp;
    const kasCicilan =
      totals.tahun_ini.cicilan + totals.tahun_lalu.cicilan + totals.tahun_lalu2.cicilan;
    const kas = kasDp + kasCicilan;
    const piutangJualBeli = piutangPokok - kasDp - kasCicilan;
    const totalDebit = kas + piutangJualBeli;
    const totalKredit = piutangPokok;

    return {
      listData: list,
      listTotals: totals,
      jurnal: {
        totalDebit,
        totalKredit,
        piutangPokok,
        marginDitangguhkan,
        kasDp,
        kasCicilan,
        kas,
        piutangJualBeli,
      },
    };
  }, [reportData]);

  const handleExport = () => {
    const exportData = listData.map((item, idx) => ({
      No: idx + 1,
      Nama: item.nama,
      "Total Pembiayaan Tahun Ini": item.tahun_ini?.total || 0,
      "Pokok Tahun Ini": item.tahun_ini?.pokok || 0,
      "DP Tahun Ini": item.tahun_ini?.dp || 0,
      "Margin Tahun Ini": item.tahun_ini?.margin || 0,
      "Cicilan Tahun Ini": item.tahun_ini?.cicilan || 0,
      "Total Pembiayaan Tahun Lalu": item.tahun_lalu?.total || 0,
      "Pokok Tahun Lalu": item.tahun_lalu?.pokok || 0,
      "DP Tahun Lalu": item.tahun_lalu?.dp || 0,
      "Margin Tahun Lalu": item.tahun_lalu?.margin || 0,
      "Cicilan Tahun Lalu": item.tahun_lalu?.cicilan || 0,
      "Total Pembiayaan 2 Tahun Lalu": item.tahun_lalu2?.total || 0,
      "Pokok 2 Tahun Lalu": item.tahun_lalu2?.pokok || 0,
      "DP 2 Tahun Lalu": item.tahun_lalu2?.dp || 0,
      "Margin 2 Tahun Lalu": item.tahun_lalu2?.margin || 0,
      "Cicilan 2 Tahun Lalu": item.tahun_lalu2?.cicilan || 0,
    }));
    exportToExcel(
      exportData,
      `Laporan_Jual_Beli_${new Date().toISOString().split("T")[0]}`
    );
  };

  const currentYear = new Date().getFullYear();

  return (
    <div className="simpanan-dashboard px-md-4">
      {/* Header & Export Action */}
      <JualBeliReportHeader
        onExport={handleExport}
        loading={loading}
        hasData={listData.length > 0}
      />

      <div className="animate-fade-in">
        <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm overflow-hidden">
          <div className="p-0">
            <div className="flex flex-col sm:flex-row justify-between items-center sm:items-center px-3 px-md-4 pt-3 mb-3 border-b border-neutral-200 gap-3">
              <div
                className="global-tabs-wrapper pt-3 mb-0 w-full sm:w-auto"
                style={{ overflowX: "auto" }}
              >
                <div
                  role="tablist"
                  aria-label="Kategori laporan jual beli"
                  className="inline-flex border-0 min-w-[max-content]"
                >
                  <div role="presentation">
                    <button
                      onClick={() => setActiveTab("list")}
                      role="tab"
                      aria-selected={activeTab === "list"}
                      aria-controls="pane-list"
                      className={tabBtn(activeTab === "list")}
                    >
                      List Report
                    </button>
                  </div>
                  <div role="presentation">
                    <button
                      onClick={() => setActiveTab("jurnal")}
                      role="tab"
                      aria-selected={activeTab === "jurnal"}
                      aria-controls="pane-jurnal"
                      className={tabBtn(activeTab === "jurnal")}
                    >
                      Jurnal Report
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="tab-content">
              {activeTab === "list" && (
                <div className="p-3 p-md-4">
                  <JualBeliReportListTable
                    listData={listData}
                    listTotals={listTotals}
                    loading={loading}
                    formatRupiah={formatRupiah}
                    currentYear={currentYear}
                  />
                </div>
              )}

              {activeTab === "jurnal" && (
                <div className="p-3 p-md-4">
                  <JualBeliReportJurnalTable
                    jurnal={jurnal}
                    loading={loading}
                    hasData={listData.length > 0}
                    formatRupiah={formatRupiah}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JualBeliReport;
