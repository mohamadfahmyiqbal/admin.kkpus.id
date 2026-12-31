import { useState, useEffect, useMemo } from "react";
import jualBeliService from "../../../utils/api/UJualBeli";
import exportToExcel from "../../../utils/helpers/exportToExcel";
import {
  ArisanPesertaTab,
  ArisanDanaTab,
  ArisanJurnalTab,
} from "./components/ArisanReportTabs";

const ArisanReport = () => {
  const [activeTab, setActiveTab] = useState("arisan");
  const [loading, setLoading] = useState(false);
  const [listData, setListData] = useState([]);
  const [danaList, setDanaList] = useState([]);
  const [jurnal, setJurnal] = useState({
    totalSetoran: 0,
    totalPenarikan: 0,
    totalProgram: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await jualBeliService.getArisanReport({ all: true });
      if (res.data?.status) {
        setListData(res.data.data.listData || []);
        setDanaList(res.data.data.danaList || []);
        setJurnal(
          res.data.data.jurnal || {
            totalSetoran: 0,
            totalPenarikan: 0,
            totalProgram: 0,
          },
        );
      }
    } catch (err) {
      // Error handled by UI state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const { listTotals, danaTotals } = useMemo(() => {
    const lTotals = listData.reduce(
      (acc, curr) => {
        acc.total_pembayaran += curr.total_pembayaran || 0;
        acc.sisa_cicilan += curr.sisa_cicilan || 0;
        acc.pembayaran_ini += curr.pembayaran_ini || 0;
        acc.pembayaran_lalu += curr.pembayaran_lalu || 0;
        acc.pembayaran_lalu2 += curr.pembayaran_lalu2 || 0;
        return acc;
      },
      {
        total_pembayaran: 0,
        sisa_cicilan: 0,
        pembayaran_ini: 0,
        pembayaran_lalu: 0,
        pembayaran_lalu2: 0,
      },
    );

    const dTotals = danaList.reduce(
      (acc, curr) => {
        acc.total_komitmen += curr.total_komitmen || 0;
        acc.sisa_komitmen += curr.sisa_komitmen || 0;
        acc.penggunaan_ini += curr.penggunaan_ini || 0;
        acc.penggunaan_lalu += curr.penggunaan_lalu || 0;
        acc.penggunaan_lalu2 += curr.penggunaan_lalu2 || 0;
        return acc;
      },
      {
        total_komitmen: 0,
        sisa_komitmen: 0,
        penggunaan_ini: 0,
        penggunaan_lalu: 0,
        penggunaan_lalu2: 0,
      },
    );

    return { listTotals: lTotals, danaTotals: dTotals };
  }, [listData, danaList]);

  const currentYear = new Date().getFullYear();

  // Cognitive overload fix: hide empty tabs
  // WCAG 2.2 AA: Reduce cognitive overload (Prioritas 2 — item #2)
  const hasArisanData = listData.length > 0;
  const hasDanaData = danaList.length > 0;

  const availableTabs = [];
  if (hasArisanData) availableTabs.push("arisan");
  if (hasDanaData) availableTabs.push("penggunaan_dana");
  availableTabs.push("jurnal"); // Jurnal always computed

  const effectiveActiveTab = availableTabs.includes(activeTab)
    ? activeTab
    : availableTabs[0] || "";

  const handleExportExcel = () => {
    const dataToExport = listData.map((item, idx) => ({
      No: idx + 1,
      Nama: item.nama,
      Batch: item.batch,
      Jenis: item.jenis,
      Term: item.term ? `${item.term} Bln` : "-",
      "Total Pembayaran": item.total_pembayaran || 0,
      "Sisa Cicilan": item.sisa_cicilan || 0,
      Status: item.status_cicilan || "-",
      [`Pembayaran ${currentYear}`]: item.pembayaran_ini || 0,
      [`Pembayaran ${currentYear - 1}`]: item.pembayaran_lalu || 0,
      [`Pembayaran ${currentYear - 2}`]: item.pembayaran_lalu2 || 0,
    }));

    exportToExcel(
      dataToExport,
      `Laporan_Arisan_${new Date().toISOString().split("T")[0]}`,
    );
  };

  const tabs = [
    { key: "arisan", label: "Arisan", show: hasArisanData },
    { key: "penggunaan_dana", label: "Penggunaan Dana", show: hasDanaData },
    { key: "jurnal", label: "Jurnal", show: true },
  ].filter((t) => t.show);

  const tabStyle = (key, active) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? "bg-emerald-600 text-white"
        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
    }`;

  return (
    <div className="simpanan-dashboard py-4 px-3 px-md-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-6 animate-fade-in">
        <div>
          <p className="text-neutral-500 small mb-0">
            Laporan pembayaran, penggunaan dana, dan jurnal transaksi arisan.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="inline-flex items-center gap-2 bg-emerald-600 text-white rounded-xl px-4 py-2 font-medium shadow-sm disabled:opacity-60"
            onClick={handleExportExcel}
            disabled={loading || listData.length === 0}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="22" />
              <line x1="9" y1="15" x2="15" y2="15" />
            </svg>
            Export Excel
          </button>
        </div>
      </div>

      <div className="animate-fade-in">
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-0">
            <div className="global-tabs-wrapper mb-3 px-4 pt-3">
              <div
                className="global-tabs border-0 flex-nowrap overflow-x-auto"
                role="tablist"
                aria-label="Kategori laporan arisan"
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={effectiveActiveTab === tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={tabStyle(tab.key, effectiveActiveTab === tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4">
              {effectiveActiveTab === "arisan" && hasArisanData && (
                <ArisanPesertaTab
                  loading={loading}
                  listData={listData}
                  listTotals={listTotals}
                  currentYear={currentYear}
                  formatRupiah={formatCurrency}
                />
              )}
              {effectiveActiveTab === "penggunaan_dana" && hasDanaData && (
                <ArisanDanaTab
                  loading={loading}
                  danaList={danaList}
                  danaTotals={danaTotals}
                  currentYear={currentYear}
                  formatRupiah={formatCurrency}
                />
              )}
              {effectiveActiveTab === "jurnal" && (
                <ArisanJurnalTab
                  loading={loading}
                  jurnal={jurnal}
                  formatRupiah={formatCurrency}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArisanReport;
