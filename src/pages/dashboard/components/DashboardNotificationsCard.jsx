import { Card, Button, ListGroup } from "react-bootstrap";
import { Clock } from "phosphor-react";
import "../Dashboard.css";

const validTypes = ["primary", "success", "warning", "danger", "info", "dark"];
const badgeType = (type) => (validTypes.includes(type) ? type : "primary");

const typeLabels = {
  primary: "Utama",
  success: "Berhasil",
  warning: "Peringatan",
  danger: "Berbahaya",
  info: "Informasi",
  dark: "Lainnya",
};

const DashboardNotificationsCard = ({
  notifications = [],
  onOpenNotifications = () => {},
}) => {
  return (
    <Card
      className="border-0 shadow-sm h-100 d-flex flex-column"
      role="region"
      aria-label="Notifikasi Sistem"
    >
      <Card.Header
        className="bg-white py-3 border-0 d-flex align-items-center justify-content-between"
      >
        <h5 className="mb-0 fw-bold small">Notifikasi Sistem</h5>
        <span className="visually-hidden">
          {notifications.length} notifikasi
        </span>
      </Card.Header>
      <Card.Body className="p-0 d-flex flex-column h-100">
        {notifications.length === 0 ? (
          <div className="flex-grow-1 d-flex flex-column align-items-center justify-content-center py-4">
            <div className="dashboard-notif-card-empty-icon" aria-hidden="true">
              <Clock size={24} weight="regular" />
            </div>
            <p className="dashboard-notif-card-empty-title mb-0">
              Tidak ada notifikasi
            </p>
            <p className="dashboard-notif-card-empty-sub mb-0 mt-1">
              Semua notifikasi Anda telah dibaca
            </p>
          </div>
        ) : (
          <ListGroup
            variant="flush"
            className="flex-grow-1 overflow-auto dashboard-notif-card-list"
            aria-label="Daftar notifikasi sistem"
            aria-live="polite"
          >
            {notifications.map((n) => (
              <ListGroup.Item
                key={n.id}
                className="border-0 border-bottom px-3 py-3 bg-transparent dashboard-notif-card-item"
              >
                <div
                  className={`dashboard-notif-card-badge bg-${badgeType(
                    n.type
                  )} bg-opacity-10 text-${badgeType(
                    n.type
                  )}`}
                  title={n.type}
                  aria-label={typeLabels[n.type] || n.type}
                >
                  <Clock size={16} weight="bold" aria-hidden="true" />
                  <span className="visually-hidden">
                    {typeLabels[n.type] || n.type}
                  </span>
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <h6
                      className="mb-0 fw-bold small dashboard-notif-card-title text-truncate"
                      title={n.title}
                    >
                      {n.title}
                    </h6>
                    <small className="text-muted small ms-2 flex-shrink-0 dashboard-notif-card-time">
                      {n.time}
                    </small>
                  </div>
                  <p
                    className="mb-0 dashboard-notif-card-body text-truncate"
                    title={n.body}
                  >
                    {n.body}
                  </p>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
        <div className="p-2 text-center border-top">
          <Button
            type="button"
            variant="link"
            size="sm"
            className="w-100 fw-bold text-decoration-none py-2 dashboard-notif-card-footer-btn"
            style={{ minHeight: "44px" }}
            onClick={onOpenNotifications}
          >
            Buka Semua Notifikasi
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default DashboardNotificationsCard;
