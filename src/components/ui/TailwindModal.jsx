import { useEffect, useCallback } from "react";

/**
 * Tailwind-based modal replacement for react-bootstrap Modal.
 * Renders an inert backdrop + centered dialog. Children should include
 * header/body/footer structure as needed.
 *
 * @param {boolean} show   - modal visibility
 * @param {Function} onHide - close handler
 * @param {string} className - extra classes for the modal panel
 * @param {string} size   - sm|md|lg|xl|full
 * @param {boolean} centered - vertical center
 * @param {React.Node} children - modal content
 */
export default function TailwindModal({ show, onHide, className, size = "md", centered = true, children }) {
  const sizeMap = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "max-w-[95vw]",
  };

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) onHide();
    },
    [onHide],
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onHide();
    },
    [onHide],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!show) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-hidden="false"
        onClick={handleBackdropClick}
      />
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none ${centered ? "min-h-screen" : ""}`}
      >
        <div
          className={`pointer-events-auto w-full ${sizeMap[size] || sizeMap.md} ${className || ""} bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-2xl flex flex-col`}
          role="document"
        >
          {children}
        </div>
      </div>
    </>
  );
}

TailwindModal.displayName = "TailwindModal";
