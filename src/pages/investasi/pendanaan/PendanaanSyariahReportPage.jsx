import { useState } from "react";
import { ArrowClockwise, FilePdf, FileXls } from "phosphor-react";
import investasiService from "../../../utils/api/UInvestasi";
import exportToExcel from "../../../utils/helpers/exportToExcel";
import Swal from "sweetalert2";

const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const Btn = ({
  variant,
  className,
  onClick,
  disabled,
  children,
}) => {
  const base =
    "inline-flex items-center justify-center gap-2 rounded border px-3 py-2 text-sm font-semibold transition disabled:opacity-70 disabled:cursor-not-allowed";
  const variants = {
    white: "bg-white border-neutral-300 shadow-sm text-neutral-600 hover:bg-neutral-50",
    danger: "bg-red-600 border-red-600 text-white hover:bg-red-700",
    success: "bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.white} ${className || ""}`}
    >
      {children}
    </button>
  );
};

const TabButton = ({
  key: tabKey,
  label,
  active,
  onSelect,
}) => (
  <button
    type="button"
    role="tab"
    aria-selected={active === tabKey}
    onClick={() => onSelect(tabKey)}
    className={`py-2 px-3 text-sm font-medium border-b-2 ${
      active
        ? "border-emerald-600 text-emerald-600"
        : "border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-200"
    }`}
  >
    {label}
  </button>
);

const statusBadge = (status) => {
  switch (status) {
    case "COMPLETED":
      return "border border-emerald-200/25 bg-emerald-50/50 text-emerald-800";
    case "ACTIVE":
      return "border border-blue-200/25 bg-blue-50/50 text-blue-800";
    default:
      return "border border-yellow-200/25 bg-yellow-50/50 text-yellow-800";
  }
};

