import { Link } from "react-router-dom";
import LoginHeader from "./components/LoginHeader";
import LoginForm from "./components/LoginForm";
import React, { Suspense, useEffect, useLayoutEffect } from "react";
const BenefitsList = React.lazy(() => import("./components/BenefitsList"));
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

// Force light theme synchronously to prevent FOUC (flash of unstyled content)
// Runs before browser paint via useLayoutEffect
if (typeof window !== "undefined") {
  const root = document.documentElement;
  root.setAttribute("data-theme", "light");
  root.setAttribute("data-bs-theme", "light");
}

const LoginScreen = () => {
  // Restore previous theme on unmount so the choice never leaks to other pages
  useLayoutEffect(() => {
    const root = document.documentElement;
    const prevTheme = root.getAttribute("data-theme");
    const prevBsTheme = root.getAttribute("data-bs-theme");
    return () => {
      if (prevTheme !== null) root.setAttribute("data-theme", prevTheme);
      else root.removeAttribute("data-theme");
      if (prevBsTheme !== null) root.setAttribute("data-bs-theme", prevBsTheme);
      else root.removeAttribute("data-bs-theme");
    };
  }, []);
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
        className="pbs-login-main flex items-center justify-center"
        role="main"
      >
        <div className="max-w-7xl mx-auto w-full px-4">
          <div className="flex flex-col md:flex-row gap-5 items-center justify-center">
            {/* Left column: info/benefits */}
            <section
              className="w-full md:w-7/12 pbs-login-left flex flex-col order-2 md:order-1"
              aria-label="Informasi Panel Backoffice"
            >
              <Suspense fallback={<div className="text-center py-4">Memuat...</div>}>
                <BenefitsList />
              </Suspense>
            </section>

            {/* Right column: login form */}
            <div className="w-full md:w-5/12 flex justify-center order-1 md:order-2">
              <Suspense fallback={<FormSkeleton />}>
                <LoginForm />
              </Suspense>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="pbs-login-footer mt-auto py-4 flex flex-col sm:flex-row justify-between items-center gap-3"
        role="contentinfo"
        data-testid="login-footer"
      >
        <div className="pbs-footer-text">
          © {new Date().getFullYear()} Paguyuban Usaha Sukses (kkpus.id). Koperasi &amp; Layanan Pembiayaan Usaha Syariah.
        </div>
        <nav aria-label="Tautan Footer" className="flex items-center gap-3">
          <Link to="/kebijakan-privasi" className="pbs-footer-link">
            Kebijakan Privasi
          </Link>

          <Link to="/syarat-ketentuan" className="pbs-footer-link">
            Syarat &amp; Ketentuan
          </Link>
        </nav>
      </footer>
    </div>
  );
};

// Skeleton loader for the login form
const FormSkeleton = () => (
  <div className="pbs-login-form" aria-busy="true" aria-label="Memuat form login">
    <div className="pbs-login-card-anim">
      <div className="pbs-login-card-wrapper">
        <div className="pbs-login-card">
          <div className="pbs-login-card-body">
            <div className="pbs-skeleton pbs-skeleton-icon" aria-hidden="true" />
            <div className="pbs-skeleton pbs-skeleton-title" aria-hidden="true" />
            <div className="pbs-skeleton pbs-skeleton-subtitle" aria-hidden="true" />
            <div className="pbs-skeleton pbs-skeleton-input" aria-hidden="true" />
            <div className="pbs-skeleton pbs-skeleton-input" aria-hidden="true" />
            <div className="pbs-skeleton pbs-skeleton-btn" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default LoginScreen;