import React from 'react';
// PATH: src/pages/dashboard/components/DashboardDrawer.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { jwtEncode } from "../../../utils/helpers";
import { X } from "phosphor-react";
import "./DashboardDrawer.css";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "speedometer2", page: "dashboard" },
  { key: "anggota", label: "Anggota", icon: "people", page: "membersPage" },
  { key: "simpanan", label: "Simpanan", icon: "wallet2", page: "simpananDashboard" },
  { key: "jualBeli", label: "Jual Beli", icon: "cart", page: "jualBeliDashboard" },
  { key: "tabungan", label: "Tabungan", icon: "piggy-bank", page: "tabunganList" },
  { key: "investasi", label: "Investasi", icon: "graph-up", page: "investasiHalalList" },
  { key: "program", label: "Program", icon: "star", page: "pinjamanList" },
  { key: "laporan", label: "Laporan", icon: "file-earmark-bar-graph", page: "reportsPage" },
  { key: "pengaturan", label: "Pengaturan", icon: "gear", page: "settingsPage" },
];

const DashboardDrawer = ({ open, onClose }) => {
  const navigate = useNavigate();

  useEffect(() => {
    // Handle Escape key to close drawer
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleNavClick = (page) => {
    navigate(`/${jwtEncode({ page })}`);
    onClose();
  };

  return (
    <aside
      className={`dashboard-drawer ${open ? "open" : ""}`}
      aria-label="Navigasi utama"
      role="navigation"
    >
      {/* Drawer overlay (backdrop) */}
      <div
        className="dashboard-drawer-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="dashboard-drawer-content">
        {/* Drawer header */}
        <div className="dashboard-drawer-header d-flex align-items-center justify-content-between p-4">
          <Link
            to="/"
            className="d-flex align-items-center gap-2 text-decoration-none"
            onClick={() => { handleNavClick("dashboard"); }}
          >
            <img
              src="/assets/icons/PUSlogo.png"
              alt="Paguyuban Usaha Sukses logo"
              className="drawer-brand-logo"
              width={36}
              height={36}
            />
            <span className="drawer-brand-text fw-bold text-white">
              Paguyuban Usaha Sukses
            </span>
          </Link>
          <button
            className="btn btn-ghost p-2 rounded-circle d-flex align-items-center justify-content-center"
            onClick={onClose}
            aria-label="Tutup menu navigasi"
          >
            <X size={20} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Drawer navigation */}
        <nav className="dashboard-drawer-nav" aria-label="Menu utama drawer">
          <ul className="list-unstyled">
            {NAV_ITEMS.map((item) => (
              <li key={item.key} className="mb-1">
                <button
                  className="drawer-item d-flex align-items-center gap-3 w-100 text-start border-0 bg-transparent p-3 rounded-xl"
                  onClick={() => handleNavClick(item.page)}
                  aria-current={item.key === "dashboard" ? "page" : undefined}
                  style={{
                    backgroundColor:
                      item.key === "dashboard"
                        ? "rgba(212, 175, 55, 0.15)"
                        : "transparent",
                    color: item.key === "dashboard" ? "#020c27" : "#1e293b",
                  }}>
                  <span
                    className="drawer-icon d-flex align-items-center justify-content-center flex-shrink-0"
                    aria-hidden="true"
                  >
                    <i className={`bi bi-${item.icon}`} />
                  </span>
                  <span className="drawer-label fw-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Drawer footer */}
        <div className="dashboard-drawer-footer p-4 border-top border-white/10">
          <div className="d-flex align-items-center gap-3">
            <div className="drawer-avatar bg-white/10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
              <i className="bi bi-person text-white" aria-hidden="true" />
            </div>
            <div className="drawer-user-info">
              <div className="fw-bold text-white small">Admin PUS</div>
              <div className="text-white/50 xs">Koperasi Syariah</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default DashboardDrawer;
