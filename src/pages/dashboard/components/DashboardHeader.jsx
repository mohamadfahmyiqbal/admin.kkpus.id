import { memo } from "react";
import { Button } from "react-bootstrap";
import { ListDashes } from "phosphor-react";

const DashboardHeader = memo(function DashboardHeader({ onOpenLogs, onRefresh, onExport }) {
  return (
  <div className="mb-4 d-flex justify-content-between align-items-center">
    <div>
      <h2 className="fw-bold mb-1">Dashboard Utama</h2>
      <p className="text-muted mb-0">
        Selamat datang kembali, berikut status operasional hari ini.
      </p>
      <span className="badge bg-success bg-opacity-10 text-white ms-2 fw-semibold d-inline-flex align-items-center">
        Syariah Compliant
      </span>
    </div>
    <Button type="button"
      variant="primary"
      className="rounded-pill px-4 shadow-sm d-flex align-items-center gap-2"
      onClick={onOpenLogs}
      style={{ backgroundColor: "var(--dashboard-navy, #0f172a)", borderColor: "var(--dashboard-navy, #0f172a)" }}
    >
      <ListDashes size={20} weight="bold" aria-hidden="true" /> Log Aktivitas
    </Button>
    <Button type="button" variant="secondary" className="btn btn-sm mt-2" onClick={onRefresh}>
      Refresh Data
    </Button>
    <Button type="button" variant="outline-secondary" className="btn btn-sm mt-2" onClick={onExport}>
      Export
    </Button>
  </div>
  );
});
export default DashboardHeader;