import { useState, useRef, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaEye,
  FaEyeSlash,
  FaExclamationCircle,
} from "react-icons/fa";
import { Envelope, Lock } from "phosphor-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import UAnggota from "../../../utils/api/UAnggota";
import { markLoginTime } from "../../../utils/api/common";
import { encodePageToken } from "../../../utils/helpers";
import "../LoginScreen.css";

/**
 * LoginForm — the right-column login card
 * Matches Stitch reference design (admin.kkpus.id)
 * Uses react-hook-form + zod for type-safe validation
 * WCAG 2.2 AA: proper labels, 44px touch targets, focus states
 */
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email atau Nomor HP wajib diisi")
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^\+?[0-9]{8,15}$/.test(val),
      "Format email atau nomor HP tidak valid"
    ),
  password: z.string().min(6, "Password minimal 6 karakter"),
  remember: z.boolean().optional().default(false),
});

const LoginForm = () => {
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema), mode: "onBlur", defaultValues: { email: "pengawas@kkpus.id", password: "", remember: false } });

  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(null);

  // Abort controller for API request cancellation on unmount
  const abortController = useRef(new AbortController());

  // Focus email on mount
  useEffect(() => {
    setFocus("email");
  }, [setFocus]);

  // Fokus auto ke field error pertama saat validasi gagal
  useEffect(() => {
    if (errors.email || errors.password) {
      setFocus(Object.keys(errors)[0]);
    }
  }, [errors, setFocus]);

  // Cancel in-flight API request on unmount
  useEffect(() => {
    return () => {
      abortController.current.abort();
    };
  }, []);

  const togglePassword = useCallback(() => {
    setShowPassword((s) => !s);
  }, [setShowPassword]);

  // Toggle password visibility with accessible label
  const togglePasswordAriaLabel = showPassword
    ? "Sembunyikan password"
    : "Tampilkan password";

  const onLogin = useCallback(
    async (data) => {
      const currentAbort = abortController.current;
      abortController.current = new AbortController();

      try {
        const response = await UAnggota.login(
          { emailHp: data.email },
          data.password,
          data.remember,
          { signal: currentAbort.signal }
        );
        if (response.success) {
          markLoginTime();
          setServerError(null);
          const { id, full_name, email } = response.data.user;
          const userData = { id, full_name, email };
          localStorage.setItem("userData", JSON.stringify(userData));
          window.dispatchEvent(new Event("storage_sync"));
          navigate(`/${encodePageToken({ page: "dashboard" })}`, { replace: true });
        } else {
          setServerError(response.error || "Login gagal");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setServerError("Terjadi kesalahan saat login");
        }
      }
    },
    [navigate, setServerError]
  );

  return (
    <div className="pbs-login-form" id="login-card" tabIndex={-1} data-testid="login-card">
      <form role="form" onSubmit={handleSubmit((data) => onLogin(data))}>
      <form noValidate onSubmit={handleSubmit((data) => onLogin(data))}>
        <div className="pbs-form-header">
          <h2 className="pbs-form-title">Login Masuk</h2>
          <p className="pbs-form-subtext">Silakan login untuk melanjutkan</p>
        </div>

        {serverError && (
          <div
            className="pbs-login-error-alert"
            role="alert"
            aria-live="polite"
            data-testid="server-error"
          >
            <FaExclamationCircle className="pbs-login-error-icon" size={16} aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="pbs-input-group">
          <label className="pbs-form-label" htmlFor="login-email">
            Alamat Email atau Nomor HP
          </label>
          <div className="pbs-input-field">
            <Envelope className="pbs-input-icon" aria-hidden="true" />
            <input
              type="text"
              id="login-email"
              aria-label="Alamat email atau nomor HP"
              placeholder="pengawas@kkpus.id atau 08123456789"
              aria-describedby="email-helptext"
              autoComplete="email"
              {...register("email")}
              required
              className={`pbs-email-control ${errors.email ? "is-invalid" : ""}`}
              data-testid="email-input"
              aria-invalid={!!errors.email}
            />
          </div>
          <p id="email-helptext" className="pbs-form-text">
            Masukkan alamat email atau nomor HP Anda
          </p>
          {errors.email && (
            <p className="pbs-form-feedback" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="pbs-input-group">
          <label className="pbs-form-label" htmlFor="login-password">
            Kata Sandi
          </label>
          <div className="pbs-input-field">
            <Lock className="pbs-input-icon" aria-hidden="true" />
            <input
              type={showPassword ? "text" : "password"}
              id="login-password"
              aria-label="Kata sandi"
              placeholder="Minimal 6 karakter"
              autoComplete="current-password"
              aria-describedby="password-helptext"
              {...register("password")}
              required
              className={`pbs-password-control ${errors.password ? "is-invalid" : ""}`}
              data-testid="password-input"
              aria-invalid={!!errors.password}
            />
            <button
              type="button"
              className="pbs-password-eye-btn"
              onClick={togglePassword}
              aria-label={togglePasswordAriaLabel}
              aria-pressed={showPassword}
              data-testid="password-toggle"
            >
              {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
            </button>
          </div>
          <p id="password-helptext" className="pbs-form-text">
            minimal 6 karakter
          </p>
          {errors.password && (
            <p className="pbs-form-feedback" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="pbs-remember-row">
          <input
            type="checkbox"
            id="remember"
            className="pbs-remember-checkbox"
            {...register("remember")}
            aria-describedby="remember-helptext"
          />
          <label className="pbs-remember-label" htmlFor="remember">
            Ingat saya
          </label>
          <Link
            to={`/${encodePageToken({ page: "forgot" })}`}
            className="pbs-forgot-link"
            data-testid="forgot-link"
          >
            Lupa Sandi?
          </Link>
          <p id="remember-helptext" className="pbs-form-text">
            Simpan status login di browser ini
          </p>
        </div>

        <button
          type="submit"
          className="pbs-login-submit-btn"
          data-testid="submit-btn"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting && (
            <span className="pbs-spinner-small" aria-hidden="true" />
          )}
          <span>{isSubmitting ? "Memproses…" : "Masuk"}</span>
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
