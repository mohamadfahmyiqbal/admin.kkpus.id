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
          <div
            className="flex-grow-1 d-flex flex-column align-items-center justify-content-center py-4"
            role="status"
            aria-label="Tidak ada notifikasi"
          >
            <div className="dashboard-notif-card-empty-icon" aria-hidden="true">
              <Clock size={36} weight="bold" color="currentColor" />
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
                className="border-0 border-bottom px-4 py-4 bg-transparent dashboard-notif-card-item"
                role="listitem"
              >
                <div
                  className={`dashboard-notif-card-badge bg-${badgeType(
                    n.type
                  )} text-white`}
                  aria-label={typeLabels[n.type] || n.type}
                >
                  <Clock size={18} weight="bold" color="#fff" aria-hidden="true" />
                  <span className="visually-hidden">
                    {typeLabels[n.type] || n.type}
                  </span>
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <h6
                      className="mb-0 fw-bold small dashboard-notif-card-title"
                      title={n.title}
                    >
                      {n.title}
                    </h6>
                    <small className="text-muted small ms-2 flex-shrink-0 dashboard-notif-card-time">
                      {n.time}
                    </small>
                  </div>
                  <p
                    className="mb-0 dashboard-notif-card-body"
                    title={n.body}
                  >
                    {n.body}
                  </p>
                </div>
              </ListGroup.Item>
            ))}
          </ListGroup>
        )}
        <div className="p-2 border-top">
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="w-100 fw-bold dashboard-notif-card-footer-btn"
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
