import { memo, useCallback, useState, useRef, useEffect } from "react";
import SidebarToggleButton from "./SidebarToggleButton";
import NotificationDropdown from "./NotificationDropdown";
import { encodePageToken } from "../../utils/helpers";
import { Sun, Moon, UserCircle, SignOut } from "phosphor-react";
import { useTheme } from "../../context/ThemeContext";
import { useNavigate } from "react-router-dom";

export const Topbar = memo(function Topbar({ user, logout, handleToggleSidebar, isSidebarShown, isDesktop }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const handleNav = useCallback(
    (page) => {
      navigate(`/${encodePageToken({ page })}`);
    },
    [navigate],
  );

  useEffect(() => {
    if (!userMenuOpen) return;

    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  return (
    <header className="topbar fixed-header h-16 topbar-navy-gradient" role="banner" style={{ overflow: "visible" }}>
      <div className="topbar-stars" aria-hidden="true" style={{ overflow: "hidden" }} />
      <div className="header-masjid-bg" aria-hidden="true" />
      <nav
        className="px-2 sm:px-3 md:px-4 h-full"
        role="navigation"
        aria-label="Admin Panel"
        style={{ position: "relative", zIndex: 10, overflow: "visible" }}
      >
        <div className="max-w-full w-full">
          <div className="flex items-center gap-2 sm:gap-3">
            {!isDesktop && (
              <SidebarToggleButton
                sidebarShown={isSidebarShown}
                onClick={handleToggleSidebar}
              />
            )}
            <button
              type="button"
              className="flex items-center p-0 border-none bg-transparent shadow-none header-brand-btn"
              onClick={() => handleNav("dashboard")}
              aria-label="Beranda"
              title="Kembali ke Dashboard"
            >
              <div className="header-logo-container flex items-center justify-center" style={{ maxWidth: "160px" }}>
                <span className="text-xl font-bold text-white truncate">KKPU Admin Portal</span>
              </div>
              <div className="flex flex-col ms-2 text-start header-logo-wrap">
                <span className="text-sm text-neutral-400">Paguyuban Usaha Sukses</span>
              </div>
            </button>
          </div>

          {/* Horizontal Navbar for Desktop (lg: >= 1024px) */}
          {isDesktop && (
            <nav aria-label="Navigasi Utama" className="hidden lg:block relative z-30 bg-surface-container-lowest/90 backdrop-blur-md shadow-sm">
              <div className="w-full max-w-7xl mx-auto px-margin-desktop py-space-sm">
                <ul className="flex items-center gap-space-xs overflow-x-auto">
                  <li>
                    <button
                      type="button"
                      className="nav-active-gradient text-on-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("dashboard")}
                      aria-current="page"
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">dashboard</span>
                      Dashboard
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("membersPage")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">groups</span>
                      Anggota
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("simpananDashboard")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">savings</span>
                      Simpanan
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("jualBeliDashboard")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">storefront</span>
                      Jual Beli
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("pinjamanList")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">handshake</span>
                      Pinjaman Lunak
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("tabunganList")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                      Tabungan
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("investasiHalalList")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">trending_up</span>
                      Investasi Halal
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="nav-item-hover text-on-surface-variant hover:text-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg flex items-center gap-space-xs transition-all"
                      onClick={() => handleNav("settingsPage")}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-[18px]">settings</span>
                      Konfigurasi
                    </button>
                  </li>
                </ul>
              </div>
            </nav>
          )}

          <div className="flex justify-end items-center gap-2 sm:gap-3 ms-auto" style={{ zIndex: 10 }}>
            <ul className="flex items-center list-none mb-0 gap-2 sm:gap-3">
              <li>
                <NotificationDropdown user={user} />
              </li>

              <li>
                <div className="header-divider" />
              </li>

              <li className="nav-item position-relative">
                <button
                  type="button"
                  className="p-0 border-none flex items-center gap-2 text-white shadow-none"
                  onClick={() => {
                    setUserMenuOpen((prev) => !prev);
                    if (!userMenuOpen) {
                      setTimeout(() => {
                        userMenuRef.current?.querySelector('[role="menuitem"]')?.focus();
                      }, 0);
                    }
                  }}
              aria-expanded={userMenuOpen}
              aria-controls="account-dropdown"
              aria-haspopup="true"
              aria-label="Menu pengguna"
                  title="Menu pengguna"
                >
                  <div className="topbar-avatar rounded-full flex items-center justify-center text-white shrink-0">
                    <UserCircle size={22} weight="bold" color="#ffffff" style={{ color: "#ffffff", display: "block" }} aria-hidden="true" />
                  </div>
                  <div className="hidden md:flex flex-col text-start" style={{ maxWidth: "160px" }}>
                    <span className="text-xs font-bold text-white truncate leading-none">
                      {user?.full_name || "Pengguna"}
                    </span>
                    <span className="text-neutral-400 text-xs truncate mt-1">
                      {user?.roles ? (Array.isArray(user.roles) ? user.roles.join(", ") : user.roles) : "Pengguna"}
                    </span>
                  </div>
                </button>

                {userMenuOpen && (
                  <div id="account-dropdown" className="topbar-user-menu shadow-lg rounded-xl border-none bg-white mt-2"
                    role="menu"
                  tabIndex={0}
                    style={{
                      position: "absolute",
                      top: "100%",
                      right: 0,
                      minWidth: "220px",
                      zIndex: 1050,
                    }}
                    onKeyDown={(e) => {
                      const items = Array.from(e.currentTarget.querySelectorAll('[role="menuitem"]'));
                      if (items.length === 0) return;
                      const currentIndex = items.indexOf(document.activeElement);
                      let nextIndex = null;
                      if (e.key === "ArrowDown") {
                        nextIndex = (currentIndex + 1) % items.length;
                      } else if (e.key === "ArrowUp") {
                        nextIndex = (currentIndex - 1 + items.length) % items.length;
                      } else if (e.key === "Home") {
                        nextIndex = 0;
                      } else if (e.key === "End") {
                        nextIndex = items.length - 1;
                      }
                      if (nextIndex !== null) {
                        e.preventDefault();
                        items[nextIndex]?.focus();
                      }
                    }}
                  >
                    <div className="px-3 py-2 border-b border-neutral-200">
                      <div className="font-bold text-neutral-900 text-xs truncate">
                        {user?.full_name || "Pengguna"}
                      </div>
                      <div className="text-neutral-500 text-xs truncate">
                        {user?.roles ? (Array.isArray(user.roles) ? user.roles.join(", ") : user.roles) : "Pengguna"}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      className="flex items-center gap-2 py-2 px-3 border-none hover:bg-neutral-100 transition-colors"
                      onClick={toggleTheme}
 aria-label="Toggle dark/light theme"
                    >
                      {theme === "dark"
                        ? <Sun size={16} weight="bold" aria-hidden="true" />
                        : <Moon size={16} weight="bold" aria-hidden="true" />}
                      <span className="text-xs font-semibold">
                        {theme === "dark" ? "Mode Terang" : "Mode Gelap"}
                      </span>
                    </button>
                    <hr className="border-b border-neutral-200 my-1" />
                    <div className="px-3 py-2 hidden md:block">
                      <div className="relative">
                        <input
  type="text"
  id="global-search"
  placeholder="Cari..."
  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
  aria-label="Pencarian global"
/>

<label htmlFor="global-search" className="sr-only">Pencarian global</label>
                        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-white/60 bg-white/10 px-1.5 py-0.5 rounded">Ctrl K</kbd>
                      </div>
                    </div>
                    <hr className="border-b border-neutral-200 my-1" />
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      className="flex items-center gap-2 py-2 px-3 border-none text-red-600 hover:bg-neutral-100 transition-colors"
                      onClick={logout}
                    aria-label="Keluar"
                    >
                      <SignOut size={16} weight="bold" aria-hidden="true" />
                      <span className="text-xs font-semibold">Keluar</span>
                    </button>
                  </div>
                )}
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
});

export default Topbar;
