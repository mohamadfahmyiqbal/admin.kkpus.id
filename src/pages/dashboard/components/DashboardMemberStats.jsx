import { Row, Col, Card, Placeholder } from "react-bootstrap";
import { Users } from "phosphor-react";

const items = [
  { label: "Total Anggota", value: "1.284", tone: "muted" },
  { label: "Anggota Aktif", value: "1.192", tone: "primary" },
  { label: "Anggota Reguler", value: "986", tone: "muted" },
  { label: "Anggota Luar Biasa", value: "298", tone: "muted" },
];

const DashboardMemberStats = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3">
        <Users size={20} weight="bold" aria-hidden="true" />
        <h2 className="h5 mb-0 fw-semibold">Statistik Anggota</h2>
      </div>
      <Row className="g-3">
        {loading
          ? [0, 1, 2, 3].map((i) => (
              <Col md={3} key={i}>
                <Placeholder as="div" animation="glow" className="rounded p-3" style={{ height: 70 }} />
              </Col>
            ))
          : items.map((it) => (
              <Col md={3} key={it.label}>
                <div className={`p-3 rounded border ${it.tone === "primary" ? "bg-primary bg-opacity-10 border-primary" : "bg-light border-secondary-subtle"}`}>
                  <div className="small text-muted">{it.label}</div>
                  <div className="h5 mb-0 fw-bold tabular-nums">{it.value}</div>
                </div>
              </Col>
            ))}
      </Row>
    </Card.Body>
  </Card>
);

export default DashboardMemberStats;
