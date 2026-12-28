import { Link } from "react-router-dom";
import { encodePageToken } from "../../utils/helpers";

/**
 * ForgotPage — placeholder for password reset ("Lupa Sandi").
 * A11y-friendly: single h1, described instructions.
 * Minimal stub — replace with a real reset request form when available.
 */
const ForgotPage = () => (
  <main
    className="min-vh-100 d-flex align-items-center justify-content-center"
    role="main"
    id="main-content"
  >
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <h1 className="h3 mb-3">Lupa Sandi</h1>
          <p className="mb-3">
            Kami belum menyediakan formulir pengatur ulang sandi. Hubungi
            administrator koperasi untuk meminta pemulihan akun.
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

export default ForgotPage;