import { Row, Col, Card } from "react-bootstrap";
import { Storefront } from "phosphor-react";
const items = [
  { label: "Total Pembiayaan", value: "Rp 3.150.000.000" },
  { label: "Laba Berjalan", value: "Rp 412.800.000", primary: true },
  { label: "Total DP Diterima", value: "Rp 630.000.000" },
  { label: "Menunggu Persetujuan", value: "7 Pengajuan", secondary: true },
];
const DashboardJualBeliSummary = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3"><Storefront size={20} weight="bold" aria-hidden="true" /><h2 className="h5 mb-0 fw-semibold">Ringkasan Jual Beli</h2></div>
      <Row className="g-3">{items.map(it=>(<Col md={3} key={it.label}><div className={`p-3 rounded border ${it.primary?"bg-primary bg-opacity-10 border-primary":it.secondary?"bg-warning bg-opacity-10 border-warning":"bg-light border-secondary-subtle"}`}><div className={`small ${it.primary?"text-primary":it.secondary?"text-warning":"text-muted"}`}>{it.label}</div><div className={`h6 mb-0 fw-bold tabular-nums ${it.primary?"text-primary":it.secondary?"text-warning":"text-body"}`}>{it.value}</div></div></Col>))}</Row>
    </Card.Body>
  </Card>
);
export default DashboardJualBeliSummary;
