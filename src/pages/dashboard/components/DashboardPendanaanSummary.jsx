import { Row, Col, Card } from "react-bootstrap";
import { Handshake } from "phosphor-react";
const items = [
  { label: "Total Pendanaan Aktif", value: "Rp 1.420.000.000" },
  { label: "Bagi Hasil / Margin", value: "Rp 184.600.000", primary: true },
  { label: "Menunggu Persetujuan", value: "3 Pengajuan", secondary: true },
];
const DashboardPendanaanSummary = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3"><Handshake size={20} weight="bold" aria-hidden="true" /><h2 className="h5 mb-0 fw-semibold">Ringkasan Pendanaan Syariah</h2></div>
      <Row className="g-3">{items.map(it=>(<Col md={4} key={it.label}><div className={`p-3 rounded border ${it.primary?"bg-primary bg-opacity-10 border-primary":it.secondary?"bg-warning bg-opacity-10 border-warning":"bg-light border-secondary-subtle"}`}><div className={`small ${it.primary?"text-primary":it.secondary?"text-warning":"text-muted"}`}>{it.label}</div><div className={`h6 mb-0 fw-bold tabular-nums ${it.primary?"text-primary":it.secondary?"text-warning":"text-body"}`}>{it.value}</div></div></Col>))}</Row>
    </Card.Body>
  </Card>
);
export default DashboardPendanaanSummary;
