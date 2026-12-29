import { Row, Col, Card, ProgressBar } from "react-bootstrap";
import { ChartPie } from "phosphor-react";

const rows = [
  { title: "Berdasarkan Jenis Anggota", items: [
    { label: "Reguler", value: 986, pct: 76.8, color: "primary" },
    { label: "Luar Biasa", value: 298, pct: 23.2, color: "success" },
  ]},
  { title: "Status Keaktifan", items: [
    { label: "Aktif", value: 1192, pct: 92.8, color: "primary" },
    { label: "Menunggu", value: 54, pct: 4.2, color: "warning" },
    { label: "Non-Aktif", value: 38, pct: 3.0, color: "danger" },
  ]},
];

const item = (it) => (
  <div key={it.label} className="mb-3">
    <div className="d-flex justify-between mb-1 small">
      <span className="text-body">{it.label}</span>
      <span className={`text-${it.color} fw-semibold`}>{it.value} ({it.pct.toFixed(1)}%)</span>
    </div>
    <ProgressBar
      className="rounded-pill h-3"
      variant={it.color}
      now={it.pct}
      style={{ height: "1rem", backgroundColor: "rgba(0,0,0,0.07)", width: "100%" }}
      aria-valuenow={it.pct}
      aria-valuemin={0}
      aria-valuemax={100}
    />
  </div>
);

const DashboardMemberDistribution = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3">
        <ChartPie size={20} weight="bold" aria-hidden="true" />
        <h2 className="h5 mb-0 fw-semibold">Sebaran Anggota</h2>
      </div>
      {loading ? (
        <Row>
          {[0, 1].map((i) => (
            <Col md={6} key={i}>
              <div className="h-25 bg-light rounded mb-3"></div>
            </Col>
          ))}
        </Row>
      ) : (
        <Row className="g-4">
          {rows.map((g) => (
            <Col md={6} key={g.title}>
              <h6 className="h6 fw-semibold text-body mb-3">{g.title}</h6>
              {g.items.map(item)}
            </Col>
          ))}
        </Row>
      )}
    </Card.Body>
  </Card>
);

export default DashboardMemberDistribution;
