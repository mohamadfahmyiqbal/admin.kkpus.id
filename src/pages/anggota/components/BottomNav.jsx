import { Home, Map, Users, CreditCard } from "phosphor-react";
import { encodePageToken } from "../../../utils/helpers";

const BOTTOM_STYLE = (
  <style>{`
    .bottom-nav-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 0.5rem 0.25rem;
      border-radius: 0;
      border: none;
      gap: 0.2rem;
      font-size: 0.65rem;
      font-weight: 600;
      line-height: 1.2;
      color: rgba(0, 0, 0, 0.55);
      text-decoration: none;
      text-align: center;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .dark .bottom-nav-item {
      color: rgba(255, 255, 255, 0.55);
    }
    .bottom-nav-item.active {
      color: #0d6efd;
      background: rgba(13, 110, 253, 0.08);
    }
    .dark .bottom-nav-item.active {
      color: #4dabff;
      background: rgba(13, 110, 253, 0.16);
    }
  `}</style>
);

const TABS = [
  { key: "dashboard", label: "Dashboard", page: "dashboard", icon: <Home size={20} weight="bold" /> },
  { key: "sebaran", label: "Sebaran", page: "transactionsPage", icon: <Map size={20} weight="bold" /> },
  { key: "anggota", label: "Anggota", page: "membersPage", icon: <Users size={20} weight="bold" /> },
  { key: "pembiayaan", label: "Pembiayaan", page: "pinjamanList", icon: <CreditCard size={20} weight="bold" /> },
];

const BottomNav = ({ activeKey = "anggota", onTabChange }) => (
  <nav className="bottom-nav d-block d-md-none" aria-label="Navigasi bawah mobile">
    {BOTTOM_STYLE}
    {TABS.map((tab) => {
      const active = activeKey === tab.key;
      return (
        <a
          key={tab.key}
          href={`/${encodePageToken({ page: tab.page })}`}
          className={`bottom-nav-item ${active ? "active" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            onTabChange?.(tab.key);
          }}
          aria-current={active ? "page" : undefined}
          tabIndex={0}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </a>
      );
    })}
  </nav>
);

export default BottomNav;