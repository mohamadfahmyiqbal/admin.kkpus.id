import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";

import Topbar from "./Topbar";
import SidebarNav from "./SidebarNav";
import { encodePageToken } from "../../utils/helpers";
import { APP } from "../../constants/app";
import api from "../../utils/api/common";
import PropTypes from "prop-types";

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

/**
 * Hook deteksi device type dari window.innerWidth.
 * - Desktop: >= DESKTOP_WIDTH (1024px)
 * - Tablet: >= 768px dan < DESKTOP_WIDTH
 * - Mobile: < 768px
 * 
 * Resize handling menggunakan RAF debounce untuk mencegah layout thrash
 * pada perubahan ukuran window yang cepat.
 */
const useAppDevice = () => {
  const [device, setDevice] = useState(() => {
    if (typeof window !== "undefined") {
      const w = window.innerWidth;
      if (w >= APP.DESKTOP_WIDTH) return "desktop";
      if (w >= 768) return "tablet";
      return "mobile";
    }
    return "desktop";
  });

  useEffect(() => {
    // RAF-throttled resize handler untuk mencegah layout thrash
    let rafId = null;
    const handleResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const w = window.innerWidth;
        if (w >= APP.DESKTOP_WIDTH) setDevice("desktop");
        else if (w >= 768) setDevice("tablet");
        else setDevice("mobile");
      });
    };

    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      window.removeEventListener("resize", handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return device;
};

/**
 * Susunan halaman berdasarkan device type sesuai THEME_STITCH_GUIDE.md:
 * - Desktop (≥1024px): horizontal top navbar, tidak ada vertical sidebar
 * - Tablet (768–1023px): sidebar vertikal drawer dengan toggle + collapse
 * - Mobile (<768px): sidebar vertikal drawer dengan toggle + collapse (overlay)
 */