const PendanaanSyariahReportPage = () => {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [activeTab, setActiveTab] = useState("jurnal");

  const fetchReport = async () => {
    setLoading(true);
    try {
      const res = await investasiService.getPendanaanReport();
      if (res.data?.status) {
        setReportData(res.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat laporan pendanaan", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    const exportRows = reportData?.listData?.map((item, idx) => ({
      No: idx + 1,
      ID: item.id,
      Nama: item.nama,
      Keperluan: item.keperluan,
      Termin: `${item.termin} Bln`,
      "Total Pembiayaan":
        (item.tahun_ini?.total || 0) +
        (item.tahun_lalu?.total || 0) +
        (item.tahun_lalu2?.total || 0),
      "Total Cicilan Masuk":
        (item.tahun_ini?.cicilan || 0) +
        (item.tahun_lalu?.cicilan || 0) +
        (item.tahun_lalu2?.cicilan || 0),
      Status: item.status,
    }));
    exportToExcel(
      exportRows || [],
      `Laporan_Pendanaan_Syariah_${new Date().toISOString().split("T")[0]}`
    );
  };

  const renderJurnal = () => (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="bg-white border border-neutral-200 shadow-sm rounded-xl p-4 h-full">
          <h6 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
            TOTAL PENDANAAN
          </h6>
          <h3 className="text-xl font-bold text-emerald-600 mb-0">
            {formatCurrency(reportData.total_pinjaman_keluar || 0)}
          </h3>
        </div>
        <div className="bg-white border border-neutral-200 shadow-sm rounded-xl p-4 h-full">
          <h6 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
            TOTAL DIBAYAR
          </h6>
          <h3 className="text-xl font-bold text-emerald-500 mb-0">
            {formatCurrency(reportData.total_dibayar || 0)}
          </h3>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 shadow-sm rounded-xl p-4 h-full">
          <h6 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
            SISA PIUTANG
          </h6>
          <h3 className="text-xl font-bold text-emerald-700 mb-0">
            {formatCurrency(reportData.sisa_piutang || 0)}
          </h3>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 shadow-sm rounded-xl overflow-hidden mb-4">
        <div className="bg-neutral-50 border-b border-neutral-200 px-4 py-3">
          <h6 className="mb-0 font-bold text-neutral-800 text-sm">
            Ringkasan Saldo Akhir Pendanaan Syariah
          </h6>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm align-middle">
            <caption className="sr-only">
              Ringkasan saldo akhir pendanaan syariah per akun — debet, kredit, dan saldo akhir
            </caption>
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500">
                  Akun
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
                  Debet
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
                  Kredit
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
                  Saldo Akhir
                </th>
              </tr>
            </thead>
            <tbody>
              {jurnal?.saldo_akhir &&
                Object.entries(jurnal.saldo_akhir).map(
                  ([akun, item]) => (
                    <tr key={akun} className="border-b border-neutral-100 last:border-b-0">
                      <td className="px-4 py-3 font-medium capitalize text-neutral-800">
                        {akun.replace("_", " ")}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-neutral-800">
                        {formatCurrency(item.debet)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-neutral-800">
                        {formatCurrency(item.kredit)}
                      </td>
                      <td
                        className={"px-4 py-3 text-right font-bold " + (item.total >= 0 ? "text-emerald-600" : "text-red-600")}
                      >
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  )
                )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderList = () => {
    return (
      <div className="animate-fade-in">
        <div className="overflow-x-auto border border-neutral-200 rounded-xl shadow-sm">
          <table className="w-full text-sm align-middle">
            <caption className="sr-only">
              Laporan data pendanaan syariah anggota — pembiayaan, bagi hasil, tenor, cicilan, piutang, dan status
            </caption>
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500">
                  ID / Nama
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-neutral-500">
                  Keperluan
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-500">
                  Termin
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
                  Total Pembiayaan
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-neutral-500">
                  Total Cicilan Masuk
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-neutral-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {listData?.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-4 py-6 text-center text-neutral-500"
                  >
                    Belum ada data laporan
                  </td>
                </tr>
              ) : (
                listData?.map((item, idx) => {
                  const totalPembiayaan =
                    (item.tahun_ini?.total || 0) +
                    (item.tahun_lalu?.total || 0) +
                    (item.tahun_lalu2?.total || 0);
                  const totalCicilan =
                    (item.tahun_ini?.cicilan || 0) +
                    (item.tahun_lalu?.cicilan || 0) +
                    (item.tahun_lalu2?.cicilan || 0);

                  return (
                    <tr
                      key={idx}
                      className="border-b border-neutral-100 last:border-b-0"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-neutral-800">{item.nama}</div>
                        <p className="text-xs text-neutral-500 mt-1">ID: {item.id}</p>
                      </td>
                      <td className="px-4 py-3 text-neutral-800">{item.keperluan}</td>
                      <td className="px-4 py-3 text-center font-medium text-neutral-800">
                        {item.termin} Bln
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600">
                        {formatCurrency(totalPembiayaan)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-500">
                        {formatCurrency(totalCicilan)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={
                            "inline-block rounded-full px-3 py-1.5 text-xs font-bold border " +
                            statusBadge(item.status)
                          }
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const { jurnal, listData } = reportData;

  if (loading || !reportData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] py-5">
        <div
          className="w-8 h-8 border-4 border-neutral-200 border-t-emerald-600 rounded-full animate-spin mb-3"
          role="status"
        >
          <span className="sr-only">Memuat...</span>
        </div>
        <p className="text-neutral-500 font-medium">
          Memuat Laporan Pendanaan Syariah...
        </p>
      </div>
    );
  }

  return (
    <div className="py-4 px-3 px-md-4">
      <div className="flex flex-col flex-md-row justify-between items-center md:items-center gap-3 mb-4">
        <div>
          <p className="text-xs text-neutral-500 mb-0">
            Laporan neraca piutang, jurnal mutasi, dan performa pembiayaan anggota.
          </p>
        </div>
        <div className="flex gap-2">
          <Btn variant="white" className="shadow-sm" onClick={fetchReport}>
            <ArrowClockwise size={18} aria-hidden="true" /> Refresh
          </Btn>
          <Btn variant="danger" className="shadow-sm" aria-label="Export PDF">
            <FilePdf size={18} aria-hidden="true" /> Export PDF
          </Btn>
          <Btn
            variant="success"
            className="shadow-sm"
            onClick={handleExportExcel}
            disabled={!reportData?.listData}
          >
            <FileXls size={18} aria-hidden="true" /> Export Excel
          </Btn>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 shadow-sm rounded-xl overflow-hidden">
        <div className="border-b border-neutral-200">
          <div
            className="flex flex-nowrap gap-3 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Kategori laporan pendanaan syariah"
          >
            <TabButton
              active={activeTab === "jurnal"}
              onSelect={setActiveTab}
            />
            <TabButton
              key="list"
              active={activeTab === "list"}
              onSelect={setActiveTab}
            />
          </div>
        </div>
        <div className="p-4">
          {activeTab === "jurnal" ? renderJurnal() : renderList()}
        </div>
      </div>
    </div>
  );
};

export default PendanaanSyariahReportPage;
