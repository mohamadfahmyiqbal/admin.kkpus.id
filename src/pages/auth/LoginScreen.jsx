import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { Container, Card, Form, Button, FormControl, FormLabel, FormText } from "react-bootstrap";
import { FaEye, FaEyeSlash, FaHeadset, FaSignInAlt, FaArrowRight, FaExclamationCircle, FaUser, FaLock, FaShieldAlt, FaUsers, FaChartLine } from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";
import { encodePageToken } from "../../utils/helpers";
import UAnggota from "../../utils/api/UAnggota";
import { useNotification } from "../../context/NotificationContext";
import "./LoginScreen.css";

/**
 * LoginScreen — Login page matching Stitch reference design (admin.kkpus.id)
 * - Navy gradient backdrop with stars overlay + floating orbs
 * - Sticky top header (backdrop-blur, border-bottom)
 * - Split desktop layout (info left, white form card right)
 * - Form card: bg-white, rounded-lg, shadow-2xl, icons inside inputs
 * - Submit button: emerald #00896d
 * - WCAG 2.2 AA accessibility, 44px touch targets
 * NOTE: this project uses Bootstrap 5 utilities only (no Tailwind), so only
 * Bootstrap classes and `.pbs-*` custom classes are used below.
 */

const BENEFITS = [
  {
    icon: <FaShieldAlt style={{ color: "#6ee7b7", fontSize: "1.25rem" }} aria-hidden="true" />,
    title: "Manajemen Aman",
    desc: "Sistem administrasi terpusat dan aman.",
  },
  {
    icon: <FaUsers style={{ color: "#38bdf8", fontSize: "1.25rem" }} aria-hidden="true" />,
    title: "Kelola Anggota",
    desc: "Pantau dan verifikasi data anggota dengan mudah.",
  },
  {
    icon: <FaChartLine style={{ color: "#a5b4fc", fontSize: "1.25rem" }} aria-hidden="true" />,
    title: "Laporan Real-time",
    desc: "Akses laporan keuangan dan pertumbuhan secara instan.",
  },
];

const INITIAL_FORM = {
  email: "",
  password: "",
  remember: false,
};

const validate = (values) => {
  const errors = {};
  if (!values.email || !values.email.trim()) {
    errors.email = "Email atau Nomor HP wajib diisi";
  } else {
    const val = values.email.trim();
    const isEmail = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/.test(val);
    const digits = val.replace(/[\s-]+/g, "");
    const isPhone = /^\+?\d{10,15}$/.test(digits);
    if (!isEmail && !isPhone) {
      errors.email = "Format email atau nomor HP tidak valid";
    }
  }
  if (!values.password) {
    errors.password = "Password wajib diisi";
  }
  return errors;
};

