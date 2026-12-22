import React from 'react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import PropTypes from "prop-types";

/**
 * Notification context — notifikasi global inline (bukan toast).
 * Digunakan untuk menampilkan pesan sukses/error/info di seluruh aplikasi.
 * Komponen NotificationContainer merender notifikasi aktif.
 */

const NotificationContext = createContext(null);

/**
 * Generate unique ID untuk notifikasi
 */
const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const addNotification = useCallback(
    (message, variant = "info", options = {}) => {
      const id = generateId();
      const notification = {
        id,
        message,
        variant, // 'success' | 'error' | 'warning' | 'info'
        dismissible: options.dismissible !== false,
        duration: options.duration ?? (variant === "error" ? 0 : 5000),
        onClose: options.onClose,
        ...options,
      };

      setNotifications((prev) => [...prev, notification]);

      // Auto-dismiss jika duration > 0
      if (notification.duration > 0) {
        setTimeout(() => {
          removeNotification(id);
        }, notification.duration);
      }

      return id;
    },
    [removeNotification]
  );

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = useMemo(
    () => ({
      notifications,
      addNotification,
      removeNotification,
      clearAll,
      // Convenience methods
      success: (msg, opts) => addNotification(msg, "success", opts),
      error: (msg, opts) => addNotification(msg, "error", opts),
      warning: (msg, opts) => addNotification(msg, "warning", opts),
      info: (msg, opts) => addNotification(msg, "info", opts),
    }),
    [notifications, addNotification, removeNotification, clearAll],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

NotificationProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
};

export default NotificationContext;