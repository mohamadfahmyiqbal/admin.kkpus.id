import { useNotification } from "../../context/NotificationContext";
import {
  FaCheckCircle,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaTimes,
} from "react-icons/fa";
import "./NotificationContainer.css";

/**
 * NotificationContainer — merender notifikasi global inline.
 * Dipasang di root layout (App.jsx atau LayoutGlobal).
 * Notifikasi muncul di pojok kanan atas dengan animasi slide-in.
 */
const NotificationContainer = () => {
  const { notifications, removeNotification } = useNotification();

  if (!notifications.length) return null;

  const getVariantClass = (variant) => {
    switch (variant) {
      case "success":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      case "error":
        return "bg-danger/10 text-danger border border-danger/20";
      case "warning":
        return "bg-warning/10 text-warning border border-warning/20";
      case "info":
      default:
        return "bg-info/10 text-info border border-info/20";
    }
  };

  const getIcon = (variant) => {
    switch (variant) {
      case "success":
        return <FaCheckCircle aria-hidden="true" />;
      case "error":
        return <FaExclamationCircle aria-hidden="true" />;
      case "warning":
        return <FaExclamationTriangle aria-hidden="true" />;
      case "info":
      default:
        return <FaInfoCircle aria-hidden="true" />;
    }
  };

  const baseClassName =
    "notification-alert notification-slide-in border rounded-lg p-3 min-w-[300px] max-w-[420px] shrink-0";

  return (
    <div
      className="flex flex-wrap gap-4 notification-container"
      role="region"
      aria-live="polite"
      aria-label="Notifikasi"
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={
            baseClassName + " " + getVariantClass(notification.variant)
          }
          style={{ minWidth: "300px", maxWidth: "420px", flexShrink: 0 }}
        >
          <div className="flex items-start gap-2">
            <div className="notification-icon shrink-0 mt-1">
              {getIcon(notification.variant)}
            </div>
            <div className="notification-message flex-grow-1">
              {notification.message}
            </div>
            {notification.dismissible && (
              <button
                type="button"
                className="notification-close-btn shrink-0 p-1.5 rounded text-danger hover:bg-danger/10 focus:outline-none focus:ring-2 focus:ring-danger"
                onClick={() => removeNotification(notification.id)}
                aria-label="Tutup notifikasi"
              >
                <FaTimes size={12} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;
