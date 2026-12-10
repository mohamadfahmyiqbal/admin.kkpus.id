import { useState, useEffect } from "react";
import { Card, Spinner, Button, Tab, Nav } from "react-bootstrap";
import { Plus, FileXls } from "phosphor-react";
import Swal from "sweetalert2";
import UJualBeli from "../../../utils/api/UJualBeli";
import FormJualBeliUmum from "../../../pages/jualBeli/FormJualBeliUmum";

const JualBeliDashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [masterData, setMasterData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [overviewRes, reportRes] = await Promise.all([
        UJualBeli.getOverview(),
        UJualBeli.getReport()
      ]);
      
      if (overviewRes.data?.success) {
        setMasterData(overviewRes.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat data", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedItem(null);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "40vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div className="py-4 px-3 px-md-4">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-3">
        <div>
          <p className="text-muted small mb-0">
            Kelola transaksi jual beli dan approval.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {activeTab === "overview" && (
            <>
              <Button
                variant="outline-success"
                onClick={() => setActiveTab("transactions")}
                className="fw-medium d-inline-flex align-items-center gap-1 gap-sm-2 px-3 py-2 shadow-sm rounded-3 text-nowrap flex-grow-1 flex-sm-grow-0 justify-content-center bg-white"
                size="sm"
                disabled={loading || !loading}
                title="Lihat Transaksi"
              >
                <FileXls size={18} weight="bold" className="text-success" aria-hidden="true" />
                <span>Lihat Transaksi</span>
              </Button>
              <Button
                variant="success"
                onClick={() => setShowModal(true)}
                className="fw-medium d-inline-flex align-items-center gap-1 gap-sm-2 px-3 py-2 shadow-sm rounded-3 text-nowrap flex-grow-1 flex-sm-grow-0 justify-content-center"
                size="sm"
              >
                <Plus size={18} weight="bold" aria-hidden="true" />
                <span>Tambah Transaksi</span>
              </Button>
            </>
          )}
          {activeTab === "transactions" && (
            <>
              <Button
                variant="outline-success"
                onClick={() => setActiveTab("overview")}
                className="fw-medium d-inline-flex align-items-center gap-1 gap-sm-2 px-3 py-2 shadow-sm rounded-3 text-nowrap flex-grow-1 flex-sm-grow-0 justify-content-center bg-white"
                size="sm"
                disabled={loading || !loading}
                title="Kembali ke Ringkasan"
              >
                <FileXls size={18} weight="bold" className="text-success" aria-hidden="true" />
                <span>Kembali ke Ringkasan</span>
              </Button>
            </>
          )}
        </div>
      </div>

      <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
        <Nav
          variant="pills"
          className="global-tabs tabs-md flex-nowrap mb-4 bg-white p-1 rounded-4 shadow-sm"
          style={{ width: "fit-content" }}
        >
          <Nav.Item>
            <Nav.Link
              eventKey="overview"
              className="px-3 px-md-4 py-2 rounded-pill fw-medium transition-all text-nowrap"
            >
              Ringkasan
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link
              eventKey="transactions"
              className="px-3 px-md-4 py-2 rounded-pill fw-medium transition-all text-nowrap"
            >
              Transaksi & Persetujuan
            </Nav.Link>
          </Nav.Item>
        </Nav>
      </Tab.Container>

      <Tab.Content>
        <Tab.Pane eventKey="overview">
          <div className="row">
            <div className="col-md-6">
              <Card className="shadow-sm">
                <Card.Body>
                  <Card.Title className="fw-bold">Ringkasan Jual Beli</Card.Title>
                  <Card.Text className="text-muted">
                    Total transaksi: {masterData?.totalTransactions || 0} | 
                    Total omzet: Rp {masterData?.totalRevenue || 0}
                  </Card.Text>
                </Card.Body>
              </Card>
            </div>
            
            <div className="col-md-6">
              <Card className="shadow-sm">
                <Card.Body>
                  <Card.Title className="fw-bold">Filter & Actions</Card.Title>
                  <div className="d-flex gap-2">
                    <Button
                      variant="outline-primary"
                      onClick={() => setActiveTab("overview")}
                      className="btn-sm d-flex align-items-center gap-1"
                    >
                      <FileXls size={18} weight="bold" className="text-primary" aria-hidden="true" />
                      <span>Export</span>
                    </Button>
                    <Button
                      variant="success"
                      onClick={() => setShowModal(true)}
                    className="btn-sm d-flex align-items-center gap-1"
                    >
                      <Plus size={18} weight="bold" aria-hidden="true" />
                      <span>Tambah Transaksi</span>
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </div>
          </div>
          </Tab.Pane>

        <Tab.Pane eventKey="transactions">
          <div className="p-4">
            <Card className="shadow-sm">
              <Card.Body>
                <Card.Title className="fw-bold">Transaksi Jual Beli</Card.Title>
                <Card.Text className="text-muted">Data transaksi jual beli belum diimplementasikan.</Card.Text>
              </Card.Body>
            </Card>
          </div>
        </Tab.Pane>
      </Tab.Content>
    </div>
  );
};

export default JualBeliDashboard;