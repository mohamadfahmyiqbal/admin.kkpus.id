
import ApprovalTable from "./ApprovalTable";
import { EmptyState } from "../../../components/ui/EmptyState";

const TABS = [
  { key: "registration", label: "Keanggotaan" },
  { key: "simpanan", label: "Simpanan" },
  { key: "jualBeli", label: "Jual Beli" },
  { key: "program", label: "Program" },
  { key: "tabungan", label: "Tabungan" },
  { key: "investasi", label: "Investasi" },
];

const DashboardApprovalQueue = ({
  activeTab,
  setActiveTab,
  categorizedData,
  totalPending,
  loading,
  handleReviewClick,
  handleWithdrawalReviewClick,
  handleJualBeliReviewClick,
  handleProgramReviewClick,
  handleTabunganReviewClick,
  handleInvestasiReviewClick,
  onSeeAll,
}) => {
  const actionMap = {
    registration: handleReviewClick,
    simpanan: handleWithdrawalReviewClick,
    jualBeli: handleJualBeliReviewClick,
    program: handleProgramReviewClick,
    tabungan: handleTabunganReviewClick,
    investasi: handleInvestasiReviewClick,
  };

  const visibleTabs = TABS.filter(
    (t) => categorizedData[t.key] && categorizedData[t.key].length > 0
  );

  return (
    <div className="border border-neutral-200 shadow-sm rounded-xl bg-white h-100" aria-busy={loading}>
      <div className="bg-white py-4 px-4 border-b border-neutral-200 flex justify-between items-center rounded-t-xl">
        <h5 className="mb-0 font-bold text-lg">Antrian Persetujuan</h5>
        <span role="status" aria-atomic="true">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold">
            {totalPending} Menunggu
          </span>
        </span>
      </div>
      <div className="pt-0">
        <div className="global-tabs-wrapper mb-3">
          <div
            role="tablist"
            aria-label="Kategori antrian persetujuan"
            className="global-tabs tabs-sm flex flex-nowrap gap-2 overflow-x-auto pb-1"
            onKeyDown={(e) => {
              const tabs = Array.from(e.currentTarget.querySelectorAll('[role="tab"]'));
              if (tabs.length === 0) return;
              const currentIndex = tabs.indexOf(document.activeElement);
              let nextIndex = null;
              if (e.key === "ArrowRight") {
                nextIndex = (currentIndex + 1) % tabs.length;
              } else if (e.key === "ArrowLeft") {
                nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
              } else if (e.key === "Home") {
                nextIndex = 0;
              } else if (e.key === "End") {
                nextIndex = tabs.length - 1;
              }
              if (nextIndex !== null) {
                e.preventDefault();
                tabs[nextIndex]?.focus();
              }
            }}
          >
            {visibleTabs.map((t) => (
              <div role="none" key={t.key}>
                <button
                  type="button"
                  role="tab"
                  id={`tab-${t.key}`}
                  aria-controls={`pane-${t.key}`}
                  aria-selected={activeTab === t.key}
                  tabIndex={activeTab === t.key ? 0 : -1}
                  onClick={() => setActiveTab(t.key)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${activeTab === t.key ? "bg-emerald-600 text-white" : "text-neutral-600 hover:bg-neutral-100"}`}
                >
                  {t.label} ({categorizedData[t.key].length})
                </button>
              </div>
            ))}
          </div>
        </div>
        {visibleTabs.map((t) => (
          activeTab === t.key ? (
            <div
              role="tabpanel"
              id={`pane-${t.key}`}
              aria-labelledby={`tab-${t.key}`}
              key={t.key}
            >
              <ApprovalTable
                data={categorizedData[t.key]}
                titleField={t.key === "registration" ? "full_name" : "name"}
                nameField={t.key === "registration" ? "status_name" : "item"}
                loading={loading}
                emptyMessage={`Tidak ada antrian ${t.label.toLowerCase()}`}
                onAction={actionMap[t.key]}
                onSeeAll={onSeeAll}
                seeAllPage="approvalCenter"
              />
            </div>
          ) : null
        ))}
        {totalPending === 0 && !loading && (
          <EmptyState title="Tidak Ada Antrian" message="Semua pengajuan telah diproses." />
        )}
      </div>
    </div>
  );
};

export default DashboardApprovalQueue;
