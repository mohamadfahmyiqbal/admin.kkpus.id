import React from 'react';
// PATH: src/pages/dashboard/components/DashboardSidebar.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { jwtEncode } from "../../../utils/helpers";
import { Menu, X, ChevronRight } from "phosphor-react";
import "./DashboardSidebar.css";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: <i className="bi bi-speedometer2" aria-hidden="true" />, page: "dashboard" },
  { key: "anggota", label: "Anggota", icon: <i className="bi bi-people" aria-hidden="true" />, page: "membersPage" },
  { key: "simpanan", label: "Simpanan", icon: <i className="bi bi-wallet2" aria-hidden="true" />, page: "simpananDashboard" },
  { key: "jualBeli", label: "Jual Beli", icon: <i className="bi bi-cart" aria-hidden="true" />, page: "jualBeliDashboard" },
  { key: "tabungan", label: "Tabungan", icon: <i className="bi bi-piggy-bank" aria-hidden="true" />, page: "tabunganList" },
  { key: "investasi", label: "Investasi", icon: <i className="bi bi-graph-up" aria-hidden="true" />, page: "investasiHalalList" },
  { key: "program", label: "Program", icon: <i className="bi bi-star" aria-hidden="true" />, page: "pinjamanList" },
  { key: "laporan", label: "Laporan", icon: <i className="bi bi-file-earmark-bar-graph" aria-hidden="true" />, page: "reportsPage" },
  { key: "pengaturan", label: "Pengaturan", icon: <i className="bi bi-gear" aria-hidden="true" />, page: "settingsPage" },
];

const DashboardSidebar = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    // Collapse sidebar on mobile by default
    setCollapsed(window.innerWidth < 992);
  }, []);

  const handleResize = () => setCollapsed(window.innerWidth < 992);
  useEffect(() => {
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleNavClick = (page) => {
    navigate(`/${jwtEncode({ page })}`);
    if (window.innerWidth < 992) onToggle();
  };

  return (
    <aside
      className={`dashboard-sidebar ${open ? "open" : ""} ${collapsed ? "collapsed" : ""}`}
      aria-label="Navigasi utama"
    >
      <div className="sidebar-overlay" onClick={onToggle} aria-hidden="true" />

      <div className="sidebar-content">
        {/* Brand */}
        <div className="sidebar-brand d-flex align-items-center gap-3 p-4">
          <button
            className="sidebar-toggle btn btn-ghost p-2 rounded-circle d-flex align-items-center justify-content-center"
            onClick={onToggle}
            aria-label={collapsed ? "Buka navigasi" : "Tutup navigasi"}
          >
            {collapsed ? <Menu size={20} weight="bold" /> : <X size={20} weight="bold" />}
          </button>
          <Link
            to="/"
            className="d-flex align-items-center gap-2 text-decoration-none"
            onClick={() => handleNavClick("dashboard")}
          >
            <img
              src="/assets/icons/PUSlogo.png"
              alt="Paguyuban Usaha Sukses logo"
              className="sidebar-brand-logo"
              width={36}
              height={36}
            />
            {!collapsed && (
              <span className="sidebar-brand-title fw-bold text-white">
                Paguyuban Usaha Sukses
              </span>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav" aria-label="Menu utama">
          <ul className="list-unstyled">
            {NAV_ITEMS.map((item) => (
              <li key={item.key} className="mb-1">
                <button
                  className={`sidebar-item d-flex align-items-center gap-3 w-100 text-start border-0 bg-transparent p-3 rounded-xl transition-all ${
                    item.key === "dashboard"
                      ? "sidebar-item-active"
                      : ""
                  }`}
                  onClick={() => handleNavClick(item.page)}
                  aria-current={item.key === "dashboard" ? "page" : undefined}
                >
                  <span className="sidebar-icon d-flex align-items-center justify-content-center flex-shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="sidebar-label text-white/80 fw-medium">
                      {item.label}
                    </span>
                  )}
                  {!collapsed && (
                    <ChevronRight size={14} weight="regular" color="#d4af37" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer p-4 border-top border-white/10">
          <div className="d-flex align-items-center gap-3">
            <div className="sidebar-avatar bg-white/10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
              <i className="bi bi-person text-white" aria-hidden="true" />
            </div>
            <div className="sidebar-user-info">
              {!collapsed && (
                <>
                  <div className="fw-bold text-white small">Admin PUS</div>
                  <div className="text-white/50 xs">Koperasi Syariah</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
