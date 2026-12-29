import { Row, Col, Card } from "react-bootstrap";
import { TrendUp } from "phosphor-react";
const items = [
  { label: "Total Investasi", value: "Rp 2.650.000.000", primary: true },
  { label: "Pembiayaan Aktif", value: "18 Proyek" },
  { label: "Sukuk", value: "Rp 950.000.000" },
];
const DashboardInvestasiSummary = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3"><TrendUp size={20} weight="bold" aria-hidden="true" /><h2 className="h5 mb-0 fw-semibold">Ringkasan Investasi Halal</h2></div>
      <Row className="g-3">{items.map(it=>(<Col md={4} key={it.label}><div className={`p-3 rounded border ${it.primary?"bg-primary bg-opacity-10 border-primary":"bg-light border-secondary-subtle"}`}><div className={`small ${it.primary?"text-primary":"text-muted"}`}>{it.label}</div><div className={`h6 mb-0 fw-bold tabular-nums ${it.primary?"text-primary":"text-body"}`}>{it.value}</div></div></Col>))}</Row>
    </Card.Body>
  </Card>
);
export default DashboardInvestasiSummary;
