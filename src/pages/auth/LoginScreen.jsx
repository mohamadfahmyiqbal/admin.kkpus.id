import { Link } from "react-router-dom";
import LoginHeader from "./components/LoginHeader";
import LoginForm from "./components/LoginForm";
import React, { Suspense } from "react";
const BenefitsList = React.lazy(() => import("./components/BenefitsList"));
import "./LoginScreen.css";

/**
 * LoginScreen — Login page matching admin.kkpus.id reference design
 * - Navy gradient backdrop with stars overlay + floating orbs
 * - Sticky top header (backdrop-blur, border-bottom)
 * - Split desktop layout (info left, form card right)
 * - Single column on mobile, two-column on tablet/desktop
 * - Form card: bg-white, rounded-lg, shadow-2xl, icons inside inputs
 * - Submit button: emerald #059669
 * - WCAG 2.2 AA accessibility, 44px touch targets
 * - Uses react-hook-form + zod for type-safe validation
 * - Component structure: LoginHeader | BenefitsList | LoginForm
 */

const LoginScreen = () => {
  return (
  <div className="pbs-login-screen" data-testid="login-screen">
      {/* Skip link for keyboard users (WCAG 2.4.1) */}
      <a
        href="#login-form"
        className="pbs-skip-link"
        data-testid="skip-link"
      >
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
        className="pbs-login-main flex flex-col items-center justify-center px-4 py-8 relative z-10 w-full max-w-md mx-auto"
        role="main"
      >
        <div className="w-full md:w-7xl mx-auto px-4">
          <div className="flex flex-col items-center justify-center gap-6">
            {/* Left column: info/benefits - shows on md+ */}
            <section
              className="w-full md:w-7/12 pbs-login-left flex flex-col order-2 md:order-1 text-center md:text-left"
              aria-label="Informasi Panel Backoffice"
            >
              <Suspense fallback={<div className="text-center py-4">Memuat...</div>}>
                <BenefitsList />
              </Suspense>
            </section>

            {/* Right column: login form - shows on md+ */}
            <div className="w-full md:w-5/12 flex order-1 md:order-2 justify-center">
              <Suspense fallback={<div className="text-center py-4">Memuat...</div>}>
                <LoginForm />
              </Suspense>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="pbs-login-footer mt-auto py-4 w-full flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-center sm:text-left"
        role="contentinfo"
        data-testid="login-footer"
      >
        <div className="pbs-footer-text">
          © {new Date().getFullYear()} Paguyuban Usaha Sukses (kkpus.id). Koperasi & Layanan Pembiayaan Usaha Syariah.
        </div>
        <nav aria-label="Tautan Footer" className="flex items-center gap-3">
          <Link to="/kebijakan-privasi" className="pbs-footer-link">
            Kebijakan Privasi
          </Link>

          <Link to="/syarat-ketentuan" className="pbs-footer-link">
            Syarat & Ketentuan
          </Link>
        </nav>
      </footer>
    </div>
  );
};

export default LoginScreen;