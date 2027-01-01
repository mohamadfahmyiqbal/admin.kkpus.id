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
 * WCAG 2.2 AA: proper labels, 44px touch targets, focus states
 */
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email atau Nomor HP wajib diisi")
    .email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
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

  // Abort controller for API request cancellation on unmount
  const abortController = useRef(new AbortController());

  // Focus email on mount
  useEffect(() => {
    setFocus("email");
  }, []);

  // Fokus auto ke field error pertama saat validasi gagal
  useEffect(() => {
    if (errors.email || errors.password) {
      setFocus(Object.keys(errors)[0]);
    }
  }, [errors]);

  // Cancel in-flight API request on unmount
  useEffect(() => {
    return () => {
      abortController.current.abort();
    };
  }, []);

  const togglePassword = useCallback(() => {
    setShowPassword((s) => !s);
  }, []);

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
          data.emailHp,
          data.password,
          data.remember,
          { signal: currentAbort.signal }
        );
        if (response.success) {
          markLoginTime();
          const { id, full_name, email } = response.user;
          const userData = { id, full_name, email };
          localStorage.setItem("userData", JSON.stringify(userData));
          window.dispatchEvent(new Event("storage_sync"));
          Swal.fire({
            title: "Berhasil!",
            text: "Login berhasil",
            icon: "success",
            confirmButtonText: "OK",
            timer: 1200,
            timerProgressBar: true,
            willOpen: () => {
              const swalContainer = document.querySelector(".swal2-container");
              if (swalContainer) {
                swalContainer.setAttribute("role", "alert");
              }
            },
          });
        } else {
          setServerError(response.error || "Login gagal");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          setServerError("Terjadi kesalahan saat login");
        }
      }
    },
    [navigate]
  );

  return (
    <div className="pbs-login-form">
      <form role="form" onSubmit={handleSubmit((data) => onLogin(data))}>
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
          <Envelope className="pbs-input-icon" aria-hidden="true" />
          <label className="pbs-form-label" htmlFor="login-email">
            Alamat Email atau Nomor HP
          </label>
          <input
            type="email"
            id="login-email"
            aria-label="Alamat email atau nomor HP"
            placeholder="Alamat email atau nomor HP"
            aria-describedby="email-helptext"
            {...register("email")}
            required
          />
          <p id="email-helptext" className="pbs-form-text">
            Masukkan alamat email atau nomor HP Anda
          </p>
          {errors.email && (
            <p className="pbs-form-feedback" role="alert" aria-live="polite">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="pbs-input-group">
          <Lock className="pbs-input-icon" aria-hidden="true" />
          <label className="pbs-form-label" htmlFor="login-password">
            Kata Sandi
          </label>
          <input
            type={showPassword ? "text" : "password"}
            id="login-password"
            aria-label="Kata sandi"
            placeholder="Kata sandi"
            aria-describedby="password-helptext"
            {...register("password")}
            required
          />
          <button
            type="button"
            className="pbs-password-eye-btn"
            onClick={togglePassword}
            aria-label={togglePasswordAriaLabel}
            aria-pressed={!showPassword}
          >
            {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
          </button>
          <p id="password-helptext" className="pbs-form-text">
            minimal 6 karakter
          </p>
          {errors.password && (
            <p className="pbs-form-feedback" role="alert" aria-live="polite">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="pbs-remember-row">
          <input
            type="checkbox"
            id="remember"
            {...register("remember")}
            aria-describedby="remember-helptext"
          />
          <label className="pbs-remember-label" htmlFor="remember">
            Ingat saya
          </label>
          <p id="remember-helptext" className="pbs-form-text">
            Simpan status login di browser ini
          </p>
        </div>

        <button
          type="submit"
          className="pbs-login-submit-btn"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          aria-label={isSubmitting ? "Sedang memproses login" : "Masuk"}
        >
          {isSubmitting ? (
            <>
              <span className="pbs-spinner-small" aria-hidden="true" />
              <span>Masuk</span>
            </>
          ) : (
            <span>Masuk</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
