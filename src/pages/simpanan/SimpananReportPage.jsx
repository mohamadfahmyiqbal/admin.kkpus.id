import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import savingsService from "../../utils/api/USavings";
import { exportToExcel } from "../../utils/helpers/exportToExcel";
import { formatRupiah } from "./components/reportConstants";
import SimpananListReportTable from "./components/SimpananListReportTable";
import SimpananJurnalReportTable from "./components/SimpananJurnalReportTable";

const SimpananReportPage = () => {
  const [activeTab, setActiveTab] = useState("list");
  const [reportList, setReportList] = useState([]);
  const [summary, setSummary] = useState({
    total_pokok: 0,
    total_wajib: 0,
    total_sukarela: 0,
    total_all: 0,
  });
  const [loading, setLoading] = useState(false);
  const [searchFilters, setSearchFilters] = useState(Array(12).fill(""));

  const currentYear = new Date().getFullYear();
  const tabsWrapperRef = useRef(null);

  // Enable smooth horizontal scrolling on mouse wheel
  useEffect(() => {
    const el = tabsWrapperRef.current;
    if (!el) return;
    const handleWheel = (e) => {
      if (e.deltaY !== 0 && el.scrollWidth > el.clientWidth) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await savingsService.getAdminSavingsReport(undefined);
      if (res.data?.status) {
        setReportList(res.data.data.list || []);
        setSummary(
          res.data.data.summary || {
            total_pokok: 0,
            total_wajib: 0,
            total_sukarela: 0,
            total_all: 0,
          }
        );
      }
    } catch (err) {
      void err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleFilterChange = useCallback((idx, val) => {
    setSearchFilters((prev) => {
      const copy = [...prev];
      copy[idx] = val;
      return copy;
    });
  }, []);

  const filteredList = useMemo(() => {
    if (!searchFilters.some((f) => f.trim() !== "")) return reportList;
    return reportList.filter((item, idx) => {
      const numStr = String(idx + 1);
      const rawValues = [
        numStr,
        (item.nama || "").toLowerCase(),
        String(item.tahun_ini?.total ?? ""),
        String(item.tahun_ini?.pokok ?? ""),
        String(item.tahun_ini?.wajib ?? ""),
        String(item.tahun_ini?.sukarela ?? ""),
        String(item.tahun_lalu?.total ?? ""),
        String(item.tahun_lalu?.pokok ?? ""),
        String(item.tahun_lalu?.wajib ?? ""),
        String(item.tahun_lalu?.sukarela ?? ""),
        String(item.tahun_lalu2?.total ?? ""),
        String(item.tahun_lalu2?.pokok ?? ""),
      ];
      const formattedValues = [
        numStr,
        (item.nama || "").toLowerCase(),
        formatRupiah(item.tahun_ini?.total),
        formatRupiah(item.tahun_ini?.pokok),
        formatRupiah(item.tahun_ini?.wajib),
        formatRupiah(item.tahun_ini?.sukarela),
        formatRupiah(item.tahun_lalu?.total),
        formatRupiah(item.tahun_lalu?.pokok),
        formatRupiah(item.tahun_lalu?.wajib),
        formatRupiah(item.tahun_lalu?.sukarela),
        formatRupiah(item.tahun_lalu2?.total),
        formatRupiah(item.tahun_lalu2?.pokok),
      ];
      return searchFilters.every((f, colIdx) => {
        if (!f.trim()) return true;
        const q = f.toLowerCase();
        const rawMatch = rawValues[colIdx].toLowerCase().includes(q);
        const fmtMatch = formattedValues[colIdx].toLowerCase().includes(q);
        return rawMatch || fmtMatch;
      });
    });
  }, [reportList, searchFilters]);

  const handleExport = () => {
    const exportData = filteredList.map((item, idx) => ({
      No: idx + 1,
      Nama: item.nama,
      "Total Saldo (Tahun Ini)": item.tahun_ini?.total || 0,
      "Pokok (Tahun Ini)": item.tahun_ini?.pokok || 0,
      "Wajib (Tahun Ini)": item.tahun_ini?.wajib || 0,
      "Sukarela (Tahun Ini)": item.tahun_ini?.sukarela || 0,
      "Total Saldo (Tahun Lalu)": item.tahun_lalu?.total || 0,
      "Pokok (Tahun Lalu)": item.tahun_lalu?.pokok || 0,
      "Wajib (Tahun Lalu)": item.tahun_lalu?.wajib || 0,
      "Sukarela (Tahun Lalu)": item.tahun_lalu?.sukarela || 0,
      "Total Saldo (2 Tahun Lalu)": item.tahun_lalu2?.total || 0,
      "Pokok (2 Tahun Lalu)": item.tahun_lalu2?.pokok || 0,
    }));
    exportToExcel(
      exportData,
      `Laporan_Simpanan_${new Date().toISOString().split("T")[0]}`
    );
  };

  return (
    <div className="simpanan-dashboard px-md-4">
      <div className="flex flex-col md:flex-row justify-between items-md-center mb-4 gap-3 animate-fade-in">
        <div>
          <p className="text-gray-500 text-xs mb-0">
            Laporan list dan jurnal transaksi simpanan anggota.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="flex items-center gap-2 rounded-sm px-4 py-2.5 shadow-sm bg-success text-white disabled:opacity-50 disabled:pointer-events-none transition-colors"
            onClick={handleExport}
            disabled={loading || reportList.length === 0}
            aria-label="Export laporan simpanan ke Excel"
          >
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 1-2-2v16a2 2 0 0 1 2 2h12a2 2 0 0 1 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
              <polyline points="10 9 9 9 8 9"/>
            </svg>
            Export Excel
          </button>
        </div>
      </div>

      <div className="animate-fade-in">
        <div className="rounded-xl shadow-sm overflow-hidden">
          <div className="p-0">
            <div
              ref={tabsWrapperRef}
              className="tabs-scrollable-container pt-3 mb-0 w-full"
              style={{
                overflowX: "auto",
                WebkitOverflowScrolling: "touch",
                maxWidth: "100%",
                minWidth: 0,
              }}
            >
              <div className="global-tabs tabs-sm border-0 px-3 px-md-4 mb-0 flex-nowrap" role="tablist" aria-label="Kategori laporan simpanan" style={{
                display: "inline-flex",
                width: "max-content",
                minWidth: "max-content",
              }}>
                <div role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "list"}
                    aria-controls="pane-report-list"
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 bg-white hover:bg-navy-50 ${activeTab === "list" ? "bg-navy-50 text-navy" : "text-gray-600"}`}
                    onClick={() => setActiveTab("list")}
                  >
                    List Report
                  </button>
                </div>
                <div role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "jurnal"}
                    aria-controls="pane-report-jurnal"
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 bg-white hover:bg-navy-50 ${activeTab === "jurnal" ? "bg-navy-50 text-navy" : "text-gray-600"}`}
                    onClick={() => setActiveTab("jurnal")}
                  >
                    Jurnal Report
                  </button>
                </div>
              </div>

              <div className="p-2 p-md-3">
                {activeTab === "list" && (
                  <div id="pane-report-list">
                    <SimpananListReportTable
                      loading={loading}
                      filteredList={filteredList}
                      reportList={reportList}
                      summary={summary}
                      searchFilters={searchFilters}
                      onFilterChange={handleFilterChange}
                      currentYear={currentYear}
                    />
                  </div>
                )}
                {activeTab === "jurnal" && (
                  <div id="pane-report-jurnal">
                    <SimpananJurnalReportTable
                      loading={loading}
                      summary={summary}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpananReportPage;