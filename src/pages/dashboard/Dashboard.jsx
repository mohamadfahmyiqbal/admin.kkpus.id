// PATH: src/pages/dashboard/Dashboard.jsx
import { useState, useEffect } from "react";
import { encodePageToken } from "../../utils/helpers";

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
    <>
      <a
        href="#main-content"
        className="skip-link focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
      >
        Lewati ke konten utama
      </a>
      <main className="pb-5" id="main-content" role="main">
        <DashboardHeader onOpenLogs={() => handleQuickNav("reportsPage")} />

        <DashboardStats stats={statsList} loading={loading} />

    {error && (
        <div className="dashboard-error-banner flex justify-between items-center" role="alert" aria-live="assertive">
          <div className="flex items-center gap-2">
            <span className="text-red-600" aria-hidden="true">⚠</span>
            <span>{error}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-md hover:bg-emerald-700 transition-colors"
              onClick={() => fetchData()}
            >
              Coba Lagi
            </button>
          </div>
        </div>
    )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="col-span-1 lg:col-span-8 mb-4">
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
        </div>

        <div className="col-span-1 lg:col-span-4 mb-4">
          <DashboardNotificationsCard
            notifications={notifications}
            onOpenNotifications={() => handleQuickNav("notificationPage")}
          />
        </div>
      </div>

      <DashboardApprovalModals modalState={modalState} fetchData={fetchData} />
      </main>
    </>
  );
};

export default Dashboard;
