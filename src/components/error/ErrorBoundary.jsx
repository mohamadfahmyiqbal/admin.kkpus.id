import { useRouteError } from "react-router-dom";
import React from "react";

const ErrorBoundary = () => {
  const error = useRouteError();
  const statusCode = error?.status ?? 500;
  const errorMessage =
    error?.message ||
    (statusCode === 404 ? "Halaman tidak ditemukan" : "Terjadi kesalahan saat memuat halaman");
  const canRetry = !statusCode || statusCode >= 500;

  return React.createElement("main", { className: "py-5 text-center bg-light", role: "main" },
    React.createElement("div", { className: "container" },
      React.createElement("div", { className: "row justify-content-center" },
        React.createElement("div", { className: "col-md-6 col-lg-4" },
          React.createElement("div", { className: "card shadow-sm border-danger" },
            React.createElement("div", { className: "card-header bg-danger text-white" },
              React.createElement("h4", { className: "mb-0" }, "⚠️ Terjadi Kesalahan")
            ),
            React.createElement("div", { className: "card-body text-center" },
              React.createElement("h5", { className: "card-title text-danger" }, String(statusCode)),
              React.createElement("p", { className: "card-text text-muted" }, errorMessage),
              canRetry && React.createElement("button", { type: "button", className: "btn btn-primary btn-sm", onClick: () => window.location.reload() }, "Muat Ulang Halaman"),
              React.createElement("br"), React.createElement("br"),
              React.createElement("button", { type: "button", className: "btn btn-outline-secondary btn-sm", onClick: () => window.history.back() }, "Kembali ke Halaman Sebelumnya"),
              React.createElement("br"), React.createElement("br"),
              React.createElement("button", { type: "button", className: "btn btn-outline-primary btn-sm", onClick: () => { window.location.href = "/"; } }, "Kembali ke Beranda")
            )
          )
        )
      )
    )
  );
};

export default ErrorBoundary;