const LayoutGlobal = ({ children, pageName }) => {
  const navigate = useNavigate();
  const device = useAppDevice();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const triggerRef = useRef(null);

  // User data state with localStorage sync
  const [userData, setUserData] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem("userData") || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });

  // Sync userData when localStorage changes in another tab/window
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

  // Normalize device booleans
  const isDesktop = device === "desktop";
  const isTablet = device === "tablet";
  const isMobile = device === "mobile";

  // Body scroll lock when sidebar drawer is open on tablet/mobile
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!isDesktop && isSidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDesktop, isSidebarOpen]);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setIsSidebarOpen(false);
    triggerRef.current?.focus();
  }, [triggerRef]);

  const handleLogout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      if (process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.error("Gagal logout di server:", err);
      }
      // Gagal logout di server tidak menghalangi logout lokal.
    }
    localStorage.removeItem("userData");
    navigate(`/${encodePageToken({ page: "authLogin" })}`);
  }, [navigate]);

  const wrapperClassName = useMemo(
    () =>
      `dashboard-layout-shell fix-header card-no-border layout-font-family min-h-layout-shell${
        !isDesktop && isSidebarOpen ? " show-sidebar fix-sidebar" : ""
      }`,
    [isDesktop, isSidebarOpen],
  );

  // Page wrapper device class for responsive styling
  // (padding, margin, background moved to CSS classes in _layout.css)

  const currentPageMeta = useMemo(() => getPageMeta(pageName), [pageName]);
  const breadcrumbItems = useMemo(() => buildBreadcrumb(pageName), [pageName]);
  const currentYear = new Date().getFullYear();

  // Show backdrop only when sidebar is open on tablet/mobile (not desktop)
  const showBackdrop = !isDesktop && isSidebarOpen;

  return (
    <>
      {/* Skip link SR-only sebelum main wrapper */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
        data-testid="skip-link"
      >
        Skip to main content
      </a>
      <div
        id="main-wrapper"
        className={wrapperClassName}
        data-testid="layout-wrapper"
      >
        {/* Islamic geometric watermark (decorative, opacity 0.04) */}
        <svg
          className="absolute top-0 left-0 w-[640px] h-[640px] opacity-[0.03] pointer-events-none"
          viewBox="0 0 200 200"
          aria-hidden="true"
        >
          <defs>
            <pattern id="rub-el-hizb-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M20 20 L20 0 L0 0 L0 20 Z M20 40 L0 20 L20 0 Z" fill="currentColor" />
            </pattern>
            <rect width="200" height="200" fill="url(#rub-el-hizb-pattern)" />
          </defs>
          <rect width="100%" height="100%" fill="url(#rub-el-hizb-pattern)" />
        </svg>

        <header data-testid="layout-header">
          <Topbar
            user={userData}
            logout={handleLogout}
            handleToggleSidebar={handleToggleSidebar}
            setTriggerRef={(el) => (triggerRef.current = el)}
            isSidebarShown={isSidebarOpen}
            isDesktop={isDesktop}
            isTablet={isTablet}
            isMobile={isMobile}
          />
        </header>

        <SidebarNav
          user={userData}
          currentPage={pageName}
          onClose={handleCloseSidebar}
          isDesktop={isDesktop}
          isMobile={isMobile}
          isSidebarOpen={isSidebarOpen}
        />

        {showBackdrop && (
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm opacity-0 hover:opacity-75 md:opacity-100 transition-opacity pointer-events-auto z-40"
            data-testid="sidebar-backdrop"
            role="button"
            tabIndex={0}
            aria-label="Tutup sidebar"
            onClick={handleCloseSidebar}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCloseSidebar(e);
              }
            }}
          />
        )}

        <div
          className="page-wrapper dashboard-page-wrapper d-flex flex-column"
          data-testid="page-wrapper"
          data-inert={!isDesktop && isSidebarOpen}>
          <div className="max-w-full w-full px-3 md:px-4 pt-3">
            <nav aria-label="Breadcrumb" className="mb-0" data-testid="breadcrumb">
              <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1" role="list">
                {breadcrumbItems.map((item, idx) => (
                  <li key={`${item.label}-${idx}`} className="flex items-center">
                    {item.active ? (
                      <span aria-current="page" className="text-neutral-600 font-medium">
                        {item.label}
                      </span>
                    ) : item.page ? (
                      <a
                        href={`/${encodePageToken({ page: item.page })}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/${encodePageToken({ page: item.page })}`);
                        }}
                        className="text-navy-600 hover:text-navy-700 underline-offset-4 hover:underline transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <span className="text-neutral-500">{item.label}</span>
                    )}
                    {idx < breadcrumbItems.length - 1 && (
                      <span className="mx-1 text-neutral-400" aria-hidden="true">›</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          </div>

            <main
              id="main-content"
              data-testid="main-content"
              className="max-w-7xl mx-auto px-3 px-md-4 py-3 glass-main-card animate-fade-in"
              role="main"
              tabIndex={-1}
            >
            <h1 className="dashboard-page-title text-headline-lg font-semibold text-neutral-900 mb-3" data-testid="page-title">
              {currentPageMeta.title || "Dashboard"}
            </h1>
            {children}
          </main>

          <footer className="footer dashboard-footer text-center p-2 border-t" data-testid="layout-footer">
            <div className="flex flex-col md:flex-row items-center justify-center gap-2 px-3 md:px-4 py-2">
              <small>© {currentYear} kkpus.id — Paguyuban Usaha Sukses</small>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="text-xs text-neutral-500 p-0 border-none bg-transparent hover:text-neutral-700 transition-colors"
                  data-testid="footer-help"
                >
                  Bantuan
                </button>
                <button
                  type="button"
                  className="text-xs text-neutral-500 p-0 border-none bg-transparent hover:text-neutral-700 transition-colors"
                  data-testid="footer-privacy"
                >
                  Kebijakan Privasi
                </button>
                <button
                  type="button"
                  className="text-xs text-neutral-500 p-0 border-none bg-transparent hover:text-neutral-700 transition-colors"
                  data-testid="footer-terms"
                >
                  Syarat & Ketentuan
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
};

LayoutGlobal.propTypes = {
  /** Halaman aktif untuk breadcrumb + judul dinamis. */
  pageName: PropTypes.string,
  /** Konten halaman yang dirender dalam layout. */
  children: PropTypes.node.isRequired,
};

export default LayoutGlobal;