
import { Card, Button, ListGroup } from "react-bootstrap";
import { Clock } from "phosphor-react";
const validTypes = ["primary","success","warning","danger","info","dark"];
const badgeType = (type) => validTypes.includes(type) ? type : "primary";


const DashboardNotificationsCard = ({
  notifications = [],
  onOpenNotifications = () => {},
}) => {
  return (
    <Card className="border-0 shadow-sm h-100" role="region" aria-label="Notifikasi Sistem">
      <Card.Header className="bg-white py-2 border-0">
        <h5 className="mb-0 fw-bold small">Notifikasi Sistem</h5>
      </Card.Header>
      <Card.Body className="p-0 d-flex flex-column h-100">
        {notifications.length === 0 ? (
          <div className="flex-grow-1 d-flex align-items-center justify-content-center">
            <p className="text-muted small mb-0">Tidak ada notifikasi</p>
          </div>
        ) : (
          <ListGroup
            variant="flush"
            className="flex-grow-1 overflow-auto"
            style={{ maxHeight: "350px" }}
            aria-label="Daftar notifikasi sistem"
          >
            {notifications.map((n) => (
              <ListGroup.Item
                key={n.id}
                className="border-0 border-bottom px-3 py-2 bg-transparent"
              >
                <div
                  className={`p-1 rounded-circle bg-${badgeType(n.type)} bg-opacity-10 text-${badgeType(n.type)} flex-shrink-0`}
                  aria-hidden="true"
                  title={n.type}
                >
                  <Clock size={16} weight="bold" aria-hidden="true" />
                  <span className="visually-hidden">{n.type}</span>
                </div>
                <div className="flex-grow-1 overflow-hidden">
                  <div className="d-flex justify-content-between align-items-center mb-0">
                    <h6 className="mb-0 fw-bold small text-truncate" title={n.title}>
                      {n.title}
                    </h6>
                    <small className="text-muted small ms-2 flex-shrink-0">
                      {n.time}
                    </small>
                  </div>
                  <p className="mb-0 text-muted small lh-sm text-truncate" title={n.body}>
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
            className="w-100 fw-bold text-decoration-none py-2"
            onClick={onOpenNotifications}
            style={{ minHeight: "44px" }}
          >
            Buka Semua Notifikasi
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

export default DashboardNotificationsCard;
