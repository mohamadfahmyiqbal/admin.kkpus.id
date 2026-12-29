import { useNavigate } from "react-router-dom";
import { encodePageToken } from "../../../utils/helpers";

const ICONS = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  membersPage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  transactionsPage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 8h10v10H1z"/><path d="M5 13V6l5 5 5-5v7"/></svg>`,
  reportsPage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/></svg>`,
  accountPage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/></svg>`,
};

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: ICONS.dashboard },
  { key: "membersPage", label: "Anggota", icon: ICONS.membersPage },
  { key: "transactionsPage", label: "Transaksi", icon: ICONS.transactionsPage },
  { key: "reportsPage", label: "Laporan", icon: ICONS.reportsPage },
  { key: "accountPage", label: "Akun", icon: ICONS.accountPage },
];

const DashboardBottomNav = () => {
  const navigate = useNavigate();
  const go = (page) => navigate(`/${encodePageToken({ page })}`);

  return (
    <nav className="dashboard-bottom-nav" aria-label="Navigasi bawah">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.key}
          type="button"
          className="dashboard-bottom-nav-item"
          onClick={() => go(item.key)}
          aria-label={item.label}
        >
          <span className="dashboard-bottom-nav-icon" dangerouslySetInnerHTML={{ __html: item.icon }} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
};

export default DashboardBottomNav;