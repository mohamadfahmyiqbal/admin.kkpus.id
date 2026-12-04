import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Topbar from "./Topbar";
import SidebarNav from "./SidebarNav";
import { jwtEncode } from "../../utils/helpers";

const DESKTOP_WIDTH = 768;
const CURRENT_YEAR = new Date().getFullYear();

const LayoutGlobal = ({ children, pageName }) => {
  const navigate = useNavigate();
  const [userData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("userData") || "{}");
    } catch {
      return {};
    }
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= DESKTOP_WIDTH : true,
  );

  useEffect(() => {
    let rafId = 0;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setIsDesktop(window.innerWidth >= DESKTOP_WIDTH);
      });
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    navigate(`/${jwtEncode({ page: "authLogin" })}`);
  }, [navigate]);

  const wrapperClassName = useMemo(
    () =>
      `dashboard-layout-shell fix-header card-no-border layout-font-family ${
        isDesktop || isSidebarOpen ? "show-sidebar fix-sidebar" : ""
      }`,
    [isDesktop, isSidebarOpen],
  );

  const pageWrapperStyle = useMemo(
    () => ({
      paddingTop: isDesktop
        ? "var(--header-height, 64px)"
        : "var(--header-height-mobile, 58px)",
      marginLeft: "0px",
      transition: "padding-top 0.3s ease, margin-left 0.3s ease",
      minHeight: "100vh",
    }),
    [isDesktop],
  );

  return (
    <div id="main-wrapper" className={wrapperClassName}>
      {/* WCAG 2.4.1: Skip Link for keyboard navigation */}
      <a
        href="#main-content"
        className="skip-link"
        onClick={() => {
          const el = document.getElementById("main-content");
          if (el) el.focus();
        }}
      >
        Skip to main content
      </a>

      <Topbar
        user={userData}
        logout={handleLogout}
        handleToggleSidebar={handleToggleSidebar}
        isSidebarShown={isSidebarOpen}
        isDesktop={isDesktop}
      />

      <SidebarNav
        user={userData}
        currentPage={pageName}
        onClose={handleCloseSidebar}
        isDesktop={isDesktop}
        isSidebarOpen={isSidebarOpen}
      />

      {!isDesktop && isSidebarOpen && (
        <div
          className="dashboard-sidebar-backdrop show"
          onClick={handleCloseSidebar}
          aria-hidden="true"
        />
      )}

      <div
        className="page-wrapper dashboard-page-wrapper d-flex flex-column"
        style={pageWrapperStyle}
        inert={!isDesktop && isSidebarOpen ? "" : undefined}
      >
        <main
          id="main-content"
          className="container-fluid flex-grow-1 fade-in px-3 px-md-4 py-3"
          role="main"
          tabIndex={-1}
        >
          {children}
        </main>

        <footer className="footer dashboard-footer text-center p-2 bg-white border-top">
          <div className="d-flex justify-content-between container-fluid">
            <small>Paguyuban Usaha Sukses @{CURRENT_YEAR}</small>
            <small className="text-muted">Powered By Manova</small>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LayoutGlobal;
