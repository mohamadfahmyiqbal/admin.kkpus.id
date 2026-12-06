import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Topbar from "./Topbar";
import SidebarNav from "./SidebarNav";
import { jwtEncode } from "../../utils/helpers";
import { APP } from "../../constants/app";
import api from "../../utils/api/common";

const CURRENT_YEAR = new Date().getFullYear();

const LayoutGlobal = ({ children, pageName }) => {
  const navigate = useNavigate();
  const triggerRef = useRef(null);
  const [userData] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("userData") || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (!userData || !Object.keys(userData).length) {
      navigate(`/${jwtEncode({ page: "authLogin" })}`);
    }
  }, [userData, navigate]);

  useEffect(() => {
    let rafId = 0;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setIsDesktop(window.innerWidth >= APP.DESKTOP_WIDTH);
      });
    };
    // Check on mount so desktop/mobile is correct immediately, not only after resize
    handleResize();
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
    triggerRef.current?.focus();
  }, [triggerRef]);

  const handleLogout = useCallback(async () => {
    try {
      // Revoke token + clear HttpOnly cookie di server (ISO A.9.4).
      await api.post("/auth/logout");
    } catch {
      // Gagal logout di server tidak boleh menghalangi logout lokal.
    }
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
        ? "calc(var(--header-height) + 48px)"
        : "var(--header-height-mobile)",
      marginLeft: "0px",
      transition: "padding-top var(--transition-normal), margin-left var(--transition-normal)",
      minHeight: "100dvh",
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
        setTriggerRef={(el) => (triggerRef.current = el)}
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
        data-inert={!isDesktop && isSidebarOpen ? "true" : "false"}
      >
        <main
          id="main-content"
          className="container-fluid flex-grow-1 fade-in px-3 px-md-4 py-3"
          role="main"
          tabIndex={-1}
        >
          {children}
        </main>

        <footer className="footer dashboard-footer text-center p-2">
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