const LoginScreen = () => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const alertRef = useRef(null);
  const isMounted = useRef(true);
  const { success: notifySuccess, error: notifyError } = useNotification();

  useEffect(() => {
    isMounted.current = true;
    if (emailRef.current) emailRef.current.focus();
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setFormData((p) => ({ ...p, [name]: val }));
    setErrors((p) => {
      const next = { ...p };
      delete next[name];
      return next;
    });
  }, []);

  const isFormValid = useMemo(
    () => Object.keys(validate(formData)).length === 0,
    [formData],
  );

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (loading) return;

      const newErrors = validate(formData);
      if (Object.keys(newErrors).length) {
        setErrors(newErrors);
        if (newErrors.email && emailRef.current) emailRef.current.focus();
        else if (newErrors.password && passwordRef.current)
          passwordRef.current.focus();
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const res = await UAnggota.login({
          emailHp: formData.email.trim(),
          password: formData.password,
        });

        if (res.data?.success) {
          const user = res.data.data?.user;
          if (!user) {
            setError("Respons login tidak lengkap. Silakan coba lagi.");
            if (alertRef.current) alertRef.current.focus();
            return;
          }
          localStorage.setItem("userData", JSON.stringify(user));
          // Dispatch storage sync event for socket re-initialization
          window.dispatchEvent(new Event("storage_sync"));

          // Show success notification
          notifySuccess("Login berhasil! Mengalihkan ke dashboard...");

          // Navigate after short delay to show notification
          setTimeout(() => {
            if (isMounted.current) {
              const token = encodePageToken({ page: "dashboard" });
              navigate(`/${token}`);
            }
          }, 1500);
        } else {
          const msg =
            res.data?.message ||
            "Kredensial tidak valid. Email/Nomor HP atau Password salah.";
          setError(msg);
          notifyError(msg);
          if (emailRef.current) emailRef.current.focus();
        }
      } catch (err) {
        const status = err?.response?.status;
        const msg = err?.response?.data?.message;

        let errorMsg;
        if (status === 429) {
          errorMsg = msg || "Terlalu banyak percobaan login. Silakan coba lagi nanti.";
        } else if (status === 401 || status === 400) {
          errorMsg = msg || "Kredensial tidak valid. Email/Nomor HP atau Password salah.";
        } else if (!err?.response) {
          errorMsg = "Terjadi kesalahan jaringan atau server tidak merespon.";
        } else {
          errorMsg = msg || "Terjadi kesalahan. Silakan coba lagi.";
        }
        setError(errorMsg);
        notifyError(errorMsg);
        // Network errors move focus to the alert so it is announced;
        // credential errors keep focus on the email field for quick correction.
        if (!err?.response) {
          if (alertRef.current) alertRef.current.focus();
          else if (emailRef.current) emailRef.current.focus();
        } else if (emailRef.current) {
          emailRef.current.focus();
        }
      } finally {
        if (isMounted.current) setLoading(false);
      }
    },
    [formData, loading, navigate, notifySuccess, notifyError],
  );

  const handleEmailBlur = useCallback(() => {
    if (formData.email.trim()) setErrors((p) => {
      const next = { ...p };
      delete next.email;
      return next;
    });
  }, [formData.email]);

  const handlePasswordBlur = useCallback(() => {
    if (formData.password) setErrors((p) => {
      const next = { ...p };
      delete next.password;
      return next;
    });
  }, [formData.password]);

  return (
    <div
      className="pbs-login-screen"
      data-testid="login-screen"
    >
      <a href="#login-form" className="pbs-skip-link">
        Lewati ke form login
      </a>

      {/* Stars overlay pattern */}
      <div className="pbs-login-stars" aria-hidden="true" />

      {/* Floating decorative orbs on navy gradient backdrop */}
      <div className="pbs-login-orb pbs-login-orb-left" aria-hidden="true" />
      <div className="pbs-login-orb pbs-login-orb-right" aria-hidden="true" />

      {/* Sticky top header (backdrop-blur, border-bottom) */}
      <header
        className="pbs-login-header"
        role="banner"
      >
        <div className="container-fluid pbs-login-header-inner">
          <Link
            to={`/${encodePageToken({ page: "landing" })}`}
            aria-label="Beranda Paguyuban Usaha Sukses"
            className="pbs-login-brand d-flex align-items-center gap-3"
          >
            <img
              src="/assets/icons/PUSlogo.png"
              alt="Logo Paguyuban Usaha Sukses"
              className="pbs-login-brand-logo"
              aria-hidden="true"
            />
            <span className="pbs-login-brand-title">
              Paguyuban Usaha Sukses
            </span>
          </Link>

          <nav className="pbs-login-nav" aria-label="Navigasi utama">
            <Link
              to={`/${encodePageToken({ page: "register" })}`}
              className="pbs-login-register-link"
              aria-label="Daftar akun baru"
            >
              Daftar
            </Link>
          </nav>
        </div>
      </header>

      {/* Main: gradient background, fills remaining space */}
      <main
        id="login-form"
        className="pbs-login-main flex-fill d-flex align-items-center justify-content-center"
        role="main"
      >
        <Container fluid="lg">
          <div className="row g-5 align-items-center justify-content-center">
            {/* Left column: Info / Benefits (desktop only) */}
            <section
              className="col-12 col-md-12 col-lg-6 pbs-login-left d-flex flex-column"
              aria-label="Informasi Panel Backoffice"
            >
              <div className="d-flex flex-column gap-4">
                <div className="d-flex flex-column gap-2">
                  <span className="pbs-login-badge">
                    PAGUYUBAN USAHA
                  </span>
                  <h1 className="pbs-login-title">
                    Selamat Datang di Panel Backoffice
                  </h1>
                  <p className="pbs-login-desc">
                    Kelola operasional koperasi, keanggotaan, dan pembiayaan syariah secara terpusat dengan sistem yang aman, cepat, dan terintegrasi.
                  </p>
                </div>
                <div className="d-flex flex-column gap-4">
                  {BENEFITS.map((item) => (
                    <div
                      key={item.title}
                      className="d-flex flex-row align-items-start gap-3"
                    >
                      <div className="pbs-benefit-icon-container shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h2 className="pbs-benefit-title">
                          {item.title}
                        </h2>
                        <p className="pbs-benefit-desc">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pbs-support-card">
                  <div className="pbs-support-icon-container shrink-0">
                    <FaHeadset className="pbs-support-icon" aria-hidden="true" />
                  </div>
                  <p className="m-0">
                    Dukungan Teknis?{" "}
                    <a className="font-semibold text-white hover:text-slate-200 underline-offset-2 hover:underline focus:outline-none focus:ring-2 focus:ring-white rounded" href="#support">
                      Hubungi IT Support PUS
                    </a>
                  </p>
                </div>
              </div>
            </section>

            {/* Right column: Login Form */}
            <div className="col-lg-7 col-md-10 d-flex justify-center">
              <div className="pbs-login-card-wrapper w-full pbs-login-card-anim" data-testid="login-card-wrapper">
                <Card className="pbs-login-card w-100" data-testid="login-card">
                  <div className="pbs-login-card-body p-0">
                    <div className="text-center mb-4" data-testid="login-header">
                      <div className="pbs-card-icon-container">
                        <FaSignInAlt size={24} aria-hidden="true" />
                      </div>
                      <h3 className="pbs-card-title">Masuk</h3>
                      <p className="pbs-card-subtitle">
                        Masukkan kredensial Anda
                      </p>
                    </div>

                    {error && (
                      <div
                        ref={alertRef}
                        tabIndex={-1}
                        className="pbs-login-error-alert"
                        role="alert"
                        aria-live="assertive"
                        data-testid="login-error"
                      >
                        <div className="pbs-login-error-icon-wrap">
                          <FaExclamationCircle className="text-red-600 fw-bold" aria-hidden="true" />
                        </div>
                        <span className="small fw-semibold" style={{ color: "#b91c1c" }}>
                          {error}
                        </span>
                      </div>
                    )}

                    <Form
                      onSubmit={handleSubmit}
                      noValidate
                      data-testid="login-form"
                      className="d-flex flex-column gap-4"
                    >
                      <div>
                        <FormLabel
                          htmlFor="login-email"
                          className="pbs-form-label"
                        >
                          Email atau Nomor HP
                        </FormLabel>
                        <div className="pbs-input-wrapper">
                          <FaUser className="pbs-input-icon" aria-hidden="true" />
                          <FormControl
                            ref={emailRef}
                            id="login-email"
                            name="email"
                            type="text"
                            value={formData.email}
                            onChange={handleChange}
                            onBlur={handleEmailBlur}
                            placeholder="pengguna@koperasi.com atau 0812xxxx"
                            isInvalid={!!errors.email}
                            disabled={loading}
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            aria-invalid={!!errors.email}
                            aria-describedby={
                              errors.email
                                ? "login-email-help login-email-error"
                                : "login-email-help"
                            }
                            data-testid="email-input"
                            className="pbs-email-control"
                          />
                          <FormControl.Feedback
                            type="invalid"
                            id="login-email-error"
                            className="pbs-form-feedback"
                            data-testid="email-error"
                          >
                            {errors.email}
                          </FormControl.Feedback>
                        </div>
                        <FormText className="pbs-form-text" id="login-email-help">
                          Gunakan email atau nomor HP yang terdaftar.
                        </FormText>
                      </div>

                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <FormLabel
                            htmlFor="login-password"
                            className="mb-0 pbs-form-label"
                          >
                            Password
                          </FormLabel>
                        </div>
                        <div className="pbs-input-wrapper">
                          <FaLock className="pbs-input-icon" aria-hidden="true" />
                          <FormControl
                            ref={passwordRef}
                            id="login-password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            onBlur={handlePasswordBlur}
                            type={showPassword ? "text" : "password"}
                            isInvalid={!!errors.password}
                            disabled={loading}
                            autoComplete="current-password"
                            spellCheck={false}
                            aria-invalid={!!errors.password}
                            aria-describedby={
                              errors.password
                                ? "login-password-help login-password-error"
                                : "login-password-help"
                            }
                            data-testid="password-input"
                            className="pbs-password-control"
                          />
                          <Button
                            type="button"
                            className="pbs-password-eye-btn"
                            onClick={() => setShowPassword((s) => !s)}
                            disabled={loading}
                            aria-label={
                              showPassword
                                ? "Sembunyikan password"
                                : "Tampilkan password"
                            }
                            aria-pressed={showPassword}
                            data-testid="password-toggle"
                          >
                            {showPassword ? (
                              <FaEyeSlash size={20} aria-hidden="true" className="text-[#6b7280]" />
                            ) : (
                              <FaEye size={20} aria-hidden="true" className="text-[#6b7280]" />
                            )}
                          </Button>
                          <FormControl.Feedback
                            type="invalid"
                            id="login-password-error"
                            className="pbs-form-feedback"
                            data-testid="password-error"
                          >
                            {errors.password}
                          </FormControl.Feedback>
                        </div>
                        <FormText className="pbs-form-text" id="login-password-help">
                          Jangan bagikan password Anda.
                        </FormText>
                      </div>

                      <div className="pbs-remember-row">
                        <input
                          type="checkbox"
                          id="login-remember"
                          name="remember"
                          checked={formData.remember}
                          onChange={handleChange}
                          disabled={loading}
                          className="pbs-remember-checkbox"
                          data-testid="remember-checkbox"
                        />
                        <span className="pbs-remember-label">
                          Ingat saya
                        </span>
                        <Link
                          to="/forgot"
                          className="pbs-forgot-link ms-auto"
                          data-testid="forgot-link"
                        >
                          Lupa Sandi?
                        </Link>
                      </div>

                      <div className="mb-3 pbs-register-prompt">
                        <span className="text-[#6b7280]">Belum punya akun?</span>{" "}
                        <Link
                          to="/register"
                          className="pbs-register-link"
                          data-testid="register-link"
                        >
                          Daftar di sini
                        </Link>
                      </div>

                      <Button
                        type="submit"
                        disabled={loading || !isFormValid}
                        aria-busy={loading}
                        aria-disabled={loading || !isFormValid}
                        className="pbs-submit-btn"
                        data-testid="submit-btn"
                      >
                        {loading ? (
                          <>
                            <span className="pbs-spinner" aria-hidden="true" />
                            <span className="text-[#ffffff]">Masuk...</span>
                          </>
                        ) : (
                          <>
                            Masuk ke Dashboard
                            <FaArrowRight size={14} className="ml-1" aria-hidden="true" />
                          </>
                        )}
                      </Button>
                    </Form>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </Container>
      </main>

      {/* Sticky footer */}
      <footer
        className="pbs-login-footer mt-auto py-4"
        role="contentinfo"
        data-testid="login-footer"
      >
        <p className="pbs-footer-text">
          © {new Date().getFullYear()} kkpus.id — Paguyuban Usaha Sukses
        </p>
      </footer>
    </div>
  );
};

export default LoginScreen;
