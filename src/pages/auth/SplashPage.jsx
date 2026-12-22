import React from 'react';
import { useState, useEffect, useCallback, useRef } from "react";
import { Container, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FaPlay, FaPause, FaArrowRight, FaBuilding } from "react-icons/fa";
import { jwtEncode } from "../../utils/helpers";
import { APP } from "../../constants/app";
import "./SplashPage.css";

const LOADING_MESSAGES = [
  "Memuat pengalaman terbaik...",
  "Menyiapkan antarmuka syariah...",
  "Menghubungkan ke layanan...",
  "Hampir selesai...",
];

const MESSAGE_INTERVAL_MS = 1200;
const CURRENT_YEAR = new Date().getFullYear();

const SplashPage = () => {
  const [imageError, setImageError] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [timerStartedAt, setTimerStartedAt] = useState(null);
  const [elapsedOnPause, setElapsedOnPause] = useState(0);
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const intervalRef = useRef(null);

  const handleSkip = useCallback(() => {
    clearTimeout(timerRef.current);
    clearInterval(intervalRef.current);
    navigate(`/${jwtEncode({ page: "authLogin" })}`, { replace: true });
  }, [navigate]);

  // Pause freezes both the message rotation and the redirect timer (WCAG 2.2.1).
  const handlePauseToggle = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      if (next) {
        // Pausing: capture elapsed time so the countdown can resume correctly.
        if (timerStartedAt !== null) {
          setElapsedOnPause((prev) => prev + (Date.now() - timerStartedAt));
          setTimerStartedAt(null);
        }
      }
      return next;
    });
  }, [setTimerStartedAt, timerStartedAt]);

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
    const startedAt = timerStartedAt !== null ? timerStartedAt : now;
    setTimerStartedAt(startedAt);

    const elapsed = elapsedOnPause + (now - startedAt);
    const remaining = Math.max(0, APP.SPLASH_REDIRECT_MS - elapsed);

    timerRef.current = setTimeout(handleSkip, remaining);
    return () => {
      clearTimeout(timerRef.current);
    };
  }, [isPaused, timerStartedAt, elapsedOnPause, handleSkip, setTimerStartedAt]);

  // Progress bar synced to the actual redirect timer (not an independent CSS loop).
  const now = Date.now();
  const activeElapsed = timerStartedAt !== null ? now - timerStartedAt : 0;
  const totalElapsed = elapsedOnPause + activeElapsed;
  const progressPct = Math.min(100, Math.floor((totalElapsed / APP.SPLASH_REDIRECT_MS) * 100));

  // HAPUS: purgeCacheAndCookies - melanggar privasi pengguna
  // Cookie dan localStorage tidak boleh dihapus tanpa izin eksplisit
  // Pengguna sudah login harus tetap dalam sesi (session persistence)

  return (
    <main
      className="splashx-screen"
      aria-label="Memuat aplikasi Paguyuban Usaha Sukses"
    >
      <div className="splashx-stars" aria-hidden="true" />
      <div className="splashx-noise" aria-hidden="true" />
      <div className="splashx-orb splashx-orb-left" aria-hidden="true" />
      <div className="splashx-orb splashx-orb-right" aria-hidden="true" />

      <Container className="splashx-wrap">
        <section className="splashx-content text-center">
          <h1 className="splashx-title">
            <span className="splashx-title-white d-block">Paguyuban Usaha</span>
            <span className="splashx-title-green d-block">Sukses</span>
          </h1>
          <p className="splashx-subtitle">
            Koperasi & Layanan Pembiayaan
            <br />
            Usaha Syariah
          </p>

          <div className="splashx-mosque-illustration">
            {imageError ? (
              <div className="splashx-mosque-fallback" aria-hidden="true">
                <FaBuilding
                  className="splashx-mosque-icon"
                  aria-hidden="true"
                />
                <span className="visually-hidden">Logo PUS gagal dimuat</span>
              </div>
            ) : (
              <img
                src="/assets/icons/PUSlogo.png"
                alt="Logo PUS"
                className="splashx-mosque-image"
                width="280"
                height="280"
                decoding="async"
                data-testid="splash-logo"
                onError={() => setImageError(true)}
              />
            )}
          </div>

          <div className="splashx-loading-container">
            <div
              className="splashx-loading-bar"
              role="progressbar"
              aria-label="Memuat aplikasi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-valuetext={`Memuat ${progressPct}%`}
              data-testid="splash-progress-bar"
            >
              <div
                className="splashx-loading-progress"
                aria-hidden="true"
                style={{ width: `${progressPct}%` }}
                data-testid="splash-progress-fill"
              />
            </div>
            <p
              className="splashx-loading-text"
              aria-live="polite"
              aria-atomic="true"
              data-testid="splash-loading-text"
            >
              {LOADING_MESSAGES[msgIndex]}
            </p>
          </div>

          <div className="splashx-controls d-flex gap-2 justify-content-center mb-3">
            <Button
              type="button"
              variant="outline-light"
              size="sm"
              className="splashx-control-btn"
              data-testid="splash-pause-btn"
              onClick={handlePauseToggle}
              aria-label={isPaused ? "Lanjutkan animasi" : "Jeda animasi"}
              aria-pressed={isPaused}
            >
              {isPaused ? (
                <>
                  <FaPlay className="splashx-btn-icon" aria-hidden="true" />
                  Lanjutkan
                </>
              ) : (
                <>
                  <FaPause className="splashx-btn-icon" aria-hidden="true" />
                  Jeda
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline-light"
              size="sm"
              className="splashx-skip-btn"
              data-testid="splash-skip-btn"
              onClick={handleSkip}
              aria-label="Lewati halaman pembuka dan langsung ke login"
            >
              Lewati
              <FaArrowRight className="splashx-btn-icon" aria-hidden="true" />
            </Button>
          </div>

          <p className="splashx-copyright">
            © {CURRENT_YEAR} Paguyuban Usaha Sukses. All rights reserved.
          </p>
        </section>
      </Container>
    </main>
  );
};

export default SplashPage;
