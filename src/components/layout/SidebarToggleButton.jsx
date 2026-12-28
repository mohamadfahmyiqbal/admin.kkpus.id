import { memo } from "react";
import { List, X } from "phosphor-react";

export const SidebarToggleButton = memo(function SidebarToggleButton({ sidebarShown, onClick }) {
  return (
    <button
      className={`sidebar-toggle-btn mobile-sidebar-toggle btn btn-link p-0 text-white ${
        sidebarShown ? "is-open" : ""
      }`}
      type="button"
      onClick={onClick}
      aria-label="Toggle sidebar"
      aria-controls="sidebar-drawer"
      aria-expanded={sidebarShown}
      style={{
        width: "44px",
        height: "44px",
        minWidth: "44px",
        minHeight: "44px",
        padding: "0 !important",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(255, 255, 255, 0.12)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        border: "1px solid rgba(255, 255, 255, 0.25)",
        borderRadius: "var(--radius-md, 8px)",
        transition: "background-color 0.15s ease",
      }}
    >
      {sidebarShown ? <X size={22} weight="bold" aria-hidden="true" /> : <List size={22} weight="bold" aria-hidden="true" />}
    </button>
  );
});

export default SidebarToggleButton;
