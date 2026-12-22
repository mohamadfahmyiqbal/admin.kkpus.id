import React from 'react';
// PATH: src/pages/dashboard/components/DashboardNavbar.jsx
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { jwtEncode } from "../../../utils/helpers";
import { ChevronRight } from "phosphor-react";
import "./DashboardNavbar.css";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", page: "dashboard" },
  { key: "anggota", label: "Anggota", page: "membersPage" },
  { key: "simpanan", label: "Simpanan", page: "simpananDashboard" },
  { key: "jualBeli", label: "Jual Beli", page: "jualBeliDashboard" },
  { key: "tabungan", label: "Tabungan", page: "tabunganList" },
  { key: "investasi", label: "Investasi", page: "investasiHalalList" },
  { key: "program", label: "Program", page: "pinjamanList" },
  { key: "laporan", label: "Laporan", page: "reportsPage" },
  { key: "pengaturan", label: "Pengaturan", page: "settingsPage" },
];

const DashboardNavbar = () => {
  const navigate = useNavigate();

  const handleNavClick = (page) => {
    navigate(`/${jwtEncode({ page })}`);
  };

  return (
    <nav className="dashboard-navbar" aria-label="Navigasi utama">
      <div className="dashboard-navbar-container container-fluid">
        <div className="d-flex align-items-center">
          <Link
            to="/"
            className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
            onClick={() => handleNavClick("dashboard")}
            aria-current="page"
          >
            <img
              src="/assets/icons/PUSlogo.png"
              alt="Paguyuban Usaha Sukses logo"
              className="navbar-brand-logo"
              width={32}
              height={32}
            />
            <span className="navbar-brand-text fw-bold">
              Paguyuban Usaha Sukses
            </span>
          </Link>
        </div>

        <div className="navbar-nav-wrapper">
          <ul className="navbar-nav list-unstyled d-flex align-items-center gap-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.key} className="nav-item">
                <button
                  className={`navbar-item d-flex align-items-center gap-2 px-3 py-2 rounded-2xl border-0 bg-transparent transition-all ${
                    item.key === "dashboard"
                      ? "navbar-item-active"
                      : "navbar-item-default"
                  }`}
                  onClick={() => handleNavClick(item.page)}
                  aria-current={item.key === "dashboard" ? "page" : undefined}
                >
                  <span className="navbar-item-icon text-muted flex-shrink-0" aria-hidden="true">
                    <i className={`bi bi-${getIcon(item.key)}`} />
                  </span>
                  <span className="navbar-item-label fw-medium">
                    {item.label}
                  </span>
                  <ChevronRight size={12} weight="regular" className="text-muted flex-shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="d-none d-md-flex align-items-center gap-2 p-2 rounded-2xl bg-white/50 border border-white/20">
            <span className="navbar-user-name fw-medium text-dark-small">Admin PUS</span>
            <div className="navbar-user-avatar bg-navy-soft rounded-circle d-flex align-items-center justify-content-center" style={{ width: 32, height: 32 }}>
              <i className="bi bi-person text-navy" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const getIcon = (key) => {
  const iconMap = {
    dashboard: "speedometer2",
    anggota: "people",
    simpanan: "wallet2",
    jualBeli: "cart",
    tabungan: "piggy-bank",
    investasi: "graph-up",
    program: "star",
    laporan: "file-earmark-bar-graph",
    pengaturan: "gear",
  };
  return iconMap[key] || "circle";
};

export default DashboardNavbar;
