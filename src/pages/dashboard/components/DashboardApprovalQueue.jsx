import { memo } from "react";
import { Card, Badge, Tab, Nav } from "react-bootstrap";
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

const DashboardApprovalQueue = memo(function DashboardApprovalQueue({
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
}) {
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
    <Card className="border-0 shadow-sm h-100" aria-busy={loading}>
      <Card.Header className="bg-white py-3 border-0 d-flex justify-content-between align-items-center">
        <h5 className="mb-0 fw-bold">Antrian Persetujuan</h5>
        <span role="status" aria-atomic="true">
          <Badge bg="warning" pill className="px-3 py-2">
            {totalPending} Menunggu
          </Badge>
        </span>
      </Card.Header>
      <Card.Body className="pt-0">
        <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
          <div className="global-tabs-wrapper mb-3">
            <Nav
              variant="pills"
              className="global-tabs tabs-sm flex-wrap"
              role="tablist"
              aria-label="Kategori antrian persetujuan"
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
                } else if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  const focused = document.activeElement;
                  const tabKey = tabs.indexOf(focused) >= 0
                    ? visibleTabs[tabs.indexOf(focused)]?.key
                    : null;
                  if (tabKey) setActiveTab(tabKey);
                }
              }}
            >
              {visibleTabs.map((t) => (
                <Nav.Item role="presentation" key={t.key}>
                  <Nav.Link
                    eventKey={t.key}
                    role="tab"
                    id={`tab-${t.key}`}
                    aria-controls={`pane-${t.key}`}
                    aria-selected={activeTab === t.key}
                    tabIndex={activeTab === t.key ? 0 : -1}
                  >
                    {t.label} ({categorizedData[t.key].length})
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
          </div>
          <Tab.Content>
            {visibleTabs.map((t) => (
              <Tab.Pane
                eventKey={t.key}
                id={`pane-${t.key}`}
                role="tabpanel"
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
              </Tab.Pane>
            ))}
          </Tab.Content>
        </Tab.Container>
        {totalPending === 0 && !loading && (
          <EmptyState title="Tidak Ada Antrian" message="Semua pengajuan telah diproses." />
        )}
      </Card.Body>
    </Card>
  );
});
export default DashboardApprovalQueue;
