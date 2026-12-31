import { useState, useRef, useCallback, useEffect } from "react";

import {
  FaEye,
  FaEyeSlash,
  FaExclamationCircle,
  FaSignInAlt,
  FaArrowRight,
} from "react-icons/fa";
import { Envelope, Lock } from "phosphor-react";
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
      <div className="pbs-glass-card w-100 rounded-xl bg-white border border-neutral-200 shadow-sm" data-testid="login-card">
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
                  <FaExclamationCircle className="font-bold" aria-hidden="true" />
                </div>
                <span className="text-sm font-semibold">
                  {serverError}
                </span>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onLogin)}
            noValidate
            data-testid="login-form"
            className="flex flex-col gap-4"
          >
            <div>
              <label htmlFor="login-email" className="pbs-form-label block">
                Email atau Nomor HP
              </label>
              <div className="pbs-input-wrapper">
                <Envelope className="pbs-input-icon" weight="regular" size={20} aria-hidden="true" />
                <input
                  id="login-email"
                  type="text"
                  placeholder="pengguna@koperasi.com atau 0812xxxx"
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
                  className={`pbs-email-control w-full px-3 py-2.5 rounded-md border focus:ring-2 ${
                    errors.email
                      ? "border-red-500 focus:ring-red-500"
                      : "border-neutral-300 focus:ring-emerald-500 focus:border-emerald-500"
                  }`}
                  {...register("email")}
                />
                {errors.email ? (
                  <div
                    id="login-email-error"
                    className="pbs-form-feedback mt-1 text-xs text-red-600"
                    data-testid="email-error"
                    role="alert"
                    aria-live="polite"
                  >
                    {errors.email?.message}
                  </div>
                ) : null}
              </div>
              <p className="pbs-form-text text-xs text-neutral-500" id="login-email-help">
                Gunakan email atau nomor HP yang terdaftar.
              </p>
            </div>

            <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="login-password" className="pbs-form-label block">
                    Password
                  </label>
                </div>
              <div className="pbs-input-wrapper">
                <Lock className="pbs-input-icon" weight="regular" size={20} aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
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
                  className={`pbs-password-control w-full px-3 py-2.5 rounded-md border focus:ring-2 pr-10 ${
                    errors.password
                      ? "border-red-500 focus:ring-red-500"
                      : "border-neutral-300 focus:ring-emerald-500 focus:border-emerald-500"
                  }`}
                  {...register("password")}
                />
                <button
                  type="button"
                  className="pbs-password-eye-btn absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-neutral-500 hover:text-neutral-700 rounded-md focus:outline-none"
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
                </button>
                {errors.password ? (
                  <div
                    id="login-password-error"
                    className="pbs-form-feedback mt-1 text-xs text-red-600"
                    data-testid="password-error"
                    role="alert"
                    aria-live="polite"
                  >
                    {errors.password?.message}
                  </div>
                ) : null}
              </div>
              <p className="pbs-form-text text-xs text-neutral-500" id="login-password-help">
                Jangan bagikan password Anda.
              </p>
            </div>

              <div className="pbs-remember-row">
                <input
                  type="checkbox"
                  id="login-remember"
                  className="pbs-remember-checkbox h-4 w-4 rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500"
                  data-testid="remember-checkbox"
                  disabled={isSubmitting}
                  {...register("remember")}
                />
                <label className="pbs-remember-label" htmlFor="login-remember">
                  Ingat saya
                </label>
                <Link
                  to="/forgot"
                  className="pbs-forgot-link ml-auto"
                  data-testid="forgot-link"
                >
                  Lupa Sandi?
                </Link>
              </div>

            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="pbs-submit-btn w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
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
                  <FaArrowRight size={14} className="ml-1" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
