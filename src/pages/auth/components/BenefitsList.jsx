import "../LoginScreen.css";
import { Bank, ShieldCheck, ChartLine } from "phosphor-react";

/**
 * BenefitsList — three benefit cards shown on the left column
 * Matches Stitch reference design (admin.kkpus.id)
 */
const BenefitsList = () => {
  const BENEFITS = [
    {
      icon: (
        <Bank size={24} weight="regular" aria-hidden="true" />
      ),
      title: "Manajemen Koperasi Syariah Terpadu",
      desc: "Kelola simpanan, pembiayaan, dan anggota dalam satu sistem.",
    },
    {
      icon: (
        <ShieldCheck size={24} weight="regular" aria-hidden="true" />
      ),
      title: "Kepatuhan & Keamanan DSN-MUI",
      desc: "Protokol audit syariah dan enkripsi data berstandar tinggi.",
    },
    {
      icon: (
        <ChartLine size={24} weight="regular" aria-hidden="true" />
      ),
      title: "Laporan Keuangan Real-Time",
      desc: "Pantau arus kas, margin, dan portofolio usaha secara langsung.",
    },
  ];

  return (
    <div className="pbs-benefits-list">
      <div className="pbs-benefits-header">
        <span className="pbs-login-badge">
          Portal Administrasi Terpadu
        </span>
        <h1 className="pbs-login-title">
          Kelola Koperasi Syariah dengan Transparan &amp; Amanah
        </h1>
        <p className="pbs-login-desc">
          Platform manajemen terintegrasi untuk operasional simpanan, pembiayaan UMKM, dan pelaporan keuangan syariah secara real-time.
        </p>
      </div>
      <div className="pbs-benefits-grid">
        {BENEFITS.map((item) => (
          <div
            key={item.title}
            className="pbs-benefit-card"
            aria-label={`Kelebihan: ${item.title}`}
          >
            <div className="pbs-benefit-icon-container">
              {item.icon}
            </div>
            <div>
              <h2 className="pbs-benefit-title">{item.title}</h2>
              <p className="pbs-benefit-desc">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BenefitsList;