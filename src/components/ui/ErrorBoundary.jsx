import { Component } from "react";

/**
 * Error Boundary untuk menangkap error React di level aplikasi.
 * Mencegah seluruh aplikasi crash ketika ada komponen yang error.
 *
 * @see https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    // Update state agar render fallback UI pada next render
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log error ke error reporting service (mis: Sentry)
    // eslint-disable-next-line no-console
    console.error("[ErrorBoundary] Uncaught error:", error, errorInfo);

    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    // Reload halaman untuk reset state
    window.location.href = window.location.origin;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div
            className="w-full max-w-[500px] p-5 bg-white rounded-xl shadow-sm text-center"
          >
            <h1 className="text-4xl font-bold text-danger mb-3">Oops!</h1>
            <h2 className="text-xl font-semibold mb-3">Terjadi Kesalahan</h2>
            <p className="text-neutral-500 mb-4">
              Maaf, terjadi kesalahan yang tidak terduga. Silakan coba lagi atau
              hubungi administrator.
            </p>

            {process.env.NODE_ENV === "development" && this.state.error && (
              <div className="text-left mb-4 p-3 bg-neutral-100 rounded">
                <small className="text-xs text-neutral-500">
                  Development Error Details:
                </small>
                <pre
                  className="mt-2 mb-0 text-xs text-danger whitespace-pre-wrap"
                  style={{ whiteSpace: "pre-wrap" }}
                >
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </div>
            )}

            <div className="flex justify-center gap-2">
              <button
                type="button"
                className="border border-neutral-300 text-neutral-700 bg-white rounded px-4 py-2 text-sm hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-400"
                onClick={() => window.history.back()}
              >
                Kembali
              </button>
              <button
                type="button"
                className="bg-blue-600 text-white rounded px-4 py-2 text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600/50"
                onClick={this.handleReset}
              >
                Muat Ulang
              </button>
            </div>

            <p className="mt-4 text-xs text-neutral-500">
              Jika masalah berlanjut, hubungi tim support dengan menyertakan
              screenshot error ini.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
