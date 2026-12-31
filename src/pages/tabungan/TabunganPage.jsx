import { useState, useEffect } from "react";
import {
  FileArrowDown,
  Plus,
  Coins,
  PencilSimple,
  Trash,
  FolderOpen,
  FileXls,
} from "phosphor-react";
import Swal from "sweetalert2";
import tabunganService from "../../utils/api/UTabungan";
import commonApi from "../../utils/api/common";
import exportToExcel from "../../utils/helpers/exportToExcel";
import TabunganProgressTable from "./components/TabunganProgressTable";
import TabunganTransactionsTab from "./components/TabunganTransactionsTab";
import MasterProgramModal from "./components/MasterProgramModal";
import ImportTabunganModal from "./components/ImportTabunganModal";

const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const BtnOutline = ({ children, onClick, disabled, title, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 font-medium text-sm shadow-sm transition-colors hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

const BtnPrimary = ({ children, onClick, disabled, className = "" }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 text-white font-medium text-sm shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

const PillNav = ({ active, items, onSelect }) => (
  <div className="flex flex-nowrap bg-white p-1 rounded-xl shadow-sm" style={{ width: "fit-content" }}>
    {items.map((item) => {
      const activeItem = active === item.key;
      return (
        <button
          type="button"
          key={item.key}
          onClick={() => onSelect(item.key)}
          aria-current={activeItem ? "page" : undefined}
          className={`px-3 px-md-4 py-2 rounded-full font-medium text-sm transition-colors ${
            activeItem
              ? "bg-white text-neutral-900"
              : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50"
          }`}
        >
          {item.label}
        </button>
      );
    })}
  </div>
);

const SpinnerIcon = ({ size = "w-5 h-5", className = "" }) => (
  <svg
    className={`${size} text-current animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

const TabunganPage = () => {
  const [activeTab, setActiveTab] = useState("peserta");
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingPrograms, setLoadingPrograms] = useState(false);

  const [summaryCards, setSummaryCards] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [masterPrograms, setMasterPrograms] = useState([]);

  const [showProgramModal, setShowProgramModal] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);

  const fetchTabunganSummary = async () => {
    setLoadingSummary(true);
    try {
      const res = await commonApi.get("/tabungan/admin");
      if (res.data?.data) {
        const summary = res.data.data.summary || {};
        const cards = [];
        let idCounter = 1;

        Object.keys(summary)
          .sort((a, b) => b - a)
          .forEach((year) => {
            const yData = summary[year];
            Object.keys(yData).forEach((cat) => {
              cards.push({
                id: idCounter++,
                title: `Tabungan ${cat} (${year})`,
                total: formatCurrency(yData[cat]),
                year,
              });
            });
          });

        setSummaryCards(cards);
        setTableData(
          (res.data.data.list || []).map((item) => ({
            id: item.id,
            kategori: item.kategori,
            nama: item.nama,
            term: item.term,
            target: item.target,
            setoran: item.setoran,
            saldo: item.saldo,
            status: item.status,
            members: item.members || [],
          }))
        );
      }
    } catch (err) {
      /* console.error: "Gagal mengambil data tabungan:", err */
    } finally {
      setLoadingSummary(false);
    }
  };

  const fetchMasterPrograms = async () => {
    setLoadingPrograms(true);
    try {
      const res = await tabunganService.getPrograms();
      if (res.data?.success) {
        setMasterPrograms(res.data.data || []);
      }
    } catch (err) {
      /* console.error: "Gagal mengambil program tabungan:", err */
    } finally {
      setLoadingPrograms(false);
    }
  };

  useEffect(() => {
    fetchTabunganSummary();
    fetchMasterPrograms();
  }, []);

  const handleExportTabungan = () => {
    if (!tableData || tableData.length === 0) {
      Swal.fire("Info", "Tidak ada data tabungan untuk diexport.", "info");
      return;
    }

    const exportRows = [];
    tableData.forEach((program, _pIdx) => {
      if (program.members && program.members.length > 0) {
        program.members.forEach((m, _mIdx) => {
          exportRows.push({
            No: exportRows.length + 1,
            "Program Tabungan": program.nama || "-",
            Kategori: program.kategori || "-",
            "No. Anggota": m.no_anggota || m.member_id || "-",
            "Nama Anggota": m.nama || m.nama_anggota || "-",
            "Target Nominal": parseFloat(m.target || program.target) || 0,
            "Total Setoran": parseFloat(m.setoran) || 0,
            "Saldo Akhir": parseFloat(m.saldo) || 0,
            "Tenor (Bulan)": m.term || program.term || "-",
            Status: m.status || program.status || "Aktif",
          });
        });
      } else {
        exportRows.push({
          No: exportRows.length + 1,
          "Program Tabungan": program.nama || "-",
          Kategori: program.kategori || "-",
          "No. Anggota": "-",
          "Nama Anggota": "-",
          "Target Nominal": parseFloat(program.target) || 0,
          "Total Setoran": parseFloat(program.setoran) || 0,
          "Saldo Akhir": parseFloat(program.saldo) || 0,
          "Tenor (Bulan)": program.term || "-",
          Status: program.status || "Aktif",
        });
      }
    });

    const today = new Date().toISOString().split("T")[0];
    exportToExcel(exportRows, `Data_Peserta_Tabungan_${today}`);
  };

  const handleExportPrograms = () => {
    if (!masterPrograms || masterPrograms.length === 0) {
      Swal.fire("Info", "Tidak ada master program tabungan untuk diexport.", "info");
      return;
    }

    const exportRows = masterPrograms.map((prog, idx) => ({
      No: idx + 1,
      "Nama Program": prog.nama || "-",
      Kategori: prog.kategori || "-",
      "Target Nominal": parseFloat(prog.target) || 0,
      "Setoran Rutin": parseFloat(prog.setoran) || 0,
      "Tenor (Bulan)": prog.term || 0,
      Deskripsi: prog.deskripsi || "-",
      Status: prog.status || "Aktif",
    }));

    const today = new Date().toISOString().split("T")[0];
    exportToExcel(exportRows, `Master_Program_Tabungan_${today}`);
  };

  const handleDeleteProgram = (id) => {
    Swal.fire({
      title: "Hapus Program Tabungan?",
      text: "Program yang sudah memiliki peserta tidak dapat dihapus.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await tabunganService.deleteProgram(id);
          Swal.fire("Terhapus!", "Program tabungan berhasil dihapus.", "success");
          fetchMasterPrograms();
        } catch (err) {
          Swal.fire(
            "Gagal",
            err?.response?.data?.message || "Terjadi kesalahan sistem",
            "error"
          );
        }
      }
    });
  };

  return (
    <div className="py-3 md:py-4 px-2 sm:px-3 md:px-4" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-3 md:mb-4 gap-3 animate-fade-in">
        <div>
          <p className="text-neutral-500 text-sm mb-0">
            Kelola progress simpanan target/tabungan mudharabah anggota.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeTab === "peserta" && (
            <>
              <BtnOutline
                onClick={handleExportTabungan}
                disabled={loadingSummary || tableData.length === 0}
                title="Export Data Peserta Tabungan ke Excel"
              >
                <FileXls size={18} className="text-emerald-600" aria-hidden="true" />
                <span>Export Excel</span>
              </BtnOutline>
              <BtnOutline
                onClick={() => setShowImportModal(true)}
                title="Import Excel"
              >
                <FileArrowDown size={18} aria-hidden="true" />
                <span>Import Excel</span>
              </BtnOutline>
            </>
          )}
          {activeTab === "program" && (
            <>
              <BtnOutline
                onClick={handleExportPrograms}
                disabled={loadingPrograms || masterPrograms.length === 0}
                title="Export Master Program Tabungan ke Excel"
              >
                <FileXls size={18} className="text-emerald-600" aria-hidden="true" />
                <span>Export Excel</span>
              </BtnOutline>
              <BtnPrimary
                onClick={() => {
                  setSelectedProgram(null);
                  setShowProgramModal(true);
                }}
              >
                <Plus size={18} aria-hidden="true" />
                <span>Buat Program</span>
              </BtnPrimary>
            </>
          )}
        </div>
      </div>

      <div className="global-tabs-wrapper mb-4 pb-2" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <PillNav
          active={activeTab}
          items={[
            { key: "peserta", label: "Daftar Peserta" },
            { key: "transaksi", label: "Transaksi & Persetujuan" },
            { key: "program", label: "Master Program" },
          ]}
          onSelect={setActiveTab}
        />
      </div>

      <div>
        {/* Tab 1: Daftar Peserta & Cards */}
        {activeTab === "peserta" && (
          <>
            {loadingSummary ? (
              <div className="flex justify-center items-center min-h-[40vh]">
                <SpinnerIcon className="text-primary" />
              </div>
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                  {summaryCards.map((c) => (
                    <div key={c.id} className="shadow-sm border-none h-full rounded-xl p-3 p-md-4 flex items-center border border-neutral-200 bg-white">
                      <div className="me-3 bg-surface-50 rounded-circle flex items-center justify-center text-emerald-600 flex-shrink-0" style={{ width: "46px", height: "46px" }}>
                        <Coins size={22} weight="bold" aria-hidden="true" />
                      </div>
                      <div className="overflow-hidden">
                        <h6 className="text-neutral-500 font-medium text-xs mb-1 uppercase truncate">
                          {c.title}
                        </h6>
                        <h5 className="font-bold text-neutral-900 mb-0 text-sm truncate">{c.total}</h5>
                      </div>
                    </div>
                  ))}
                </div>

                <TabunganProgressTable
                  currentPage="tabunganList"
                  tableData={tableData}
                />
              </>
            )}
          </>
        )}

        {/* Tab 2: Transaksi & Persetujuan */}
        {activeTab === "transaksi" && (
          <TabunganTransactionsTab />
        )}

        {/* Tab 3: Master Program */}
        {activeTab === "program" && (
          <>
            {loadingPrograms ? (
              <div className="flex justify-center items-center min-h-[40vh]">
                <SpinnerIcon className="text-primary" />
              </div>
            ) : (
              <div className="shadow-sm border-none rounded-xl overflow-hidden border border-neutral-200 mb-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-nowrap">
                    <caption className="sr-only">Master program tabungan dengan aksi edit dan hapus</caption>
                    <thead className="bg-surface-50">
                      <tr>
                        <th className="px-4 py-3 text-neutral-500 text-xs font-medium">No</th>
                        <th className="px-4 py-3 text-neutral-500 text-xs font-medium">Nama Program</th>
                        <th className="px-4 py-3 text-neutral-500 text-xs font-medium">Kategori</th>
                        <th className="px-4 py-3 text-neutral-500 text-xs font-medium text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200">
                      {masterPrograms.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center py-10">
                            <div className="text-neutral-400 mb-3">
                              <FolderOpen size={48} className="text-neutral-200 mb-2 opacity-50" aria-hidden="true" />
                              <br />
                              Belum ada master program tabungan.
                            </div>
                          </td>
                        </tr>
                      ) : (
                        masterPrograms.map((p, idx) => (
                          <tr key={p.saving_target_id || idx}>
                            <td className="px-4 py-3 text-neutral-500 text-xs">{idx + 1}</td>
                            <td className="px-4 py-3 font-medium text-neutral-900">{p.target_name || "-"}</td>
                            <td className="px-4 py-3">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">
                                {p.category || "-"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex justify-center gap-2">
                                <button
                                  type="button"
                                  className="p-1 rounded-full border border-neutral-200 text-emerald-600 shadow-sm flex items-center justify-center hover:bg-emerald-50 transition-colors"
                                  style={{ width: "32px", height: "32px" }}
                                  onClick={() => {
                                    setSelectedProgram(p);
                                    setShowProgramModal(true);
                                  }}
                                  title="Edit Program"
                                  aria-label={`Edit program ${p.target_name || ""}`}
                                >
                                  <PencilSimple size={18} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  className="p-1 rounded-full border border-neutral-200 text-danger shadow-sm flex items-center justify-center hover:bg-danger/10 transition-colors"
                                  style={{ width: "32px", height: "32px" }}
                                  onClick={() => handleDeleteProgram(p.saving_target_id)}
                                  title="Hapus Program"
                                  aria-label={`Hapus program ${p.target_name || ""}`}
                                >
                                  <Trash size={18} aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Buat / Edit Master Program */}
      <MasterProgramModal
        show={showProgramModal}
        onHide={() => setShowProgramModal(false)}
        program={selectedProgram}
        onSuccess={() => {
          setShowProgramModal(false);
          fetchMasterPrograms();
        }}
      />

      {/* Modal Import Excel */}
      <ImportTabunganModal
        show={showImportModal}
        onHide={() => setShowImportModal(false)}
        onSuccess={() => fetchTabunganSummary()}
      />
    </div>
  );
};

export default TabunganPage;
