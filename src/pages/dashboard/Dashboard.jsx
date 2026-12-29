// PATH: src/pages/dashboard/Dashboard.jsx
import { useState, useEffect, Suspense } from "react";
import { encodePageToken } from "../../utils/helpers";
import { Row, Col, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { lazy } from "react";
const LazyDashboardHeader = lazy(() => import("./components/DashboardHeader"));
const LazyDashboardApprovalQueue = lazy(() => import("./components/DashboardApprovalQueue"));

import DashboardMemberStats from "./components/DashboardMemberStats";
import DashboardMemberDistribution from "./components/DashboardMemberDistribution";
import DashboardSavingsSummary from "./components/DashboardSavingsSummary";
import DashboardSavingsDistribution from "./components/DashboardSavingsDistribution";
import DashboardJualBeliSummary from "./components/DashboardJualBeliSummary";
import DashboardPinjamanSummary from "./components/DashboardPinjamanSummary";
import DashboardInvestasiSummary from "./components/DashboardInvestasiSummary";
import DashboardPendanaanSummary from "./components/DashboardPendanaanSummary";
import DashboardStats from "./components/DashboardStats";
import DashboardNotificationsCard from "./components/DashboardNotificationsCard";
import DashboardBottomNav from "./components/DashboardBottomNav";
import DashboardApprovalModals from "./components/DashboardApprovalModals";

import { useDashboardData } from "./hooks/useDashboardData.jsx";
import { useDashboardModals } from "./hooks/useDashboardModals.jsx";

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("registration");

  const {
    loading,
    statsList,
    categorizedData,
    totalPending,
    notifications,
    error,
    fetchData,
  } = useDashboardData();

  useEffect(() => {
    if (!categorizedData || loading) return;
    
    const availableTabs = Object.keys(categorizedData).filter(
      (key) => categorizedData[key] && categorizedData[key].length > 0
    );
    
    if (availableTabs.length > 0 && !availableTabs.includes(activeTab)) {
      setActiveTab(availableTabs[0]);
    }
  }, [categorizedData, loading, activeTab]);

  const modalState = useDashboardModals(fetchData);

  const handleQuickNav = (pageName) => {
    const routeMap = {
      reportsPage: "reportsPage",
      notificationPage: "transactionsPage",
      membersPage: "membersPage",
    };
    const page = routeMap[pageName] || pageName;
    if (page) navigate(`/${encodePageToken({ page })}`);
  };

  return (
    <Suspense fallback={<div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div>}>
      <main className="pb-5" id="main-content" role="main">
        <LazyDashboardHeader onOpenLogs={() => handleQuickNav("reportsPage")} />

        <DashboardStats stats={statsList} loading={loading} />

        {error && (
          <Alert variant="danger" className="d-flex justify-content-between align-items-center" role="alert" aria-live="assertive">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => fetchData()}>Coba Lagi</button>
          </Alert>
        )}

      <Row>
        <Col xl={8} lg={12} className="mb-4">
          <LazyDashboardApprovalQueue
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            categorizedData={categorizedData}
            totalPending={totalPending}
            loading={loading}
            handleReviewClick={modalState.handleReviewClick}
            handleWithdrawalReviewClick={modalState.handleWithdrawalReviewClick}
            handleJualBeliReviewClick={modalState.handleJualBeliReviewClick}
            handleProgramReviewClick={modalState.handleProgramReviewClick}
            handleTabunganReviewClick={modalState.handleTabunganReviewClick}
            handleInvestasiReviewClick={modalState.handleInvestasiReviewClick}
            onSeeAll={handleQuickNav}
          />
        </Col>

        <Col xl={4} lg={12} className="mb-4">
          <DashboardNotificationsCard
            notifications={notifications}
            onOpenNotifications={() => handleQuickNav("notificationPage")}
          />
        </Col>
      </Row>

        <section aria-labelledby="section-member-stats-heading" className="mb-4">
          <h2 id="section-member-stats-heading" className="sr-only">Statistik Anggota</h2>
          <DashboardMemberStats loading={loading} />
        </section>

        <section aria-labelledby="section-member-distribution-heading" className="mb-4">
          <h2 id="section-member-distribution-heading" className="sr-only">Sebaran Anggota</h2>
          <DashboardMemberDistribution loading={loading} />
        </section>

        <section aria-labelledby="section-savings-summary-heading" className="mb-4">
          <h2 id="section-savings-summary-heading" className="sr-only">Ringkasan Simpanan</h2>
          <DashboardSavingsSummary loading={loading} />
        </section>

        <section aria-labelledby="section-savings-distribution-heading" className="mb-4">
          <h2 id="section-savings-distribution-heading" className="sr-only">Distribusi Transaksi Simpanan</h2>
          <DashboardSavingsDistribution loading={loading} />
        </section>

        <section aria-labelledby="section-jual-beli-heading" className="mb-4">
          <h2 id="section-jual-beli-heading" className="sr-only">Ringkasan Jual Beli</h2>
          <DashboardJualBeliSummary loading={loading} />
        </section>

        <section aria-labelledby="section-pinjaman-heading" className="mb-4">
          <h2 id="section-pinjaman-heading" className="sr-only">Ringkasan Pinjaman</h2>
          <DashboardPinjamanSummary loading={loading} />
        </section>

        <section aria-labelledby="section-investasi-heading" className="mb-4">
          <h2 id="section-investasi-heading" className="sr-only">Ringkasan Investasi Halal</h2>
          <DashboardInvestasiSummary loading={loading} />
        </section>

        <section aria-labelledby="section-pendanaan-heading" className="mb-4">
          <h2 id="section-pendanaan-heading" className="sr-only">Ringkasan Pendanaan Syariah</h2>
          <DashboardPendanaanSummary loading={loading} />
        </section>

      <DashboardApprovalModals modalState={modalState} fetchData={fetchData} />
      </main>

      <DashboardBottomNav />
    </Suspense>
  );
};

export default Dashboard;
