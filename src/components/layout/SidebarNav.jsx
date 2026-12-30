import { memo, useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaChartPie,
  FaUsers,
  FaWallet,
  FaShoppingCart,
  FaHandHoldingUsd,
  FaPiggyBank,
  FaChartLine,
  FaFileAlt,
  FaCogs,
  FaUserShield,
  FaLockOpen,
} from "react-icons/fa";
import { X } from "phosphor-react";
import { encodePageToken } from "../../utils/helpers";

const Submenu = memo(function Submenu({ items, isOpen, currentPage, onNavigate }) {
  return (
    <ul className={`sidebar-submenu list-unstyled ${isOpen ? "show" : ""}`} role="group">
      {items.map((child, idx) => (
        <li key={child.href || idx} className={child.href === currentPage ? "active" : ""}>
          <button
            type="button"
            className={`sidebar-link-btn ${child.href === currentPage ? "active" : ""}`}
            aria-current={child.href === currentPage ? "page" : undefined}
            aria-label={child.label}
            onClick={() => onNavigate(child.href)}
          >
            {child.icon && <child.icon className="sidebar-icon" size={16} aria-hidden="true" />}
            <span className="sidebar-text">{child.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
});

const MenuItem = memo(function MenuItem({
  item,
  currentPage,
  isOpen,
  onDropdownToggle,
  onNavigate,
}) {
  const hasChildren = Boolean(item.children && item.children.length);

  if (!hasChildren) {
    return (
      <li className={item.href === currentPage ? "active" : ""}>
        <button
          type="button"
          className={`sidebar-link-btn ${item.href === currentPage ? "active" : ""}`}
          aria-current={item.href === currentPage ? "page" : undefined}
          aria-label={item.label}
          onClick={() => onNavigate(item.href)}
        >
          {item.icon && <item.icon className="sidebar-icon" size={16} aria-hidden="true" />}
          <span className="sidebar-text">{item.label}</span>
        </button>
      </li>
    );
  }

  return (
    <li className={isOpen ? "active" : ""}>
      <button
        type="button"
        className="sidebar-link-btn has-arrow"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={`submenu-${item.key}`}
        onClick={(e) => onDropdownToggle(item.key, e)}
      >
        {item.icon && <item.icon className="sidebar-icon" size={16} aria-hidden="true" />}
        <span className="sidebar-text">{item.label}</span>
      </button>
      <Submenu
        items={item.children}
        isOpen={isOpen}
        currentPage={currentPage}
        onNavigate={onNavigate}
      />
    </li>
  );
});

/** Submenu dianggap aktif bila salah satu anaknya adalah halaman saat ini. */
const itemHasActiveChild = (item, currentPage) =>
  Boolean(item.children && item.children.some((c) => c.href === currentPage));

export const SidebarNav = ({
  user,
  currentPage,
  onClose,
  isDesktop,
  isMobile,
  isSidebarOpen,
}) => {
  const navigate = useNavigate();
  const [openKeys, setOpenKeys] = useState({});
  const asideRef = useRef(null);

  const menuItems = useMemo(
    () => [
      { label: "Dashboard", href: "dashboard", icon: FaChartPie, key: "dashboard" },
      { label: "Anggota", href: "membersPage", icon: FaUsers, key: "members_menu" },
      {
        label: "Simpanan",
        icon: FaWallet,
        key: "simpanan_menu",
        children: [
          { label: "Dashboard", href: "simpananDashboard", icon: FaChartPie },
          { label: "Report", href: "simpananReportPage", icon: FaFileAlt },
        ],
      },
      {
        label: "Jual Beli",
        icon: FaShoppingCart,
        key: "jual_beli",
        children: [
          { label: "Dashboard", href: "jualBeliDashboard", icon: FaChartPie },
          { label: "Report", href: "jualBeliReportPage", icon: FaFileAlt },
        ],
      },
      {
        label: "Pinjaman Lunak",
        icon: FaHandHoldingUsd,
        key: "pinjaman_lunak",
        children: [
          { label: "List", href: "pinjamanList" },
          { label: "Report", href: "pinjamanReport" },
          { label: "Input Modal", href: "pinjamanInputModal" },
        ],
      },
      {
        label: "Arisan",
        icon: FaUsers,
        key: "arisan",
        children: [
          { label: "Arisan Batch", href: "arisanBatchPage" },
          { label: "Report", href: "arisanReport" },
        ],
      },
      {
        label: "Tabungan",
        icon: FaPiggyBank,
        key: "tabungan",
        children: [
          { label: "List", href: "tabunganList" },
          { label: "Report", href: "tabunganReport" },
        ],
      },
      {
        label: "Investasi Halal",
        icon: FaChartLine,
        key: "investasi-halal",
        children: [
          { label: "List", href: "investasiHalalList" },
          { label: "Report", href: "investasiHalalReport" },
        ],
      },
      {
        label: "Pendanaan Syariah",
        icon: FaChartLine,
        key: "pendanaan-syariah",
        children: [
          { label: "List", href: "pendanaanSyariahList" },
          { label: "Report", href: "pendanaanSyariahReport" },
        ],
      },
      { label: "Laporan", href: "reportsPage", icon: FaFileAlt, key: "reports" },
      {
        label: "Konfigurasi",
        icon: FaCogs,
        key: "konfigurasi",
        children: [
          { label: "Akad", href: "akadConfigPage" },
          { label: "Nominal Simpanan", href: "simpananConfigPage" },
          { label: "Biaya Admin", href: "paymentFeeConfigPage" },
          { label: "Rekening Koperasi", href: "cooperativeBankConfigPage" },
          { label: "Landing: Konten", href: "landingContentPage" },
          { label: "Landing: Data", href: "landingDataPage" },
          { label: "Artikel", href: "articleManagementPage" },
          { label: "Global Config", href: "globalConfigPage" },
          { label: "Produk Pinjaman", href: "loanProductConfigPage" },
          { label: "Margin Jual Beli", href: "jualBeliMarginConfigPage" },
          { label: "Buka Kunci Akun", href: "unlockAccountPage", icon: FaLockOpen },
        ],
      },
      { label: "Pengaturan", href: "settingsPage", icon: FaCogs, key: "settings" },
    ],
    [],
  );

  // Halaman aktif menentukan submenu yang terbuka (desktop dropdown & drawer).
  useEffect(() => {
    setOpenKeys((prev) => {
      const next = {};
      for (const item of menuItems) {
        if (!item.children) continue;
        if (prev[item.key] || itemHasActiveChild(item, currentPage)) next[item.key] = true;
      }
      return next;
    });
  }, [currentPage, menuItems]);

  // Focus trap + Escape untuk drawer tablet/mobile.
  useEffect(() => {
    if (isDesktop || !isSidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = asideRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDesktop, isSidebarOpen, onClose]);

  // Desktop horizontal: tutup dropdown saat klik di luar sidebar.
  useEffect(() => {
    if (!isDesktop) return;
    const handleClickOutside = (e) => {
      if (asideRef.current && !asideRef.current.contains(e.target)) setOpenKeys({});
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDesktop]);

  const handleDropdownToggle = (key, e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpenKeys((prev) => (prev[key] ? {} : { [key]: true }));
  };

  const handleNavigate = (page) => {
    if (!page) return;
    setOpenKeys({});
    navigate(`/${encodePageToken({ page })}`);
    if (!isDesktop) onClose?.();
  };

  // ---- Desktop (>=1024px): navbar HORIZONTAL di bawah topbar ----
  if (isDesktop) {
    return (
      <nav
        ref={asideRef}
        className="hidden lg:block bg-surface-container-lowest/90 backdrop-blur-md shadow-sm"
        role="navigation"
        aria-label="Navigasi utama"
      >
        <div className="scroll-sidebar h-100 d-flex flex-column">
          <nav className="sidebar-nav flex-grow-1 sidebar-nav-container">
            <ul id="sidebarnav" role="menu" aria-label="Menu utama" className="list-none">
              {menuItems.map((item, idx) => (
                <MenuItem
                  key={item.key || idx}
                  item={item}
                  currentPage={currentPage}
                  isOpen={Boolean(openKeys[item.key])}
                  onDropdownToggle={handleDropdownToggle}
                  onNavigate={handleNavigate}
                />
              ))}
            </ul>
          </nav>
        </div>
      </nav>
    );
  }

  // ---- Tablet / Mobile (<1024px): drawer VERTICAL kiri ----
  const drawerWidth = isSidebarOpen ? "var(--sidebar-width)" : "var(--sidebar-collapsed-width)";

  return (
    <>
      <div id="drawer-backdrop" className="fixed inset-0 bg-on-tertiary-fixed/50 backdrop-blur-sm" aria-hidden="true" />
      <aside
        ref={asideRef}
        id="sidebar-drawer"
        className={`app-sidebar sidebar-vertical ${drawerWidth} ${isSidebarOpen ? "open" : ""}`}
        role="dialog"
        aria-modal={isSidebarOpen ? "true" : undefined}
        aria-hidden={!isSidebarOpen}
        aria-label="Menu utama"
      >
      <div className="scroll-sidebar h-100 d-flex flex-column">
        <div className="sidebar-brand-box-custom p-4">
          <div className="d-flex align-items-center gap-3 sidebar-brand-logo-wrap">
            <img src="/assets/icons/PUSlogo.png" alt="Logo KKPUS" className="sidebar-brand-logo" />
            <div className="d-flex flex-column sidebar-brand-text">
              <span className="fw-bold text-white fs-15">BACKOFFICE</span>
              <span className="sidebar-brand-subtitle">PUS System</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Tutup menu"
            title="Tutup menu"
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav flex-grow-1 sidebar-nav-container">
          <ul id="sidebarnav" role="menu" aria-label="Menu utama" className="list-unstyled">
            {menuItems.map((item, idx) => (
              <MenuItem
                key={item.key || idx}
                item={item}
                currentPage={currentPage}
                isOpen={Boolean(openKeys[item.key])}
                onDropdownToggle={handleDropdownToggle}
                onNavigate={handleNavigate}
              />
            ))}
          </ul>
        </nav>

        {!isMobile && user && (
          <div className="mt-auto p-4 border-top bg-light">
            <div className="d-flex align-items-center gap-3">
              <div className="rounded-circle bg-white border d-flex align-items-center justify-content-center shadow-sm sidebar-user-avatar">
                <FaUserShield size={24} className="text-muted" aria-hidden="true" />
              </div>
              <div className="d-flex flex-column min-w-0">
                <span className="fw-bold text-dark text-truncate sidebar-user-name">
                  {user.full_name || "Pengguna"}
                </span>
                <span className="text-muted text-truncate sidebar-user-role">
                  {user.roles ? (Array.isArray(user.roles) ? user.roles.join(", ") : user.roles) : "Pengguna"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
    </>
  );
};

export default SidebarNav;
