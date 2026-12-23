import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { Container, Card, Form, Button, FormControl, FormLabel, FormText } from "react-bootstrap";
import { FaEye, FaEyeSlash, FaHeadset, FaSignInAlt, FaArrowRight, FaExclamationCircle } from "react-icons/fa";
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
 */

const BENEFITS = [
  {
    icon: <span className="material-symbols-outlined text-xl text-emerald-300" aria-hidden="true">shield</span>,
    title: "Manajemen Aman",
    desc: "Sistem administrasi terpusat dan aman.",
  },
  {
    icon: <span className="material-symbols-outlined text-xl text-sky-300" aria-hidden="true">group</span>,
    title: "Kelola Anggota",
    desc: "Pantau dan verifikasi data anggota dengan mudah.",
  },
  {
    icon: <span className="material-symbols-outlined text-xl text-indigo-200" aria-hidden="true">monitoring</span>,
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
    setErrors((p) => ({ ...p, [name]: undefined }));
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
        if (emailRef.current) emailRef.current.focus();
      } finally {
        if (isMounted.current) setLoading(false);
      }
    },
    [formData, loading, navigate, notifySuccess, notifyError],
  );

  const handleEmailBlur = useCallback(() => {
    if (formData.email.trim()) setErrors((p) => ({ ...p, email: undefined }));
  }, [formData.email]);

  const handlePasswordBlur = useCallback(() => {
    if (formData.password) setErrors((p) => ({ ...p, password: undefined }));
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
        className="pbs-login-header sticky top-0 z-40"
        role="banner"
      >
        <div className="container-fluid pbs-login-header-inner">
          <Link
            to={`/${encodePageToken({ page: "landing" })}`}
            aria-label="Beranda Paguyuban Usaha Sukses"
            className="pbs-login-brand d-flex align-items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-white rounded-lg p-1 -ml-1"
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
        className="pbs-login-main flex-fill d-flex align-items-center"
        role="main"
      >
        <Container fluid="lg">
          <div className="row g-5 align-items-center justify-content-center">
            {/* Left column: Info / Benefits (desktop only) */}
            <section
              className="col-lg-6 col-md-12 pbs-login-left d-none d-lg-flex"
              aria-label="Informasi Panel Backoffice"
            >
              <div className="d-flex flex-col space-y-8">
                <div className="space-y-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-white/10 text-slate-300 border border-white/15 pbs-login-badge">
                    PAGUYUBAN USAHA
                  </span>
                  <h1 className="font-extrabold tracking-tight text-white leading-tight pbs-login-title">
                    Selamat Datang di Panel Backoffice
                  </h1>
                  <p className="font-body text-base text-slate-300 leading-relaxed pbs-login-desc">
                    Kelola operasional koperasi, keanggotaan, dan pembiayaan syariah secara terpusat dengan sistem yang aman, cepat, dan terintegrasi.
                  </p>
                </div>
                <div className="space-y-5">
                  {BENEFITS.map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-4"
                    >
                      <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 text-emerald-300 flex items-center justify-center shrink-0 pbs-benefit-icon-container">
                        {item.icon}
                      </div>
                      <div>
                        <h2 className="font-headline text-sm font-semibold text-white pbs-benefit-title">
                          {item.title}
                        </h2>
                        <p className="font-body text-sm text-slate-300 mt-0.5 pbs-benefit-desc">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-slate-300/30 shadow-sm flex items-center gap-3.5 pbs-support-card">
                  <div className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0 pbs-support-icon-container">
                    <FaHeadset className="pbs-support-icon text-emerald-300" aria-hidden="true" />
                  </div>
                  <p className="font-body text-sm text-slate-300 m-0">
                    Dukungan Teknis?{" "}
                    <a className="font-semibold text-white hover:text-slate-200 underline-offset-2 hover:underline focus:outline-none focus:ring-2 focus:ring-white rounded" href="#support">
                      Hubungi IT Support PUS
                    </a>
                  </p>
                </div>
              </div>
            </section>

            {/* Right column: Login Form */}
            <div className="col-lg-7 col-md-10 col-xs-12 d-flex justify-center md:justify-end">
              <div className="w-full max-w-[440px] pbs-login-card-anim bg-white rounded-lg shadow-2xl border border-white/20 p-6 sm:p-8" data-testid="login-card-wrapper">
                <Card className="pbs-login-card border-0 shadow-none w-100" data-testid="login-card">
                  <div className="pbs-login-card-body p-0">
                    <div className="text-center mb-7" data-testid="login-header">
                      <div className="w-12 h-12 rounded-full bg-[#00896d]/20 text-[#00896d] flex items-center justify-center mb-4 mx-auto pbs-card-icon-container">
                        <FaSignInAlt size={24} aria-hidden="true" />
                      </div>
                      <h3 className="font-headline text-2xl font-bold text-[#1f2937] tracking-tight pbs-card-title">Masuk</h3>
                      <p className="font-body text-sm text-[#4b5563] mt-1 pbs-card-subtitle">
                        Masukkan kredensial Anda
                      </p>
                    </div>

                    {error && (
                      <div
                        tabIndex={-1}
                        className="pbs-login-error-alert mb-4 p-3 d-flex align-items-center gap-3 border-0 rounded-lg"
                        role="alert"
                        aria-live="assertive"
                        data-testid="login-error"
                      >
                        <div className="bg-[#fee2e2] p-2 rounded-circle d-flex align-items-center justify-content-center pbs-login-error-icon-wrap">
                          <FaExclamationCircle className="text-red-600 fw-bold" aria-hidden="true" />
                        </div>
                        <span className="small fw-semibold text-[#b91c1c]">{error}</span>
                      </div>
                    )}

                    <Form
                      onSubmit={handleSubmit}
                      noValidate
                      data-testid="login-form"
                      className="space-y-5"
                    >
                      <div>
                        <FormLabel
                          htmlFor="login-email"
                          className="pbs-form-label"
                        >
                          Email atau Nomor HP
                        </FormLabel>
                        <div className="relative pbs-input-wrapper">
                          <span aria-hidden="true" className="material-symbols-outlined text-[#6b7280] text-xl absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none pbs-input-icon">
                            person
                          </span>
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
                            spellCheck={false}
                            aria-invalid={!!errors.email}
                            aria-describedby={
                              errors.email ? "login-email-error" : undefined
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
                        <div className="relative pbs-input-wrapper">
                          <span aria-hidden="true" className="material-symbols-outlined text-[#6b7280] text-xl absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none pbs-input-icon">
                            lock
                          </span>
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
                                ? "login-password-error"
                                : undefined
                            }
                            data-testid="password-input"
                            className="pbs-password-control"
                          />
                          <Button
                            type="button"
                            variant="light"
                            className="pbs-password-eye-btn border-0 bg-transparent p-0 w-10 h-10 absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center"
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

                      <div className="flex items-center justify-between pt-0.5">
                        <label className="inline-flex items-center gap-2.5 cursor-pointer min-h-[44px]">
                          <input
                            type="checkbox"
                            id="login-remember"
                            name="remember"
                            checked={formData.remember}
                            onChange={handleChange}
                            disabled={loading}
                            className="w-4 h-4 rounded border-[#747c80] text-[#00896d] focus:ring-2 focus:ring-[#006c56]/30 cursor-pointer pbs-remember-checkbox"
                            data-testid="remember-checkbox"
                          />
                          <span className="text-sm text-[#4b5563] select-none pbs-remember-label">
                            Ingat saya
                          </span>
                        </label>
                        <Link
                          to="/forgot"
                          className="text-sm font-medium text-[#006c56] hover:text-[#0050d4] hover:underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-[#006c56]/30 rounded px-1 pbs-forgot-link"
                          data-testid="forgot-link"
                        >
                          Lupa Sandi?
                        </Link>
                      </div>

                      <div className="mb-3 small text-center pbs-register-prompt">
                        <span className="text-[#6b7280]">Belum punya akun?</span>{" "}
                        <Link
                          to="/register"
                          className="font-semibold text-[#00896d] hover:text-[#00755d] hover:underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-[#006c56]/30 rounded px-1 pbs-register-link"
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
                        className="pbs-submit-btn w-full h-12 py-0 rounded-lg font-semibold text-sm flex items-center justify-center gap-2"
                        data-testid="submit-btn"
                      >
                        {loading ? (
                          <>
                            <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                            <span className="text-[#ffffff]">Masuk...</span>
                          </>
                        ) : (
                          <>
                            Masuk ke Dashboard
                            <FaArrowRight size={14} className="ml-1" aria-hidden="true" />
                          </>
                        )}
                      </Button>
                      <div className="sr-only" aria-live="polite" id="form-status"></div>
                    </Form>
                    <p className="text-center text-sm text-[#6b7280] pt-2">
                      Belum punya akun?{" "}
                      <Link
                        to="/register"
                        className="font-semibold text-[#00896d] hover:text-[#00755d] hover:underline underline-offset-2 focus:outline-none focus:ring-2 focus:ring-[#006c56]/30 rounded px-1"
                      >
                        Daftar di sini
                      </Link>
                    </p>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </Container>
      </main>

      {/* Sticky footer */}
      <footer
        className="pbs-login-footer mt-auto py-4 px-6 flex justify-center items-center relative z-10"
        role="contentinfo"
        data-testid="login-footer"
      >
        <p className="text-xs text-slate-400 m-0 pbs-footer-text">
          © {new Date().getFullYear()} kkpus.id — Paguyuban Usaha Sukses
        </p>
      </footer>
    </div>
  );
};

export default LoginScreen;