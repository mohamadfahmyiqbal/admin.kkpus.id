/**
 * Token routing HALAMAN — BUKAN token autentikasi.
 * Base64 JSON tanpa tanda tangan (alg: "none"): isinya termodifikasi-able
 * dan bukan batas keamanan. Auth asli lewat HttpOnly cookie + server RBAC.
 * Jangan dipakai untuk keputusan otorisasi.
 */
export const encodePageToken = (payload, options = {}) => {
  try {
    const data = {
      ...payload,
      _v: "1.0",
      _ts: Date.now(),
      _exp: options.expiresIn ? Date.now() + options.expiresIn : Date.now() + 1440 * 60 * 1000,
      _src: options.source || "encode",
    };

    const encode = (obj) => {
      const json = JSON.stringify(obj);
      return btoa(encodeURIComponent(json))
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
    };

    const header = { alg: "none", typ: "JWT", ver: "1.0" };
    return `${encode(header)}.${encode(data)}.`;
  } catch (err) {
    /* console.error: "encodePageToken Error:", err */
    return "";
  }
};

/**
 * Decode token routing HALAMAN untuk memilih halaman di EncryptedPage.
 * Hanya membaca `page`; BUKAN verifikasi autentikasi.
 */
export const decodePageToken = (token) => {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    let base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4;
    if (pad) {
      base64 += "=".repeat(4 - pad);
    }
    const decoded = atob(base64);
    const obj = JSON.parse(decodeURIComponent(decoded));
    // Enforce expiry: reject expired or malformed tokens.
    const exp = Number(obj?._exp);
    if (!Number.isFinite(exp) || Date.now() > exp) return null;
    return obj;
  } catch (err) {
    /* console.warn: "Token decode failed:", err.message */
    return null;
  }
};

export const formatRupiah = (value) => {
  if (!value) return "Rp 0";
  const num = parseInt(value, 10);
  if (isNaN(num)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
};

/**
 * Path yang dipakai untuk mengambil dokumen terproteksi lewat axios.
 * `api` (src/utils/api/common.js) memakai baseURL `<origin>/api` dan
 * menyisipkan header Authorization, jadi nilai yang dikembalikan harus
 * relatif terhadap baseURL tersebut.
 *
 *   "uploads/anggota/x.jpg" -> "/files/uploads/anggota/x.jpg"
 *   -> GET <origin>/api/files/uploads/anggota/x.jpg  (butuh Bearer token)
 *
 * URL absolut (http/https), data:, dan blob: diteruskan apa adanya karena
 * tidak perlu diambil lewat API.
 */
export const toProtectedFileRequestPath = (path) => {
  if (!path) return "";
  const clean = String(path).replace(/\\/g, "/");
  if (/^(https?:|data:|blob:)/i.test(clean)) return clean;
  return `/files/${clean.replace(/^\/+/, "")}`;
};

export const SVG_FALLBACK_IMAGE =
  "data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22400%22%20height%3D%22300%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20300%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22400%22%20height%3D%22300%22%20fill%3D%22%23f1f5f9%22%2F%3E%3Ctext%20x%3D%2250%25%22%20y%3D%2250%25%22%20dominant-baseline%3D%22middle%22%20text-anchor%3D%22middle%22%20font-family%3D%22sans-serif%22%20font-size%3D%2216%22%20fill%3D%22%2394a3b8%22%3EDokumen%20Tidak%20Ditemukan%3C%2Ftext%3E%3C%2Fsvg%3E";

/**
 * Batas ukuran file impor Excel (byte). SAMAKAN dengan `multer({ limits: { fileSize } })`
 * di backend (routes/*.js) — bila backend berubah, ubah di sini juga.
 */
export const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validasi file impor Excel di sisi klien agar pengguna mendapat umpan balik dini
 * (tanpa menunggu unggahan). Validasi sebenarnya tetap dilakukan server.
 *
 * @param {File} file
 * @returns {string} pesan error, atau "" bila valid.
 */
export const validateImportFile = (file) => {
  if (!file) return "Pilih file Excel terlebih dahulu.";
  const validTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  const name = (file.name || "").toLowerCase();
  const isExcel = validTypes.includes(file.type) || name.endsWith(".xlsx") || name.endsWith(".xls");
  if (!isExcel) return "Harap pilih file Excel yang valid (.xlsx atau .xls)";
  if (file.size > MAX_IMPORT_FILE_BYTES) return "Ukuran file terlalu besar (maks. 5MB).";
  return "";
};

/**
 * Masking data sensitif (NIK, telepon, email) untuk mencegah
 * paparan di layar non-produksi atau layar yang terlihat orang lain.
 * ISO 27001:2022 Annex A.8.10 — Informasi Pribadi
 *
 * @param {string|null|undefined} value — nilai asli
 * @param {object} [opts]
 * @param {number} [opts.visibleChars=4] — karakter yang tetap terlihat di akhir
 * @param {string} [opts.maskChar='*'] — karakter pengganti
 * @returns {string} nilai ter-mask
 */
export const maskSensitiveData = (value, { visibleChars = 4, maskChar = '*' } = {}) => {
  if (!value || value === '-') return '-';
  const str = String(value).replace(/\s+/g, '');
  if (str.length <= visibleChars) return str;
  const visible = str.slice(-visibleChars);
  return `${maskChar.repeat(str.length - visibleChars)}${visible}`;
};

export default {
  encodePageToken,
  decodePageToken,
  formatRupiah,
  toProtectedFileRequestPath,
  SVG_FALLBACK_IMAGE,
  MAX_IMPORT_FILE_BYTES,
  validateImportFile,
  maskSensitiveData,
};
