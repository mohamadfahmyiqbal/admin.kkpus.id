import { Link } from "react-router-dom";
import { encodePageToken } from "../../../utils/helpers";
import "../LoginScreen.css";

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
          <div className="pbs-login-brand-logo-icon d-flex align-items-center justify-content-center">
            <span className="material-symbols-outlined" aria-hidden="true">
              account_balance
            </span>
          </div>
          <div>
            <span className="pbs-login-brand-title">
              Paguyukan Usaha Sukses
            </span>
            <span className="pbs-login-brand-subtitle">
              KKPU Admin Dashboard
            </span>
          </div>
        </Link>
        <div className="pbs-login-security-badge d-flex align-items-center gap-2">
          <span className="material-symbols-outlined" aria-hidden="true">
            verified_user
          </span>
          <span>Sistem Terenkripsi Syariah</span>
        </div>
      </div>
    </header>
  );
};

export default LoginHeader;
