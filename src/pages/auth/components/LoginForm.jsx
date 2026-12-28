import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import {
  Form,
  Button,
  FormControl,
  FormLabel,
  FormText,
  Card,
} from "react-bootstrap";
import {
  FaEye,
  FaEyeSlash,
  FaExclamationCircle,
  FaSignInAlt,
  FaArrowRight,
} from "react-icons/fa";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { encodePageToken } from "../../../utils/helpers";
import UAnggota from "../../../utils/api/UAnggota";
import { markLoginTime } from "../../../utils/api/common";
import { useNotification } from "../../../context/NotificationContext";
import "../LoginScreen.css";

/**
 * LoginForm — the right-column login card
 * Matches Stitch reference design (admin.kkpus.id)
 * Uses react-hook-form + zod for type-safe validation
 */
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email atau Nomor HP wajib diisi")
    .transform((v) => v.trim())
    .refine(
      (val) => val.length > 0,
      { message: "Format email atau nomor HP tidak valid" }
    ),
  password: z.string().min(1, "Password wajib diisi"),
  remember: z.boolean().optional().default(false),
});

const LoginForm = () => {
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), mode: "onBlur" });

  const navigate = useNavigate();
  const alertRef = useRef(null);
  const { success: notifySuccess, error: notifyError } = useNotification();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(null);

  // Focus email on mount
  useEffect(() => {
    setFocus("email");
  }, [setFocus]);

  const isFormValid = useMemo(
    () => !errors.email && !errors.password,
    [errors.email, errors.password],
  );

  const togglePassword = useCallback(() => {
    setShowPassword((s) => !s);
  }, []);

  const onLogin = useCallback(
    async (data) => {
      setServerError(null);
      try {
        const res = await UAnggota.login({
          emailHp: data.email.trim(),
          password: data.password,
          remember: data.remember,
        });
        if (res.data?.success) {
          // Simpan sesi: ProtectedRoute (EncryptedPage) butuh localStorage userData;
          // tanpa ini login langsung dipantulkan ke "/" -> splash.
          const user = res.data?.data?.user;
          if (user) {
            // Persist only the minimum UI-needed fields — never PII/roles.
            const uiUser = {
              id: user.id,
              full_name: user.full_name ?? user.name ?? user.username,
              email: user.email,
            };
            localStorage.setItem("userData", JSON.stringify(uiUser));
          }
          markLoginTime();
          window.dispatchEvent(new Event("storage_sync"));
          notifySuccess("Berhasil login");
          navigate(`/${encodePageToken({ page: "dashboard" })}`);
        } else {
          notifyError("Kredensial tidak valid");
        }
      } catch (err) {
        const msg =
          err?.response?.data?.message || "Terjadi kesalahan jaringan";
        setServerError(msg);
        notifyError(msg);
      }
    },
    [navigate, notifySuccess, notifyError]
  );

  return (
    <div
      className="pbs-login-card-wrapper w-100 pbs-login-card-anim order-1 order-md-2"
      data-testid="login-card-wrapper"
    >
      <Card className="pbs-glass-card w-100" data-testid="login-card">
        <div className="pbs-login-card-body">
          <div className="text-center mb-4" data-testid="login-header">
            <div className="pbs-card-icon-container">
              <FaSignInAlt size={24} aria-hidden="true" />
            </div>
            <h3 className="pbs-card-title">Masuk</h3>
            <p className="pbs-card-subtitle">Masukkan kredensial Anda</p>
          </div>

          {serverError && (
            <div
              ref={alertRef}
              tabIndex={-1}
              className="pbs-login-error-alert"
              role="alert"
              aria-live="assertive"
              data-testid="login-error"
            >
              <div className="pbs-login-error-icon-wrap">
                <FaExclamationCircle className="fw-bold" aria-hidden="true" />
              </div>
              <span className="small fw-semibold" style={{ color: "#b91c1c" }}>
                {serverError}
              </span>
            </div>
          )}

          <Form
            onSubmit={handleSubmit(onLogin)}
            noValidate
            data-testid="login-form"
            className="d-flex flex-column gap-4"
          >
            <div>
              <FormLabel htmlFor="login-email" className="pbs-form-label">
                Email atau Nomor HP
              </FormLabel>
              <div className="pbs-input-wrapper">
                <span className="material-symbols-outlined pbs-input-icon" aria-hidden="true">
                  mail
                </span>
                <FormControl
                  id="login-email"
                  type="text"
                  placeholder="pengguna@koperasi.com atau 0812xxxx"
                  isInvalid={!!errors.email}
                  disabled={isSubmitting}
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
                  {...register("email")}
                />
                <FormControl.Feedback
                  type="invalid"
                  id="login-email-error"
                  className="pbs-form-feedback"
                  data-testid="email-error"
                >
                  {errors.email?.message}
                </FormControl.Feedback>
              </div>
              <FormText className="pbs-form-text" id="login-email-help">
                Gunakan email atau nomor HP yang terdaftar.
              </FormText>
            </div>

            <div>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <FormLabel htmlFor="login-password" className="mb-0 pbs-form-label">
                  Password
                </FormLabel>
              </div>
              <div className="pbs-input-wrapper">
                <span className="material-symbols-outlined pbs-input-icon" aria-hidden="true">
                  lock
                </span>
                <FormControl
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  isInvalid={!!errors.password}
                  disabled={isSubmitting}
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
                  {...register("password")}
                />
                <Button
                  type="button"
                  className="pbs-password-eye-btn"
                  onClick={togglePassword}
                  disabled={isSubmitting}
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
                  {errors.password?.message}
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
                className="pbs-remember-checkbox"
                data-testid="remember-checkbox"
                disabled={isSubmitting}
                {...register("remember")}
              />
              <label className="pbs-remember-label" htmlFor="login-remember">
                Ingat saya
              </label>
              <Link
                to="/forgot"
                className="pbs-forgot-link ms-auto"
                data-testid="forgot-link"
              >
                Lupa Sandi?
              </Link>
            </div>

            <Button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              aria-busy={isSubmitting}
              className="pbs-submit-btn w-full py-2.5 px-5 bg-primary text-on-primary font-body-md text-body-md rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary active:scale-[0.99]"
              data-testid="submit-btn"
            >
              {isSubmitting ? (
                <>
                  <span className="pbs-spinner" aria-hidden="true" />
                  <span>Masuk...</span>
                </>
              ) : (
                <>
                  Masuk ke Dashboard
                  <FaArrowRight size={14} className="ms-1" aria-hidden="true" />
                </>
              )}
            </Button>
          </Form>
        </div>
      </Card>
    </div>
  );
};

export default LoginForm;
