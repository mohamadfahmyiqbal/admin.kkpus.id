import { Link } from "react-router-dom";
import { encodePageToken } from "../../../utils/helpers";

/**
 * TermsPage — minimal terms & conditions stub.
 * A11y-friendly: single h1, descriptive content, semantic link.
 * Replace with the full legal text when available.
 */
const TermsPage = () => (
  <main
    className="min-vh-100 d-flex align-items-center justify-content-center"
    role="main"
    id="main-content"
  >
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <h1 className="h3 mb-3">Syarat &amp; Ketentuan</h1>
          <p className="mb-3">
            Kami belum memublikasikan rincian lengkap syarat &amp; ketentuan
            ini. Silakan hubungi administrator koperasi untuk informasi lebih
            lanjut.
          </p>
          <p>
            <Link
              to={`/${encodePageToken({ page: "authLogin" })}`}
              className="pbs-forgot-link"
            >
              Kembali ke halaman masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  </main>
);

export default TermsPage;