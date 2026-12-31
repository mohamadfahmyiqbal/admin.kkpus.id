import { useState, useEffect } from "react";
import { FileXls } from "phosphor-react";
import jualBeliService from "../../../utils/api/UJualBeli";
import exportToExcel from "../../../utils/helpers/exportToExcel";
import Swal from "sweetalert2";
import {
  ModalTab,
  ListReportTab,
  JurnalTab,
  NeracaTab,
} from "./components/PinjamanReportTabs";
import HutangKasTab from "./components/HutangKasTab";
import AktivaTetapTab from "./components/AktivaTetapTab";

const PinjamanReport = () => {
  const [activeTab, setActiveTab] = useState("modal");
  const [loading, setLoading] = useState(false);

  const [listData, setListData] = useState([]);
  const [modalData, setModalData] = useState([]);
  const [hutangData, setHutangData] = useState([]);
  const [aktivaTetapData, setAktivaTetapData] = useState([]);
  const [listTotals, setListTotals] = useState({
    tahun_ini: { total: 0, pokok: 0, dp: 0, margin: 0, cicilan: 0 },
    tahun_lalu: { total: 0, pokok: 0, dp: 0, margin: 0, cicilan: 0 },
    tahun_lalu2: { total: 0, pokok: 0, dp: 0, margin: 0, cicilan: 0 },
  });
  const [jurnal, setJurnal] = useState({
    totalDebit: 0,
    totalKredit: 0,
    piutangPokok: 0,
    marginDitangguhkan: 0,
    kasDp: 0,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await jualBeliService.getPinjamanReport();
      if (res.data?.status) {
        const d = res.data.data;
        setListData(d.listData || []);
        if (d.listTotals) setListTotals(d.listTotals);
        if (d.jurnal) setJurnal(d.jurnal);
        if (d.modalData) setModalData(d.modalData);
        if (d.hutangData) setHutangData(d.hutangData);
        if (d.aktivaTetapData) setAktivaTetapData(d.aktivaTetapData);
      }
    } catch (err) {
      Swal.error("Gagal memuat laporan pinjaman", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const hasModalData = modalData.length > 0;
  const hasHutangData = hutangData.length > 0;
  const hasAktivaData = aktivaTetapData.length > 0;
  const hasListData = listData.length > 0;
  // Jurnal & Neraca are computed from raw data, always meaningful
  const hasJurnalData = true;
  const hasNeracaData = true;

  // Auto-switch to first available tab when active tab becomes empty
  // WCAG 2.2 AA: Reduce cognitive overload (Prioritas 2 — item #2)
  const availableTabs = [];
  if (hasModalData) availableTabs.push("modal");
  if (hasHutangData) availableTabs.push("hutang");
  if (hasAktivaData) availableTabs.push("aktiva");
  if (hasListData) availableTabs.push("list");
  if (hasJurnalData) availableTabs.push("jurnal");
  if (hasNeracaData) availableTabs.push("neraca");

  const effectiveActiveTab = availableTabs.includes(activeTab)
    ? activeTab
    : availableTabs[0] || "";

  const formatCurrency = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const handleExportExcel = () => {
    const dataToExport = listData.map((item, idx) => ({
      No: idx + 1,
      Nama: item.nama,
      Keperluan: item.keperluan,
      "Jml Pinjaman Tahun Ini": item.tahun_ini?.total || 0,
      "Jml Pinjaman Thn Lalu": item.tahun_lalu?.total || 0,
      "Jml Pinjaman 2 Thn Lalu": item.tahun_lalu2?.total || 0,
      Termin: item.termin ? `${item.termin} Bln` : "-",
      "Cicilan Tahun Ini": item.tahun_ini?.cicilan || 0,
      "Cicilan Thn Lalu": item.tahun_lalu?.cicilan || 0,
      "Cicilan 2 Thn Lalu": item.tahun_lalu2?.cicilan || 0,
      "Sisa Cicilan":
        (item.tahun_ini?.total || 0) +
        (item.tahun_lalu?.total || 0) +
        (item.tahun_lalu2?.total || 0) -
        ((item.tahun_ini?.cicilan || 0) +
          (item.tahun_lalu?.cicilan || 0) +
          (item.tahun_lalu2?.cicilan || 0)),
      "Cicilan Tak Tertagih": 0,
      Status: item.status === "COMPLETED" ? "Lunas" : "Belum Lunas",
    }));

    exportToExcel(
      dataToExport,
      `Laporan_Pinjaman_${new Date().toISOString().split("T")[0]}`
    );
  };

  const tabLabel = (key) => {
    switch (key) {
      case "modal": return "Modal";
      case "hutang": return "Hutang Kas";
      case "aktiva": return "Aktiva Tetap";
      case "list": return "List Report";
      case "jurnal": return "Jurnal";
      case "neraca": return "Neraca";
      default: return key;
    }
  };

  const isTabAvailable = (key) => {
    switch (key) {
      case "modal": return hasModalData;
      case "hutang": return hasHutangData;
      case "aktiva": return hasAktivaData;
      case "list": return hasListData;
      case "jurnal": return hasJurnalData;
      case "neraca": return hasNeracaData;
      default: return false;
    }
  };

  return (
    <div className="simpanan-dashboard py-4 px-3 md:px-4">
      <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-3 animate-fade-in">
        <div>
          <p className="text-neutral-500 text-xs mb-0">
            Laporan neraca dan jurnal transaksi pinjaman lunak anggota.
          </p>
        </div>
        <div>
          <button
            type="button"
            className="bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1 px-3 py-2 rounded-md font-medium text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/50 disabled:opacity-50 disabled:pointer-events-none"
            onClick={handleExportExcel}
            disabled={loading || listData.length === 0}
            aria-label="Export laporan pinjaman ke Excel"
          >
            <FileXls size={15} weight="bold" aria-hidden="true" />
            <span className="hidden sm:inline">Export Excel</span>
          </button>
        </div>
      </div>

      <div className="animate-fade-in">
        <div className="border shadow-sm rounded-xl overflow-hidden">
          <div className="p-0">
            <div role="tablist" aria-label="Kategori laporan pinjaman" className="global-tabs border-0 flex-nowrap overflow-x-auto mb-3 px-4 pt-3">
              {["modal", "hutang", "aktiva", "list", "jurnal", "neraca"].map(
                (key) => {
                  if (!isTabAvailable(key)) return null;
                  return (
                    <button
                      key={key}
                      role="tab"
                      aria-selected={effectiveActiveTab === key}
                      onClick={() => setActiveTab(key)}
                      className={`font-medium inline-flex items-center px-3 py-2 rounded-lg transition-colors ${effectiveActiveTab === key ? "bg-navy-600 text-white shadow-sm" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"}`}
                    >
                      {tabLabel(key)}
                    </button>
                  );
                }
              )}
            </div>

            {/* Tab panels */}
            {effectiveActiveTab === "modal" && (
              <ModalTab loading={loading} modalData={modalData} formatRupiah={formatCurrency} />
            )}
            {effectiveActiveTab === "hutang" && (
              <HutangKasTab
                loading={loading}
                hutangData={hutangData}
                formatRupiah={formatCurrency}
                refreshData={fetchData}
              />
            )}
            {effectiveActiveTab === "aktiva" && (
              <AktivaTetapTab
                loading={loading}
                aktivaTetapData={aktivaTetapData}
                formatRupiah={formatCurrency}
                refreshData={fetchData}
              />
            )}
            {effectiveActiveTab === "list" && (
              <ListReportTab
                loading={loading}
                listData={listData}
                listTotals={listTotals}
                formatRupiah={formatCurrency}
              />
            )}
            {effectiveActiveTab === "jurnal" && (
              <JurnalTab jurnal={jurnal} formatRupiah={formatCurrency} />
            )}
            {effectiveActiveTab === "neraca" && (
              <NeracaTab jurnal={jurnal} formatRupiah={formatCurrency} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PinjamanReport;
