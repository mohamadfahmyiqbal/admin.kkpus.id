import React from "react";

import { Row, Col, Card } from "react-bootstrap";
import { Users, ShieldCheck, User, Buildings } from "phosphor-react";

/* Glass-card styling for stat cards. Respins both the project's
   `data-theme="dark"` mechanism and the `.dark` class on <html>. */
const cardStyle = (
  <style>{`
    .stats-card {
      background: rgba(255, 255, 255, 0.88);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow: 0 8px 24px rgba(0, 31, 63, 0.06);
      border-radius: 1rem;
    }
    .dark .stats-card,
    [data-theme="dark"] .stats-card {
      background: rgba(15, 23, 42, 0.92);
      border-color: rgba(255, 255, 255, 0.14);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.40);
    }
  `}</style>
);

const TONE_CLASSES = {
  primary: "bg-primary bg-opacity-20 text-primary",
  success: "bg-success bg-opacity-20 text-success",
  info: "bg-info bg-opacity-20 text-info",
  warning: "bg-warning bg-opacity-20 text-warning",
};

const STATS = [
  {
    key: "total",
    title: "Total Anggota",
    caption: "+4,2% bulan ini",
    icon: <Users size={24} weight="regular" aria-hidden="true" />,
    tone: "primary",
  },
  {
    key: "aktif",
    title: "Anggota Aktif",
    caption: "92,8% dari total",
    icon: <ShieldCheck size={24} weight="regular" aria-hidden="true" />,
    tone: "success",
  },
  {
    key: "reguler",
    title: "Anggota Reguler",
    caption: "Simpanan Pokok & Wajib",
    icon: <User size={24} weight="regular" aria-hidden="true" />,
    tone: "info",
  },
  {
    key: "luarBiasa",
    title: "Anggota Luar Biasa",
    caption: "Mitra & Investor Syariah",
    icon: <Buildings size={24} weight="regular" aria-hidden="true" />,
    tone: "warning",
  },
];

const MembersStats = ({ members = [], loading = false }) => {
  const total = members.length;
  const regulerCount = members.filter((m) =>
    String(m.member_type || "").toLowerCase().includes("reguler")
  ).length;
  const luarBiasaCount = members.filter((m) =>
    String(m.member_type || "").toLowerCase().includes("luar biasa")
  ).length;
  const aktifCount = members.filter(
    (m) => String(m.status?.status_name || "").toUpperCase() === "AKTIF"
  ).length;

  const values = {
    total,
    aktif: aktifCount,
    reguler: regulerCount,
    luarBiasa: luarBiasaCount,
  };

  return (
    <>
      {cardStyle}
      <Row className="g-3 mb-4" aria-label="Statistik anggota koperasi">
        {STATS.map((stat) => {
          const value = loading ? "..." : values[stat.key].toLocaleString("id-ID");
          const isPositiveTrend = String(stat.caption).startsWith("+");
          return (
            <Col key={stat.key} xs={12} sm={6} lg={3}>
              <Card
                className="stats-card h-100 border-0"
                aria-label={`${stat.title}: ${value}`}
              >
                <Card.Body className="p-3 d-flex align-items-center gap-3">
                  <div
                    className={`d-flex align-items-center justify-content-center rounded flex-shrink-0 ${TONE_CLASSES[stat.tone]}`}
                    style={{ width: 44, height: 44, flexShrink: 0 }}
                    aria-hidden="true"
                  >
                    {stat.icon}
                  </div>
                  <div className="stat-content overflow-hidden d-flex flex-column">
                    {loading ? (
                      <>
                        <div className="stat-skeleton-line w-50" />
                        <span className="stat-skeleton-value skeleton skeleton-pill">
                          {value}
                        </span>
                        <div className="stat-skeleton-line w-100 mt-2" />
                      </>
                    ) : (
                      <>
                        <p
                          className="stat-title small text-body-secondary text-truncate mb-1"
                        >
                          {stat.title}
                        </p>
                        <h4
                          className="stat-value fw-bold mb-1"
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {value}
                        </h4>
                        <p
                          className={`stat-caption small text-truncate mb-0 ${
                            isPositiveTrend ? "text-success" : "text-body-secondary"
                          }`}
                        >
                          {stat.caption}
                        </p>
                      </>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </>
  );
};

export default React.memo(MembersStats);