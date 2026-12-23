import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Breadcrumb } from "react-bootstrap";
import Topbar from "./Topbar";
import SidebarNav from "./SidebarNav";
import { encodePageToken } from "../../utils/helpers";
import { APP } from "../../constants/app";
import api from "../../utils/api/common";


/**
 * Peta halaman -> { group, title }. Dipakai untuk breadcrumb + judul dinamis.
 * `group` adalah label kategori di menu sidebar; `null` berarti halaman tanpa grup.
 */
const PAGE_META = {
  dashboard: { group: null, title: "Dashboard" },
  approvalCenter: { group: null, title: "Antrian Persetujuan" },
  membersPage: { group: null, title: "Anggota" },
  reportsPage: { group: null, title: "Laporan" },
  settingsPage: { group: null, title: "Pengaturan" },
  accountPage: { group: null, title: "Akun" },
  registrationsPage: { group: null, title: "Registrasi" },
  billingPage: { group: null, title: "Tagihan" },
  transactionsPage: { group: null, title: "Transaksi" },
  trainingPage: { group: null, title: "Pelatihan" },

  simpananDashboard: { group: "Simpanan", title: "Dashboard" },
  simpananReportPage: { group: "Simpanan", title: "Report" },
  simpananConfigPage: { group: "Simpanan", title: "Nominal Simpanan" },

  jualBeliDashboard: { group: "Jual Beli", title: "Dashboard" },
  jualBeliReport: { group: "Jual Beli", title: "Report" },
  jualBeliReportPage: { group: "Jual Beli", title: "Report" },
  jualBeliMarginConfigPage: { group: "Jual Beli", title: "Margin" },

  pinjamanList: { group: "Pinjaman Lunak", title: "List" },
  pinjamanReport: { group: "Pinjaman Lunak", title: "Report" },
  pinjamanInputModal: { group: "Pinjaman Lunak", title: "Input" },

  arisanBatchPage: { group: "Arisan", title: "Arisan Batch" },
  arisanReport: { group: "Arisan", title: "Report" },
  arisanDraw: { group: "Arisan", title: "Riwayat Kocokan" },

  tabunganList: { group: "Tabungan", title: "List" },
  tabunganReport: { group: "Tabungan", title: "Report" },

  investasiHalalList: { group: "Investasi Halal", title: "List" },
  investasiHalalReport: { group: "Investasi Halal", title: "Report" },

  pendanaanSyariahList: { group: "Pendanaan Syariah", title: "List" },
  pendanaanSyariahReport: { group: "Pendanaan Syariah", title: "Report" },

  akadConfigPage: { group: "Konfigurasi", title: "Akad" },
  paymentFeeConfigPage: { group: "Konfigurasi", title: "Biaya Admin" },
  cooperativeBankConfigPage: { group: "Konfigurasi", title: "Rekening Koperasi" },
  landingContentPage: { group: "Konfigurasi", title: "Landing: Konten" },
  landingDataPage: { group: "Konfigurasi", title: "Landing: Data" },
  articleManagementPage: { group: "Konfigurasi", title: "Artikel" },
  globalConfigPage: { group: "Konfigurasi", title: "Global Config" },
  loanProductConfigPage: { group: "Konfigurasi", title: "Produk Pinjaman" },
};

/** Label halaman saat ini; fallback ke `pageName` bila belum terdaftar. */
const getPageMeta = (pageName) =>
  PAGE_META[pageName] || { group: null, title: pageName || "" };

/**
 * Susun entri breadcrumb: Dashboard > [Grup] > Halaman.
 * `withHome` false dipakai untuk halaman dashboard itu sendiri.
 */
const buildBreadcrumb = (pageName) => {
  const { group, title } = getPageMeta(pageName);
  const items = [];
  if (pageName !== "dashboard") {
    items.push({ label: "Dashboard", page: "dashboard" });
  }
  if (group) items.push({ label: group, page: null });
  items.push({ label: title || "Dashboard", page: null, active: true });
  return items;
};

const LayoutGlobal = ({ children, pageName }) => {
  const navigate = useNavigate();
  const triggerRef = useRef(null);
  const [userData, setUserData] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("userData") || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });

  // Refresh userData when localStorage changes in another tab/window
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "userData") {
        try {
          const parsed = JSON.parse(e.newValue || "{}");
          setUserData(parsed && typeof parsed === "object" ? parsed : {});
        } catch {
          setUserData({});
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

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
    navigate(`/${encodePageToken({ page: "authLogin" })}`);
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
      marginLeft: isDesktop
        ? isSidebarOpen
          ? "calc(var(--sidebar-width, 260px) + 1rem)"
          : "calc(var(--sidebar-width, 260px))"
        : "0px",
      transition: "padding-top var(--transition-normal), margin-left var(--transition-normal)",
      minHeight: "100dvh",
    }),
    [isDesktop, isSidebarOpen],
  );

  const currentPageMeta = useMemo(() => getPageMeta(pageName), [pageName]);
  const breadcrumbItems = useMemo(() => buildBreadcrumb(pageName), [pageName]);
  const currentYear = new Date().getFullYear();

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
        Lewati ke konten utama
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
        aria-hidden={!isDesktop && isSidebarOpen}
        data-inert={!isDesktop && isSidebarOpen}>
        <div className="container-fluid px-3 px-md-4 pt-3">
          <Breadcrumb className="dashboard-breadcrumb mb-0" aria-label="Breadcrumb halaman">
            {breadcrumbItems.map((item, idx) =>
              item.active ? (
                <Breadcrumb.Item active key={`${item.label}-${idx}`} aria-current="page">
                  {item.label}
                </Breadcrumb.Item>
              ) : item.page ? (
                <Breadcrumb.Item
                  key={`${item.label}-${idx}`}
                  href={`/${encodePageToken({ page: item.page })}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/${encodePageToken({ page: item.page })}`);
                  }}
                >
                  {item.label}
                </Breadcrumb.Item>
              ) : (
                <Breadcrumb.Item key={`${item.label}-${idx}`}>{item.label}</Breadcrumb.Item>
              ),
            )}
          </Breadcrumb>
        </div>

        <main
          id="main-content"
          className="container-fluid flex-grow-1 fade-in px-3 px-md-4 py-3"
          role="main"
          tabIndex={-1}
        >
          <h1 className="dashboard-page-title h4 fw-bold text-dark mb-3">
            {currentPageMeta.title || "Dashboard"}
          </h1>
          {children}
        </main>

        <footer className="footer dashboard-footer text-center p-2">
          <div className="d-flex justify-content-between container-fluid">
            <small>Paguyuban Usaha Sukses @{currentYear}</small>
            <small className="text-muted">Powered By Manova</small>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default LayoutGlobal;
