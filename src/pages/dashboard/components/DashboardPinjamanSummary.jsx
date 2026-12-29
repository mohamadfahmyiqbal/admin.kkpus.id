import { Row, Col, Card } from "react-bootstrap";
import { Wallet } from "phosphor-react";
const DashboardPinjamanSummary = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3"><Wallet size={20} weight="bold" aria-hidden="true" /><h2 className="h5 mb-0 fw-semibold">Ringkasan Pinjaman</h2></div>
      <Row className="g-3 align-items-center">
        <Col md={4}><div className="p-3 rounded border bg-light border-secondary-subtle"><div className="small text-muted">Total Pinjaman</div><div className="h6 mb-0 fw-bold tabular-nums">Rp 1.840.000.000</div></div></Col>
        <Col md={4}><div className="p-3 rounded border bg-light border-secondary-subtle"><div className="small text-muted">Pending Approval</div><div className="h6 mb-0 fw-bold tabular-nums text-warning">5 Berkas</div></div></Col>
        <Col md={4}><div className="p-3 rounded border bg-light border-secondary-subtle"><div className="d-flex justify-content-between small mb-1"><span className="text-primary fw-semibold">Lunas (68%)</span><span className="text-muted">Belum Lunas (32%)</span></div><div className="progress" style={{height:"0.75rem"}}><div className="progress-bar bg-primary" style={{width:"68%"}} role="progressbar" aria-valuenow={68} aria-valuemin={0} aria-valuemax={100}></div><div className="progress-bar bg-secondary" style={{width:"32%"}} role="progressbar" aria-valuenow={32} aria-valuemin={0} aria-valuemax={100}></div></div></div></Col>
      </Row>
    </Card.Body>
  </Card>
);
export default DashboardPinjamanSummary;
