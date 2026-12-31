import { Clock } from "phosphor-react";
import "../Dashboard.css";

const typeLabels = {
  primary: "Utama",
  success: "Berhasil",
  warning: "Peringatan",
  danger: "Berbahaya",
  info: "Informasi",
  dark: "Lainnya",
};

const typeBadgeClasses = {
  primary: "bg-emerald-100 text-emerald-700",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  dark: "bg-neutral-100 text-neutral-700",
};

const DashboardNotificationsCard = ({
  notifications = [],
  onOpenNotifications = () => {},
}) => {
  return (
    <div
      className="shadow-sm rounded-lg bg-white h-100 flex flex-col"
      role="region"
      aria-label="Notifikasi Sistem"
    >
      <div
        className="bg-white py-3 px-4 border-b border-neutral-200 flex items-center justify-between rounded-t-lg"
      >
        <h5 className="mb-0 font-semibold small text-neutral-800">
          Notifikasi Sistem
        </h5>
        <span className="visually-hidden">
          {notifications.length} notifikasi
        </span>
      </div>
      <div className="p-0 flex-1 flex flex-col h-100">
        {notifications.length === 0 ? (
          <div className="flex-grow-1 flex flex-col items-center justify-center py-4">
            <div className="dashboard-notif-card-empty-icon" aria-hidden="true">
              <Clock size={24} weight="regular" />
            </div>
            <p className="dashboard-notif-card-empty-title mb-0 text-lg font-semibold text-neutral-600">
              Tidak ada notifikasi
            </p>
            <p className="dashboard-notif-card-empty-sub mb-0 mt-1 text-sm text-neutral-500">
              Semua notifikasi Anda telah dibaca
            </p>
          </div>
        ) : (
          <ul
            role="list"
            className="flex-grow-1 overflow-auto dashboard-notif-card-list"
            aria-label="Daftar notifikasi sistem"
            aria-live="polite"
          >
            {notifications.map((n) => (
              <li
                key={n.id}
                className="border-b border-neutral-100 px-3 py-3 bg-transparent"
              >
                <div
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold ${typeBadgeClasses[n.type] || typeBadgeClasses.primary}`}
                  title={n.type}
                  aria-label={typeLabels[n.type] || n.type}
                >
                  <Clock size={16} weight="bold" aria-hidden="true" />
                  <span className="visually-hidden">
                    {typeLabels[n.type] || n.type}
                  </span>
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div className="flex justify-between items-start mb-1">
                    <h6
                      className="mb-0 font-semibold text-sm dashboard-notif-card-title truncate"
                      title={n.title}
                    >
                      {n.title}
                    </h6>
                    <small className="text-neutral-500 text-xs ml-2 flex-shrink-0">
                      {n.time}
                    </small>
                  </div>
                  <p className="mb-0 text-neutral-600 truncate" title={n.body}>
                    {n.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="p-2 text-center border-t border-neutral-200">
          <button
            type="button"
            className="w-full py-2 text-xs font-semibold text-emerald-600 hover:underline min-h-[44px]"
            onClick={onOpenNotifications}
          >
            Buka Semua Notifikasi
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardNotificationsCard;
