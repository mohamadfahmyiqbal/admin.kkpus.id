import { useState, useEffect, useCallback, useRef, useId } from "react";
import { useNavigate } from "react-router-dom";
import { FaBuilding, FaSync, FaPlay, FaPause, FaArrowRight } from "react-icons/fa";
import { encodePageToken } from "../../utils/helpers";
import { APP } from "../../constants/app";
import "./SplashPage.css";

const LOADING_MESSAGES = [
  "Memuat sistem perbendaharaan syariah...",
  "Memverifikasi protokol kepatuhan DSN-MUI...",
  "Menyiapkan modul pembiayaan & akad...",
  "Menghubungkan ke brankas likuiditas...",
  "Sistem siap digunakan.",
];

const MESSAGE_INTERVAL_MS = 1200;
const CURRENT_YEAR = new Date().getFullYear();

const SplashPage = () => {
  const [imageError, setImageError] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedOnPause, setElapsedOnPause] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [ariaTextPct, setAriaTextPct] = useState(0);
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const timerStartedRef = useRef(null);
  const intervalRef = useRef(null);
  const rafRef = useRef(null);
  const lastAriaUpdateRef = useRef(0);
  const patternId = `islamic-star-${useId().replace(/:/g, "")}`;

  const handleSkip = useCallback(() => {
    clearTimeout(timerRef.current);
    clearInterval(intervalRef.current);
    navigate(`/${encodePageToken({ page: "authLogin" })}`, { replace: true });
  }, [navigate]);

  // Pause freezes both the message rotation and the redirect timer (WCAG 2.2.1).
  const handlePauseToggle = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      if (next) {
        // Pausing: capture elapsed time so the countdown can resume correctly.
        if (timerStartedRef.current !== null) {
          setElapsedOnPause((prev) => prev + (Date.now() - timerStartedRef.current));
          timerStartedRef.current = null;
        }
      }
      return next;
    });
  }, []);

  // Message rotation pauses when user pauses (WCAG 2.2.2).
  useEffect(() => {
    if (isPaused) return undefined;
    intervalRef.current = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, MESSAGE_INTERVAL_MS);
    return () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [isPaused]);

  // Redirect timer respects pause: elapsed time is banked while paused,
  // and only the remaining time runs when unpaused (WCAG 2.2.1).
  useEffect(() => {
    if (isPaused) return undefined;

    const now = Date.now();
    const startedAt = timerStartedRef.current !== null ? timerStartedRef.current : now;
    timerStartedRef.current = startedAt;

    const elapsed = elapsedOnPause + (now - startedAt);
    const remaining = Math.max(0, APP.SPLASH_REDIRECT_MS - elapsed);

    timerRef.current = setTimeout(handleSkip, remaining);
    return () => {
      clearTimeout(timerRef.current);
    };
  }, [isPaused, elapsedOnPause, handleSkip]);

  // Progress bar driven by requestAnimationFrame so the UI paints without a
  // render pass per tick and pauses cleanly with the redirect timer.
  useEffect(() => {
    if (isPaused) return undefined;
    const startedAt = timerStartedRef.current !== null ? timerStartedRef.current : Date.now();
    const tick = () => {
      const elapsed = elapsedOnPause + (Date.now() - startedAt);
      const pct = Math.min(100, Math.floor((elapsed / APP.SPLASH_REDIRECT_MS) * 100));
      setProgressPct((prev) => (prev === pct ? prev : pct));
      const now = Date.now();
      if (pct === 100 || now - lastAriaUpdateRef.current >= 250) {
        setAriaTextPct((prev) => (prev === pct ? prev : pct));
        lastAriaUpdateRef.current = now;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isPaused, elapsedOnPause]);

  return (
    <main className="splashx-screen" aria-label="Memuat aplikasi Paguyuban Usaha Sukses">
      {/* Islamic geometric 8-point star watermark pattern (opacity 0.04) */}
      <div className="splashx-watermark" aria-hidden="true">
        <svg className="splashx-watermark-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={patternId} width="96" height="96" patternUnits="userSpaceOnUse">
              <g fill="none" stroke="#ffffff" strokeWidth="1.2">
                <rect x="24" y="24" width="48" height="48" />
                <rect x="24" y="24" width="48" height="48" transform="rotate(45 48 48)" />
                <circle cx="48" cy="48" r="10" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      </div>

      <div className="splashx-content-wrapper splashx-content">
        {/* Logo card — brand block */}
        <section className="splashx-logo-card">
          <div className="splashx-logo-inner">
            {imageError ? (
              <div className="splashx-logo-fallback" aria-hidden="true">
                <FaBuilding className="splashx-logo-icon" aria-hidden="true" />
              </div>
            ) : (
              <img
                src="/assets/icons/PUSlogo.png"
                alt="Logo Paguyuban Usaha Sukses"
                className="splashx-logo-image"
                width="96"
                height="96"
                decoding="async"
                data-testid="splash-logo"
                onError={() => setImageError(true)}
              />
            )}
          </div>
          <div className="splashx-brand">
            <h1 className="splashx-title">
              <span className="splashx-title-white">Paguyuban Usaha</span>
              <span className="splashx-title-emerald"> Sukses</span>
            </h1>
            <p className="splashx-subtitle">
              Koperasi &amp; Layanan Pembiayaan Usaha Syariah
            </p>
          </div>
        </section>

        {/* Progress card (glassmorphic) */}
        <section className="splashx-progress-card" aria-live="polite">
          <div className="splashx-progress-header">
            <div className="splashx-progress-label">
              <FaSync className="splashx-progress-icon" aria-hidden="true" />
              <span className="splashx-progress-text" data-testid="splash-loading-text">
                {LOADING_MESSAGES[msgIndex]}
              </span>
            </div>
            <span className="splashx-progress-pct tabular-nums">{progressPct}%</span>
          </div>
          <div
            className="splashx-progress-track"
            role="progressbar"
            aria-label="Memuat aplikasi"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
            aria-valuetext={`Memuat ${ariaTextPct}%`}
            data-testid="splash-progress-bar"
          >
            <div
              className="splashx-progress-fill"
              aria-hidden="true"
              style={{ width: `${progressPct}%` }}
              data-testid="splash-progress-fill"
            />
          </div>
        </section>

        {/* Action buttons */}
        <div className="splashx-actions">
          <button
            type="button"
            className="splashx-btn-glass splashx-btn-primary"
            data-testid="splash-pause-btn"
            onClick={handlePauseToggle}
            aria-label={isPaused ? "Lanjutkan animasi" : "Jeda animasi"}
            aria-pressed={isPaused}
          >
            {isPaused ? (
              <FaPlay className="splashx-btn-icon" aria-hidden="true" />
            ) : (
              <FaPause className="splashx-btn-icon" aria-hidden="true" />
            )}
            <span>{isPaused ? "Lanjutkan animasi" : "Jeda animasi"}</span>
          </button>
          <button
            type="button"
            className="splashx-btn-glass splashx-btn-skip"
            data-testid="splash-skip-btn"
            onClick={handleSkip}
            aria-label="Lewati halaman pembuka dan langsung ke login"
          >
            <span>Lewati</span>
            <FaArrowRight className="splashx-btn-icon" aria-hidden="true" />
          </button>
        </div>
      </div>

      <footer className="splashx-footer">
        <p className="splashx-copyright">
          © {CURRENT_YEAR} kkpus.id — Paguyuban Usaha Sukses
        </p>
        {/* Tautan hukum: rute halaman hukum belum tersedia di app ini. */}
      </footer>
    </main>
  );
};

export default SplashPage;
