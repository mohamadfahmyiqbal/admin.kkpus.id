import { useState, useRef, useCallback, useEffect } from "react";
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
import Swal from "sweetalert2";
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

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(null);

  // Focus email on mount
  useEffect(() => {
    setFocus("email");
  }, [setFocus]);

  // Fokus otomatis ke field error pertama saat validasi gagal
  useEffect(() => {
    const firstError = Object.keys(errors).find((key) => errors[key]);
    if (firstError) {
      const input = document.getElementById(`login-${firstError}`);
      if (input && !input.disabled && document.activeElement !== input) {
        input.focus({ preventScroll: false });
      }
    }
  }, [errors]);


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
          Swal.fire({
            icon: "success",
            title: "Berhasil login",
            text: "Mengalihkan ke dashboard...",
            timer: 1200,
            showConfirmButton: false,
            timerProgressBar: true,
          }).then(() => {
            navigate(`/${encodePageToken({ page: "dashboard" })}`);
          });
        } else {
          Swal.fire({
            icon: "error",
            title: "Gagal login",
            text: "Kredensial tidak valid",
            confirmButtonColor: "#059669",
          });
        }
      } catch (err) {
        const msg =
          err?.response?.data?.message || "Terjadi kesalahan jaringan";
        setServerError(msg);
      }
    },
    [navigate]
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
            <h2 className="pbs-card-title">Masuk</h2>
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
              <span className="small fw-semibold">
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
                  aria-live="polite"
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
                  aria-live="polite"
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
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="pbs-submit-btn"
              variant=""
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
