import React from 'react';
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  Navbar,
  Container,
  Nav,
  Row,
  Col,
  Card,
  Form,
  InputGroup,
  Button,
  Spinner,
  FormControl,
  FormLabel,
  FormText,
} from "react-bootstrap";
import {
  FaUser,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaUsers,
  FaChartLine,
  FaHeadset,
  FaSignInAlt,
  FaArrowRight,
  FaExclamationCircle,
} from "react-icons/fa";
import { useNavigate, Link } from "react-router-dom";
import { jwtEncode } from "../../utils/helpers";
import UAnggota from "../../utils/api/UAnggota";
import { useNotification } from "../../context/NotificationContext";
import "./LoginScreen.css";

/**
 * LoginScreen — Unified login page combining best features:
 * - Split desktop layout (info left, form right) from current LoginPage
 * - Glass-morphism card, fixed-top navbar, gradient background, sticky footer from backup-stash
 * - Dark mode support via CSS custom properties (data-theme on <html>)
 * - Mobile responsive design
 * - WCAG 2.2 AA accessibility
 */

const BENEFITS = [
  {
    icon: <FaShieldAlt size={22} aria-hidden="true" />,
    title: "Manajemen Aman",
    desc: "Sistem administrasi terpusat dan aman.",
  },
  {
    icon: <FaUsers size={22} aria-hidden="true" />,
    title: "Kelola Anggota",
    desc: "Pantau dan verifikasi data anggota dengan mudah.",
  },
  {
    icon: <FaChartLine size={22} aria-hidden="true" />,
    title: "Laporan Real-time",
    desc: "Akses laporan keuangan dan pertumbuhan secara instan.",
  },
];

