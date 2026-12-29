import { useEffect, useCallback } from "react";
import { Button } from "react-bootstrap";
import { X, Layout, Users, Building, PiggyBank, CreditCard, Wallet, ShieldCheck, LineChart, Gear } from "phosphor-react";

/* Drawer panel styling; berlaku untuk light & dark mode. */
const drawerStyle = (
  <style>{`
    .drawer-panel {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1060;
      height: 100%;
      width: 280px;
      max-width: 80vw;
      outline: none;
    }
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1050;
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(2px);
    }
    .dark .drawer-panel {
      background: rgba(15, 23, 42, 0.95);
      border-right-color: rgba(255, 255, 255, 0.10);
    }
    .drawer-item {
      width: 100%;
      text-align: left;
      justify-content: flex-start;
      gap: 0.75rem;
      border-radius: 0.6rem;
      margin-bottom: 0.25rem;
    }
    .drawer-item.active {
      background: rgba(13, 110, 253, 0.12);
      color: #0d6efd;
    }
    .dark .drawer-item.active {
      background: rgba(13, 110, 253, 0.20);
      color: #4dabff;
    }
  `}</style>
);

const DRAWER_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: <Layout size={20} weight="bold" />, page: "dashboard" },
  { key: "sebaran", label: "Sebaran Anggota", icon: <Users size={20} weight="bold" />, page: "transactionsPage" },
  { key: "membersPage", label: "Data Anggota", icon: <Building size={20} weight="bold" />, page: "membersPage" },
  { key: "simpanan", label: "Simpanan", icon: <PiggyBank size={20} weight="bold" />, page: "simpananDashboard" },
  { key: "jualBeli", label: "Jual Beli", icon: <CreditCard size={20} weight="bold" />, page: "jualBeliDashboard" },
  { key: "pinjaman", label: "Pembiayaan", icon: <Wallet size={20} weight="bold" />, page: "pinjamanList" },
  { key: "tabungan", label: "Tabungan", icon: <ShieldCheck size={20} weight="bold" />, page: "tabunganList" },
  { key: "investasi", label: "Investasi", icon: <LineChart size={20} weight="bold" />, page: "investasiHalalList" },
  { key: "pengaturan", label: "Pengaturan", icon: <Gear size={20} weight="bold" />, page: "settingsPage" },
];

const NavDrawer = ({ isOpen, onClose, activeKey = "membersPage", onItemClick }) => {
  const handleKeydown = useCallback((e) => {
    if (e.key === "Escape") {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeydown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeydown);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleKeydown]);

  return (
    <>
      {drawerStyle}

      {/* Backdrop: hanya muncul saat drawer terbuka */}
      {isOpen && (
        <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      )}

      {/* Drawer Panel: slide-in dari kiri */}
      <div
        className="drawer-panel border-0 shadow-sm"
        role="navigation"
        aria-label="Menu navigasi utama"
        style={{
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s ease",
          pointerEvents: isOpen ? "auto" : "none",
          visibility: isOpen ? "visible" : "hidden",
        }}
      >
        <div className="p-3 border-bottom shadow-sm">
          <span className="fw-semibold">Menu</span>
          <Button
            variant="transparent"
            className="p-0 float-end"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X size={20} weight="bold" aria-hidden="true" />
          </Button>
        </div>

        <nav className="p-3" aria-label="Daftar menu">
          {DRAWER_ITEMS.map((item) => {
            const active = activeKey === item.key;
            return (
              <Button
                key={item.key}
                variant={active ? "primary" : "light"}
                className={`drawer-item ${active ? "active" : ""}`}
                onClick={() => {
                  onClose();
                  onItemClick?.(item.page);
                }}
                aria-current={active ? "page" : undefined}
              >
                <span className="d-flex align-items-center gap-2">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              </Button>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default NavDrawer;