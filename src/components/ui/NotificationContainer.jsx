import React from 'react';
import { useNotification } from "../../context/NotificationContext";
import { Alert, Stack } from "react-bootstrap";
import { FaCheckCircle, FaExclamationCircle, FaExclamationTriangle, FaInfoCircle, FaTimes } from "react-icons/fa";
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
        return "alert-success";
      case "error":
        return "alert-danger";
      case "warning":
        return "alert-warning";
      case "info":
      default:
        return "alert-info";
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

  return (
    <Stack
      className="notification-container"
      direction="horizontal"
      gap={3}
      role="region"
      aria-live="polite"
      aria-label="Notifikasi"
    >
      {notifications.map((notification) => (
        <Alert
          key={notification.id}
          variant={getVariantClass(notification.variant)}
          className="notification-alert notification-slide-in"
          dismissible={notification.dismissible}
          onClose={() => removeNotification(notification.id)}
          style={{ minWidth: "300px", maxWidth: "420px", flexShrink: 0 }}
        >
          <div className="d-flex align-items-start gap-2">
            <div className="notification-icon flex-shrink-0 mt-1">
              {getIcon(notification.variant)}
            </div>
            <div className="notification-message flex-grow-1">
              {notification.message}
            </div>
            {notification.dismissible && (
              <button
                type="button"
                className="btn-close notification-close-btn flex-shrink-0"
                onClick={() => removeNotification(notification.id)}
                aria-label="Tutup notifikasi"
              >
                <FaTimes size={12} aria-hidden="true" />
              </button>
            )}
          </div>
        </Alert>
      ))}
    </Stack>
  );
};

export default NotificationContainer;