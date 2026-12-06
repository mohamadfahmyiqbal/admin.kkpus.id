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
    setIsPaused((prev) => !prev);
  }, []);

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

  useEffect(() => {
    if (isPaused) return undefined;
    timerRef.current = setTimeout(handleSkip, APP.SPLASH_REDIRECT_MS);
    return () => {
      clearTimeout(timerRef.current);
    };
  }, [isPaused, handleSkip]);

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
                <FaBuilding className="splashx-mosque-icon" aria-hidden="true" />
                <span className="visually-hidden">Logo PUS gagal dimuat</span>
              </div>
            ) : (
              <img
                src="/assets/icons/PUSlogo.png"
                alt="Logo PUS"
                className="splashx-mosque-image"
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
              aria-valuetext="Memuat"
            >
              <div className="splashx-loading-progress" aria-hidden="true" />
            </div>
            <p className="splashx-loading-text" aria-live="polite" aria-atomic="true">
              {LOADING_MESSAGES[msgIndex]}
            </p>
          </div>

          <div className="splashx-controls d-flex gap-2 justify-content-center mb-3">
            <Button
              type="button"
              variant="outline-light"
              size="sm"
              className="splashx-control-btn"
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
