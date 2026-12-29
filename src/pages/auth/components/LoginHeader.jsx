import { Link } from "react-router-dom";
import { encodePageToken } from "../../../utils/helpers";
import "../LoginScreen.css";
import { ShieldCheck } from "phosphor-react";

/**
 * LoginHeader — sticky header with brand and logo
 * Matches Stitch reference design (admin.kkpus.id)
 */
const LoginHeader = () => {
  return (
    <header className="pbs-login-header pbs-glass-header" role="banner">
      <div className="container-fluid pbs-login-header-inner">
        <Link
          to={`/${encodePageToken({ page: "landing" })}`}
          aria-label="Beranda Paguyuban Usaha Sukses"
          className="pbs-login-brand d-flex align-items-center gap-3"
        >
          <img
            src="/assets/icons/PUSlogo.png"
            alt="Logo Paguyuban Usaha Sukses"
            className="pbs-login-brand-logo-icon"
            width={40}
            height={40}
          />
          <div>
            <span className="pbs-login-brand-title">
              Paguyuban Usaha Sukses
            </span>
          </div>
        </Link>
        <div className="pbs-login-security-badge d-flex align-items-center gap-2" aria-label="Sistem Terenkripsi Syariah">
          <ShieldCheck size={20} weight="regular" aria-hidden="true" />
          <span className="pbs-login-security-badge-text">Sistem Terenkripsi Syariah</span>
        </div>
      </div>
    </header>
  );
};

export default LoginHeader;
