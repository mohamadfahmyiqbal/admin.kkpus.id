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
    <header className="topbar fixed-header h-16 navy-gradient" role="banner" style={{ overflow: "visible", background: "linear-gradient(135deg, rgb(var(--color-primary)) 0%, #1e3a5f 50%, #0053dc 100%)" }}>
      <div className="topbar-stars" aria-hidden="true" style={{ overflow: "hidden" }} />
      <div className="header-masjid-bg" aria-hidden="true" />
      <div className="stitch-header-watermark" aria-hidden="true" />
      <nav
        className="navbar top-navbar navbar-expand-md navbar-dark px-2 px-sm-3 px-md-4 h-100"
        role="navigation"
        aria-label="Admin Panel"
        style={{ position: "relative", zIndex: 10, overflow: "visible" }}
      >
        <div className="container-fluid">
          <div className="navbar-header d-flex align-items-center gap-2 gap-sm-3">
            {!isDesktop && (
              <SidebarToggleButton
                sidebarShown={isSidebarShown}
                onClick={handleToggleSidebar}
              />
            )}
            <button
              type="button"
              className="navbar-brand d-flex align-items-center btn btn-link p-0 border-0 text-decoration-none shadow-none header-brand-btn"
              onClick={() => handleNav("dashboard")}
              aria-label="Beranda"
              title="Kembali ke Dashboard"
            >
              <div className="header-logo-container d-flex align-items-center justify-content-center" style={{ maxWidth: "160px" }}>
                <span className="text-xl font-bold text-truncate" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))" }}>KKPU Admin Portal</span>
              </div>
              <div className="d-flex flex-column ms-2 text-start header-logo-wrap">
                <span className="text-sm" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))", opacity: 0.7 }}>Paguyuban Usaha Sukses</span>
              </div>
            </button>
          </div>

          <div className="d-flex justify-content-end align-items-center gap-2 gap-sm-3 ms-auto" style={{ zIndex: 10 }}>
            <ul className="d-flex align-items-center flex-row list-unstyled mb-0 gap-2 gap-sm-3">
              <li className="nav-item">
                <NotificationDropdown user={user} />
              </li>

              <li>
                <div className="header-divider" />
              </li>

              <li className="nav-item position-relative">
                <button
                  type="button"
                  className="btn btn-link p-0 border-0 d-flex align-items-center gap-2 text-decoration-none shadow-none"
                  style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))" }}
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
                  <div className="topbar-avatar rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))" }}>
                    <UserCircle size={22} weight="bold" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))", display: "block" }} aria-hidden="true" />
                  </div>
                  <div className="d-none d-md-flex flex-column text-start" style={{ maxWidth: "160px" }}>
                    <span className="small fw-bold text-truncate leading-none" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))" }}>
                      {user?.full_name || "Pengguna"}
                    </span>
                    <span className="small text-truncate mt-1" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))", opacity: 0.5 }}>
                      {user?.roles ? (Array.isArray(user.roles) ? user.roles.join(", ") : user.roles) : "Pengguna"}
                    </span>
                  </div>
                </button>

                {userMenuOpen && (
                  <div id="account-dropdown" className="topbar-user-menu shadow-lg rounded-3 border-0 bg-white mt-2"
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
                    <div className="px-3 py-2 border-bottom">
                      <div className="fw-bold text-dark small text-truncate">
                        {user?.full_name || "Pengguna"}
                      </div>
                      <div className="text-muted small text-truncate">
                        {user?.roles ? (Array.isArray(user.roles) ? user.roles.join(", ") : user.roles) : "Pengguna"}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      className="dropdown-item d-flex align-items-center gap-2 py-2 px-3 border-0"
                      onClick={toggleTheme}
 aria-label="Toggle dark/light theme"
                    >
                      {theme === "dark"
                        ? <Sun size={16} weight="bold" aria-hidden="true" />
                        : <Moon size={16} weight="bold" aria-hidden="true" />}
                      <span className="small fw-semibold">
                        {theme === "dark" ? "Mode Terang" : "Mode Gelap"}
                      </span>
                    </button>
                    <div className="dropdown-divider my-1" />
                    <div className="px-3 py-2 d-none d-md-block">
                      <div className="relative">
                        <input
  type="text"
  id="global-search"
  placeholder="Cari..."
  className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
  style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))" }}
  aria-label="Pencarian global"
/>

<label htmlFor="global-search" className="sr-only">Pencarian global</label>
                        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] bg-white/10 px-1.5 py-0.5 rounded" style={{ color: "rgb(var(--color-on-primary, var(--color-primary-foreground)))", opacity: 0.6 }}>Ctrl K</kbd>
                      </div>
                    </div>
                    <div className="dropdown-divider my-1" />
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      className="dropdown-item d-flex align-items-center gap-2 py-2 px-3 border-0 text-danger"
                      onClick={logout}
                    aria-label="Keluar"
                    >
                      <SignOut size={16} weight="bold" aria-hidden="true" />
                      <span className="small fw-semibold">Keluar</span>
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
