import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // eslint-disable-next-line no-console
    console.error("[ErrorBoundary] Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = window.location.origin;
  };

  render() {
    if (this.state.hasError) {
      const React = (typeof window !== "undefined" && window.React) || null;
      return React
        ? React.createElement("div", { className: "min-h-screen flex items-center justify-center p-4" },
            React.createElement("div", { className: "w-full max-w-[500px] p-5 bg-white rounded-xl shadow-sm text-center" },
              React.createElement("h1", { className: "text-4xl font-bold text-danger mb-3" }, "Oops!"),
              React.createElement("h2", { className: "text-xl font-semibold mb-3" }, "Terjadi Kesalahan"),
              React.createElement("p", { className: "text-neutral-500 mb-4" }, "Maaf, terjadi kesalahan yang tidak terduga. Silakan coba lagi atau hubungi administrator."),
              React.createElement("div", { className: "flex justify-center gap-2" },
                React.createElement("button", { type: "button", className: "border border-neutral-300 text-neutral-700 bg-white rounded px-4 py-2 text-sm", onClick: () => window.history.back() }, "Kembali"),
                React.createElement("button", { type: "button", className: "bg-blue-600 text-white rounded px-4 py-2 text-sm", onClick: this.handleReset }, "Muat Ulang")
              )
            )
          )
        : null;
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
