import { Row, Col, Card } from "react-bootstrap";
import { ArrowsLeftRight } from "phosphor-react";

const DashboardSavingsDistribution = ({ loading = false }) => (
  <Card className="border-0 shadow-sm mb-4" aria-busy={loading}>
    <Card.Body>
      <div className="d-flex align-items-center gap-2 mb-3">
        <ArrowsLeftRight size={20} weight="bold" aria-hidden="true" />
        <h2 className="h5 mb-0 fw-semibold">Distribusi Transaksi Simpanan</h2>
      </div>
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <span className="badge bg-primary-subtle text-primary">Berhasil: 1.420</span>
        <span className="badge bg-warning-subtle text-warning">Menunggu: 18</span>
        <span className="badge bg-danger-subtle text-danger">Ditolak: 4</span>
      </div>
      <Row className="g-4">
        <Col md={6}>
          <h6 className="h6 fw-semibold mb-2">Berdasarkan Jenis Simpanan</h6>
          {[{l:"Wajib",p:50},{l:"Sukarela",p:36.7},{l:"Pokok",p:13.3}].map(x=>(
            <div key={x.l} className="mb-2">
              <div className="d-flex justify-content-between small"><span>{x.l}</span><span className="fw-semibold">{x.p}%</span></div>
              <div className="progress" style={{height:"0.5rem"}}><div className="progress-bar bg-primary" style={{width:`${x.p}%`}} role="progressbar" aria-valuenow={x.p} aria-valuemin={0} aria-valuemax={100}></div></div>
            </div>
          ))}
        </Col>
        <Col md={6}>
          <h6 className="h6 fw-semibold mb-2">Berdasarkan Tipe Transaksi</h6>
          {[{l:"Setoran",p:78,c:"text-primary"},{l:"Pencairan",p:22,c:"text-warning"}].map(x=>(
            <div key={x.l} className="mb-2">
              <div className="d-flex justify-content-between small"><span>{x.l}</span><span className={`fw-semibold ${x.c}`}>{x.p}%</span></div>
              <div className="progress" style={{height:"0.5rem"}}><div className="progress-bar bg-primary" style={{width:`${x.p}%`}} role="progressbar" aria-valuenow={x.p} aria-valuemin={0} aria-valuemax={100}></div></div>
            </div>
          ))}
        </Col>
      </Row>
    </Card.Body>
  </Card>
);

export default DashboardSavingsDistribution;
