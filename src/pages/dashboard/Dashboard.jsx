import React from 'react';
// PATH: src/pages/dashboard/Dashboard.jsx
import { useState, useEffect } from "react";
import { jwtEncode } from "../../utils/helpers";
import { Row, Col, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import DashboardHeader from "./components/DashboardHeader";
import DashboardStats from "./components/DashboardStats";
import DashboardApprovalQueue from "./components/DashboardApprovalQueue";
import DashboardNotificationsCard from "./components/DashboardNotificationsCard";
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorizedData, loading]);

  const modalState = useDashboardModals(fetchData);

  const handleQuickNav = (pageName) => {
    const routeMap = {
      reportsPage: "reportsPage",
      notificationPage: "transactionsPage",
      membersPage: "membersPage",
    };
    const page = routeMap[pageName] || pageName;
    if (page) navigate(`/${jwtEncode({ page })}`);
  };

  return (
    <>
      <a href="#main-content" className="visually-hidden-focusable pb-skip-link">
        Lewati ke konten utama
      </a>
      <main className="pb-5" id="main-content">
        <DashboardHeader onOpenLogs={() => handleQuickNav("reportsPage")} />

        <DashboardStats stats={statsList} loading={loading} />

        {error && (
          <Alert variant="danger" className="d-flex justify-content-between align-items-center" role="alert" aria-live="assertive">
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => fetchData()}>Coba Lagi</button>
          </Alert>
        )}

      <Row>
        <Col xl={8} lg={12} className="mb-4">
          <DashboardApprovalQueue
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

      <DashboardApprovalModals modalState={modalState} fetchData={fetchData} />
      </main>
    </>
  );
};

export default Dashboard;
