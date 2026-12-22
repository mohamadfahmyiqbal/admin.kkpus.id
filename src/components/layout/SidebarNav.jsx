import React from 'react';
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
import { jwtEncode } from "../../utils/helpers";

const MenuItem = memo(function MenuItem({ item, currentPage, openKeys, onDropdownToggle, onNavigate }) {
  const hasChildren = Boolean(item.children && item.children.length);
  const key = item.key;
  const isOpen = Boolean(openKeys[key]);

  const isActive = useMemo(() => {
    if (item.href === currentPage) return true;
    if (hasChildren) {
      return item.children.some((c) => c.href === currentPage || (c.children && c.children.some(cc => cc.href === currentPage)));
    }
    return false;
  }, [item, currentPage, hasChildren]);

  if (hasChildren) {
    const activeClass = isActive || isOpen ? "active" : "";
    const handleToggle = (e) => {
      e.preventDefault();
      e.stopPropagation();
      onDropdownToggle(key, e);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        handleToggle(e);
      }
    };
    return (
      <li className={activeClass}>
        <button
          className={`sidebar-link-btn has-arrow ${activeClass}`}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={`submenu-${key}`}
          type="button"
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
        >
          {item.icon && <item.icon className="sidebar-icon" size={16} />}
          <span className="sidebar-text">{item.label}</span>
        </button>
        <ul id={`submenu-${key}`} className={`sidebar-submenu list-unstyled ${isOpen ? "show" : ""}`} role="group" aria-label={item.label}>
          {item.children.map((child, idx) => (
            <MenuItem
              key={child.key || `${key}-${idx}`}
              item={child}
              currentPage={currentPage}
              openKeys={openKeys}
              onDropdownToggle={onDropdownToggle}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li className={isActive ? "active" : ""}>
      <button
        className={`sidebar-link-btn ${isActive ? "active" : ""}`}
        onClick={() => onNavigate(item.href)}
        type="button"
        aria-current={isActive ? "page" : undefined}
      >
        {item.icon && <item.icon className="sidebar-icon" size={16} />}
        <span className="sidebar-text">{item.label}</span>
      </button>
    </li>
  );
});

export const SidebarNav = ({ user, currentPage, onClose, isDesktop, isSidebarOpen }) => {
  const navigate = useNavigate();
  const [openKeys, setOpenKeys] = useState({});
  const asideRef = useRef(null);

  useEffect(() => {
    if (isDesktop || !isSidebarOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;

      const focusable = asideRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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

  useEffect(() => {
    setOpenKeys({});
  }, [currentPage]);

  useEffect(() => {
    if (!isDesktop) return;
    const handleClickOutside = (e) => {
      if (asideRef.current && !asideRef.current.contains(e.target)) {
        setOpenKeys({});
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDesktop]);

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
    []
  );

  const handleDropdownToggle = (key, e) => {
    e.preventDefault();
    e.stopPropagation();
    setOpenKeys((prev) => {
      if (prev[key]) return {};
      return { [key]: true };
    });
  };

  const handleNavigate = (page) => {
    if (!page) return;
    setOpenKeys({});
    navigate(`/${jwtEncode({ page })}`);
    if (!isDesktop) onClose();
  };

  return (
    <aside
      ref={asideRef}
      className={`app-sidebar ${
        isDesktop ? "sidebar-horizontal" : `sidebar-vertical ${isSidebarOpen ? "open" : ""}`
      }`}
      role={isDesktop ? undefined : "dialog"}
      aria-modal={!isDesktop && isSidebarOpen ? "true" : undefined}
      aria-label="Main menu"
    >
      <div className="scroll-sidebar h-100 d-flex flex-column">
        {!isDesktop && (
          <div className="sidebar-brand-box-custom p-4">
            <div className="d-flex align-items-center gap-3 sidebar-brand-logo-wrap">
              <img
                src="/assets/icons/PUSlogo.png"
                alt="Logo KKPUS"
                className="sidebar-brand-logo"
              />
              <div className="d-flex flex-column sidebar-brand-text">
                <span className="fw-bold text-white fs-15">BACKOFFICE</span>
                <span className="sidebar-brand-subtitle">PUS System</span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-link p-0 text-white-50 sidebar-close-btn"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X size={20} weight="bold" aria-hidden="true" />
            </button>
          </div>
        )}

        <nav className="sidebar-nav flex-grow-1 sidebar-nav-container">
          <ul id="sidebarnav" role="menu" className="list-unstyled">
            {menuItems.map((item, idx) => (
              <MenuItem
                key={item.key || idx}
                item={item}
                currentPage={currentPage}
                openKeys={openKeys}
                onDropdownToggle={handleDropdownToggle}
                onNavigate={handleNavigate}
              />
            ))}
          </ul>
        </nav>

        {!isDesktop && user && (
          <div className="mt-auto p-4 border-top bg-light">
            <div className="d-flex align-items-center gap-3">
              <div className="rounded-circle bg-white border d-flex align-items-center justify-content-center shadow-sm sidebar-user-avatar">
                <FaUserShield size={24} className="text-muted" />
              </div>
              <div className="d-flex flex-column min-w-0">
                <span className="fw-bold text-dark text-truncate sidebar-user-name">
                  {user.full_name || "Pengguna"}
                </span>
                <span className="text-muted text-truncate sidebar-user-role">
                  {user.roles ? user.roles.join(", ") : "Pengguna"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default SidebarNav;
