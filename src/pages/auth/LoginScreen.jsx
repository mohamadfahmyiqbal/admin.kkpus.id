import {
  Container,
} from "react-bootstrap";
import LoginHeader from "./components/LoginHeader";
import React, { Suspense, useEffect } from "react";
const BenefitsList = React.lazy(() => import("./components/BenefitsList"));
const LoginForm = React.lazy(() => import("./components/LoginForm"));
import "./LoginScreen.css";

/**
 * LoginScreen — Login page matching Stitch reference design (admin.kkpus.id)
 * - Navy gradient backdrop with stars overlay + floating orbs
 * - Sticky top header (backdrop-blur, border-bottom)
 * - Split desktop layout (info left, white form card right)
 * - Form card: bg-white, rounded-lg, shadow-2xl, icons inside inputs
 * - Submit button: emerald #059669
 * - WCAG 2.2 AA accessibility, 44px touch targets
 * - Uses react-hook-form + zod for type-safe validation
 * - Component structure: LoginHeader | BenefitsList | LoginForm
 */
const LoginScreen = () => {
  // Force light mode on the login screen (Stitch design assumes light theme)
  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-theme") === "dark") {
      root.setAttribute("data-theme", "light");
      root.setAttribute("data-bs-theme", "light");
    }
  }, []);
  return (
  <div className="pbs-login-screen" data-testid="login-screen">
      {/* Skip link for keyboard users (WCAG 2.4.1) */}
      <a href="#login-form" className="pbs-skip-link">
        Lewati ke form login
      </a>

      {/* Islamic geometric watermark (decorative) */}
      <div className="pbs-login-watermark" aria-hidden="true">
        <svg
          className="pbs-login-watermark-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="rub-el-hizb-login"
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
            >
              <g fill="none" stroke="#ffffff" strokeWidth="0.75">
                <rect x="30" y="30" width="60" height="60" />
                <rect
                  x="30"
                  y="30"
                  width="60"
                  height="60"
                  transform="rotate(45 60 60)"
                />
                <circle cx="60" cy="60" r="14" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#rub-el-hizb-login)" />
        </svg>
      </div>

      {/* Floating decorative orbs */}
      <div className="pbs-login-orb pbs-login-orb-left" aria-hidden="true" />
      <div className="pbs-login-orb pbs-login-orb-right" aria-hidden="true" />

      {/* Sticky header */}
      <LoginHeader />

      {/* Main content */}
      <main
        id="login-form"
        className="pbs-login-main flex-fill d-flex align-items-center justify-content-center"
        role="main"
      >
        <Container fluid="lg">
          <div className="row g-5 align-items-center justify-content-center">
            {/* Left column: info/benefits */}
            <section
              className="col-12 col-md-7 col-lg-7 pbs-login-left d-flex flex-column"
              aria-label="Informasi Panel Backoffice"
            >
              <Suspense fallback={<div className="text-center py-4">Memuat...</div>}>
                <BenefitsList />
              </Suspense>
            </section>

            {/* Right column: login form */}
            <div className="col-12 col-md-5 col-lg-5 d-flex justify-content-center">
              <Suspense fallback={<div className="text-center py-4">Memuat...</div>}>
                <LoginForm />
              </Suspense>
            </div>
          </div>
        </Container>
      </main>

      {/* Footer */}
      <footer
        className="pbs-login-footer mt-auto py-4"
        role="contentinfo"
        data-testid="login-footer"
      >
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
          <p className="pbs-footer-text">
            © {new Date().getFullYear()} Paguyukan Usaha Sukses (kkpus.id). Koperasi &amp; Layanan Pembiayaan Usaha Syariah.
          </p>
          <nav aria-label="Tautan Footer" className="d-flex align-items-center gap-3">
            <a href="#kebijakan-privasi" className="pbs-footer-link">
              Kebijakan Privasi
            </a>
            <a href="#syarat-ketentuan" className="pbs-footer-link">
              Syarat &amp; Ketentuan
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default LoginScreen;