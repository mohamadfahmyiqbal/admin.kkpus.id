import { useRouteError } from "react-router-dom";

const ErrorBoundary = () => {
  const error = useRouteError();
  const statusCode = error?.status ?? 500;
  const errorMessage =
    error?.message ||
    (statusCode === 404 ? "Halaman tidak ditemukan" : "Terjadi kesalahan saat memuat halaman");
  const canRetry = !statusCode || statusCode >= 500;

  return (
    <main className="py-5 text-center bg-light" role="main">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card shadow-sm border-danger">
              <div className="card-header bg-danger text-white">
                <h4 className="mb-0">
                  <span className="me-2">⚠️</span>Terjadi Kesalahan
                </h4>
              </div>
              <div className="card-body text-center">
                <h5 className="card-title text-danger">{statusCode}</h5>
                <p className="card-text text-muted">{errorMessage}</p>

                {canRetry && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => window.location.reload()}
                  >
                    <span className="me-2">🔄</span>Muat Ulang Halaman
                  </button>
                )}

                <br />
                <br />

                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => window.history.back()}
                >
                  <span className="me-2">←</span>Kembali ke Halaman Sebelumnya
                </button>

                <br />
                <br />

                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => {
                    window.location.href = "/";
                  }}
                >
                  <span className="me-2">🏠</span>Kembali ke Beranda
                </button>
              </div>
              <div className="card-footer text-muted small">
                Jika masalah berlanjut, silakan hubungi administrator koperasi.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ErrorBoundary;