const useInitialForm = () =>
  useMemo(
    () => ({
      email: "",
      password: "",
      remember: false,
    }),
    [],
  );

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
  const INITIAL_FORM = useInitialForm();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const errorAlertRef = useRef(null);
  const navbarRef = useRef(null);
  const [navbarHeight, setNavbarHeight] = useState(74);
  const isMounted = useRef(true);
  const { success: notifySuccess, error: notifyError } = useNotification();

  useEffect(() => {
    isMounted.current = true;
    if (emailRef.current) emailRef.current.focus();
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const el = navbarRef.current;
    if (!el) return;
    const update = () => setNavbarHeight(el.offsetHeight || 74);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (error && errorAlertRef.current) {
      errorAlertRef.current.focus();
    }
  }, [error]);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setFormData((p) => ({ ...p, [name]: val }));
    setErrors((p) => ({ ...p, [name]: undefined }));
  }, []);

  const handleClick = useCallback(
    (link) => {
      const token = jwtEncode({ page: link.replace(/^\//, "") });
      navigate(`/${token}`, { replace: true });
    },
    [navigate],
  );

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
          if (res.data.data?.token) {
            localStorage.setItem("token", res.data.data.token);
          }
          // Dispatch storage sync event for socket re-initialization
          window.dispatchEvent(new Event("storage_sync"));

          // Show success notification
          notifySuccess("Login berhasil! Mengalihkan ke dashboard...");

          // Navigate after short delay to show notification
          setTimeout(() => {
            if (isMounted.current) {
              const token = jwtEncode({ page: "dashboard" });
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
      style={{ "--pbs-navbar-height": `${navbarHeight}px` }}
    >
      {/* Navbar fixed top */}
        <Navbar
          ref={navbarRef}
          variant="dark"
          expand="md"
          fixed="top"
        className="pbs-login-navbar shadow-sm border-bottom"
        role="banner"
      >
        <Container fluid>
          <Navbar.Brand
            role="button"
            tabIndex={0}
            onClick={() => handleClick("landing")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick("landing");
              }
            }}
            aria-label="Beranda Paguyuban Usaha Sukses"
            className="pbs-navbar-brand d-flex align-items-center gap-2"
          >
            <img
              src="/assets/icons/PUSlogo.png"
              alt=""
              height={36}
              className="pbs-brand-logo"
              aria-hidden="true"
            />
            <span className="fw-semibold d-none d-md-block pbs-brand-title">
              Paguyuban Usaha Sukses
            </span>
          </Navbar.Brand>

          <Nav className="ms-auto" role="navigation" aria-label="Navigasi utama">
            <Nav.Item>
                <Nav.Link
                  onClick={() => handleClick("register")}
                  className="d-flex align-items-center text-white pbs-nav-link"
                  role="button"
                  tabIndex={0}
                  aria-label="Daftar akun baru"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleClick("register");
                    }
                  }}
                >
                <FaSignInAlt className="me-1" aria-hidden="true" />
                <span className="d-none d-sm-inline">Daftar</span>
              </Nav.Link>
            </Nav.Item>
          </Nav>
        </Container>
      </Navbar>

      {/* Main: gradient background, fills remaining space */}
      <main
        className="pbs-login-main flex-fill d-flex align-items-center"
        role="main"
      >
        <Container fluid="lg">
          <Row className="g-5 align-items-stretch justify-content-center">
            {/* Left column: Info / Benefits (desktop only) */}
            <Col lg={6} className="d-none d-lg-flex">
              <section
                className="pbs-login-left h-100"
                aria-label="Informasi produk"
              >
                <div className="mosque-overlay" aria-hidden="true" />
                <div className="pbs-login-info-wrap">
                  <div className="mb-4">
                    <span className="badge rounded-pill bg-success text-white px-3 py-2 mb-3 pbs-login-badge">
                      PAGUYUBAN USAHA
                    </span>
                    <h1 className="display-5 fw-bold text-white mb-3 pbs-login-title">
                      Selamat Datang
                      <br />
                      di Panel
                      <br />
                      <span className="pbs-text-highlight">Backoffice</span>
                    </h1>
                      <p className="text-white pbs-login-desc">
                      Panel administrasi untuk mengelola usaha, memantau
                      simpanan, dan memproses layanan pembiayaan syariah.
                      Bersama membangun ekonomi yang lebih berkah.
                    </p>
                  </div>

                  <div className="d-flex flex-column gap-4 mb-5">
                    {BENEFITS.map((item) => (
                      <div
                        key={item.title}
                        className="d-flex align-items-start gap-3"
                      >
                        <div className="d-flex align-items-center justify-content-center rounded-3 pbs-benefit-icon-container">
                          {item.icon}
                        </div>
                        <div>
                          <h2 className="text-white fw-bold mb-1 fs-6">
                            {item.title}
                          </h2>
                          <small className="text-white-50 d-block">
                            {item.desc}
                          </small>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pbs-support-card d-flex align-items-center gap-3 p-4 rounded-4 border border-white border-opacity-10">
                    <div className="bg-success bg-opacity-20 p-2 rounded-circle d-flex align-items-center justify-content-center pbs-support-icon-container">
                      <FaHeadset
                        className="pbs-support-icon text-success"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <small className="d-block text-light">Dukungan Teknis?</small>
                      <span className="text-white fw-bold small">
                        Hubungi IT Support PUS
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </Col>

            {/* Right column: Login Form */}
            <Col
              lg={6}
              md={10}
              xs={12}
              className="d-flex flex-column justify-content-center"
            >
              <div className="w-100 pbs-login-card-anim" data-testid="login-card-wrapper">
                <Card
                  className="pbs-login-card w-100 border-0 shadow-lg"
                  data-testid="login-card"
                >
                  <div className="pbs-login-card-body p-4 p-md-5">
                    <div className="text-center mb-4" data-testid="login-header">
                      <div className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle pbs-card-icon-container">
                        <FaSignInAlt size={30} aria-hidden="true" />
                      </div>
                      <h3 className="fw-bold mb-1 pbs-card-title">Masuk</h3>
                      <p className="text-muted small pbs-card-subtitle">
                        Masukkan kredensial Anda
                      </p>
                    </div>

                    {error && (
                      <div
                        ref={errorAlertRef}
                        tabIndex={-1}
                        className="alert alert-danger mb-4 p-3 d-flex align-items-center gap-3 border-0 rounded-4 pbs-login-error-alert pbs-error-anim"
                        role="alert"
                        aria-live="assertive"
                        data-testid="login-error"
                      >
                        <div className="bg-danger bg-opacity-10 p-2 rounded-circle d-flex align-items-center justify-content-center pbs-login-error-icon-wrap">
                          <FaExclamationCircle className="fw-bold" aria-hidden="true" />
                        </div>
                        <span className="small fw-semibold">{error}</span>
                      </div>
                    )}

                    <Form
                      onSubmit={handleSubmit}
                      noValidate
                      autoComplete="off"
                      data-testid="login-form"
                    >
                      <Row className="g-4">
                        <Col md={12}>
                          <FormLabel
                            htmlFor="login-email"
                            className="pbs-form-label"
                          >
                            Email atau Nomor HP
                          </FormLabel>
                          <InputGroup className="pbs-input-group" data-testid="email-input-group">
                            <InputGroup.Text
                              className="pbs-input-group-text"
                              aria-hidden="true"
                            >
                              <FaUser aria-hidden="true" />
                            </InputGroup.Text>
                            <FormControl
                              ref={emailRef}
                              id="login-email"
                              name="email"
                              type="text"
                              value={formData.email}
                              onChange={handleChange}
                              onBlur={handleEmailBlur}
                              onKeyPress={(e) => {
                                // Hanya izinkan karakter yang valid untuk email/HP
                                if (
                                  e.key !== "Backspace" &&
                                  e.key !== "Tab" &&
                                  !/^[\w@._+-\d]$/.test(e.key) &&
                                  e.key !== "@"
                                ) {
                                  e.preventDefault();
                                }
                              }}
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
                            />
                            <FormControl.Feedback
                              type="invalid"
                              id="login-email-error"
                              className="pbs-form-feedback"
                              data-testid="email-error"
                            >
                              {errors.email}
                            </FormControl.Feedback>
                          </InputGroup>
                          <FormText className="pbs-form-text" id="login-email-help">
                            Gunakan email atau nomor HP yang terdaftar.
                          </FormText>
                        </Col>

                        <Col md={12}>
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <FormLabel
                              htmlFor="login-password"
                              className="mb-0 pbs-form-label"
                            >
                              Password
                            </FormLabel>
                          </div>
                          <InputGroup className="pbs-input-group" data-testid="password-input-group">
                            <InputGroup.Text
                              className="pbs-input-group-text"
                              aria-hidden="true"
                            >
                              <FaLock aria-hidden="true" />
                            </InputGroup.Text>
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
                            />
                            <Button
                              type="button"
                              variant="light"
                              className="pbs-password-eye-btn border border-start-0"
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
                                <FaEyeSlash size={20} aria-hidden="true" />
                              ) : (
                                <FaEye size={20} aria-hidden="true" />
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
                          </InputGroup>
                          <FormText className="pbs-form-text" id="login-password-help">
                            Jangan bagikan password Anda.
                          </FormText>
                        </Col>

                        <Col md={12} className="mt-2 pt-2">
                          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start gap-2 mb-3">
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="checkbox"
                                id="login-remember"
                                name="remember"
                                checked={formData.remember}
                                onChange={handleChange}
                                disabled={loading}
                                className="form-check-input pbs-remember-checkbox"
                                data-testid="remember-checkbox"
                              />
                              <label
                                htmlFor="login-remember"
                                className="form-check-label small mb-0 pbs-remember-label"
                              >
                                Ingat saya
                              </label>
                            </div>
                            <div className="text-end text-sm-start">
                              <Link
                                to="/forgot"
                                className="text-decoration-none small pbs-forgot-link"
                                data-testid="forgot-link"
                              >
                                Lupa Sandi?
                              </Link>
                            </div>
                          </div>

                          <div className="mb-3 small text-center pbs-register-prompt">
                            <span className="text-muted">Belum punya akun?</span>{" "}
                            <Link
                              to="/register"
                              className="fw-bold text-decoration-none pbs-register-link"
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
                            className="pbs-submit-btn w-100 py-3 rounded-3"
                            data-testid="submit-btn"
                          >
                            {loading ? (
                              <>
                                <Spinner
                                  as="span"
                                  animation="border"
                                  size="sm"
                                  role="status"
                                  aria-hidden="true"
                                  className="me-2"
                                />
                                <span aria-live="polite">Masuk...</span>
                              </>
                            ) : (
                              <>
                                Masuk ke Dashboard{" "}
                                <FaArrowRight
                                  size={14}
                                  className="ms-1"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                          </Button>
                        </Col>
                      </Row>
                    </Form>
                  </div>
                </Card>
              </div>
            </Col>
          </Row>
        </Container>
      </main>

      {/* Sticky footer */}
      <footer
        className="pbs-login-footer mt-auto py-3"
        role="contentinfo"
        data-testid="login-footer"
      >
        <Container>
          <Row className="align-items-center">
            <Col xs={12} md={6} className="text-center text-md-start mb-2 mb-md-0">
              <small className="fw-bold pbs-footer-brand">
                Paguyuban Usaha Sukses © {new Date().getFullYear()}
              </small>
            </Col>
            <Col xs={12} md={6} className="text-center text-md-end">
              <small className="fw-bold pbs-footer-powered">
                Powered by Manova
              </small>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
};

export default LoginScreen;