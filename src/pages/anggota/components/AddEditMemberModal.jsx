import { useState, useCallback, useEffect, memo } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { Plus, Pencil } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../../utils/api/common";

const MEMBER_TYPES = ["Reguler", "Luar Biasa", "Honorer"];
const GENDERS = ["Laki-laki", "Perempuan"];

const AddEditMemberModal = ({
  show,
  onHide,
  mode = "create",
  member,
  onSuccess,
}) => {
  const [form, setForm] = useState({
    member_no: "",
    full_name: "",
    email: "",
    phone_number: "",
    member_type: "Reguler",
    gender: "",
    date_of_brith: "",
    join_date: "",
    nik_ktp: "",
    address: "",
    status: "Aktif",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const resetForm = useCallback(() => {
    setErrors({});
    setServerError("");
    setForm({
      member_no: "",
      full_name: "",
      email: "",
      phone_number: "",
      member_type: "Reguler",
      gender: "",
      date_of_brith: "",
      join_date: "",
      nik_ktp: "",
      address: "",
      status: "Aktif",
      status_id: "",
      province_id: "",
      city_id: "",
      district_id: "",
      subdistrict_id: "",
      rt: "",
      rw: "",
      ktp_photo_path: "",
      selfie_photo_path: "",
      profile_photo_path: "",
    });
  }, []);

  useEffect(() => {
    if (mode === "edit" && member && show) {
      setForm({
        member_no: member.member_no || "",
        full_name: member.full_name || "",
        email: member.email || "",
        phone_number: member.phone_number || "",
        member_type: member.member_type || "Reguler",
        gender: member.gender || "",
        date_of_brith: member.date_of_brith || "",
        join_date: member.join_date || "",
        nik_ktp: member.nik_ktp || "",
        address: member.address || "",
        status: member.status || "Aktif",
        status_id: member.status_id || "",
        province_id: member.province_id || "",
        city_id: member.city_id || "",
        district_id: member.district_id || "",
        subdistrict_id: member.subdistrict_id || "",
        rt: member.rt || "",
        rw: member.rw || "",
        ktp_photo_path: member.ktp_photo_path || "",
        selfie_photo_path: member.selfie_photo_path || "",
        profile_photo_path: member.profile_photo_path || "",
      });
      setErrors({});
      setServerError("");
    } else if (mode === "create" && show) {
      resetForm();
    }
  }, [mode, member, show, resetForm]);

  const handleChange = (name, value) => {
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = useCallback(() => {
    const next = {};
    if (!form.member_no.trim())
      next.member_no = "No. Anggota / NIK wajib diisi.";
    if (!form.full_name.trim()) next.full_name = "Nama Lengkap wajib diisi.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [form]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError("");
    try {
      const normalizedDateOfBrith =
        !form.date_of_brith || form.date_of_brith === "Invalid date"
          ? null
          : form.date_of_brith;
      const normalizedJoinDate =
        !form.join_date || form.join_date === "Invalid date"
          ? null
          : form.join_date;
      const payload = {
        ...form,
        date_of_brith: normalizedDateOfBrith,
        join_date: normalizedJoinDate,
      };
      if (mode === "edit") {
        await api.put(`/anggota/${member.member_id}`, payload);
      } else {
        await api.post("/anggota", payload);
      }
      Swal.fire(
        mode === "edit" ? "Berhasil!" : "Ditambahkan!",
        mode === "edit"
          ? "Data anggota berhasil diperbarui."
          : "Anggota berhasil ditambahkan.",
        "success",
      );
      onSuccess?.();
      onHide();
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Gagal menyimpan data anggota.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const field = (id, label, type, opts = {}) => {
    const err = errors[id];
    return (
      <div key={id} className="mb-3">
        <label
          htmlFor={id}
          className="block text-xs font-bold text-neutral-900 mb-1"
        >
          {label}
          {opts.required && <span className="text-red-500"> *</span>}
        </label>
        <input
          id={id}
          type={type}
          placeholder={opts.placeholder || ""}
          value={form[id] || ""}
          onChange={(e) => handleChange(id, e.target.value)}
          className={`w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 outline-none transition-colors ${
            err
              ? "border-red-500 focus:ring-red-500"
              : "border-neutral-300 dark:border-neutral-600 focus:ring-navy-500"
          } bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100`}
          aria-invalid={err ? "true" : undefined}
          aria-describedby={err ? `${id}-feedback` : undefined}
        />
        {err && (
          <div id={`${id}-feedback`} className="mt-1 text-xs text-red-500">
            {err}
          </div>
        )}
      </div>
    );
  };

  const selectField = (id, label, options, opts = {}) => {
    const err = errors[id];
    return (
      <div key={id} className="mb-3">
        <label
          htmlFor={id}
          className="block text-xs font-bold text-neutral-900 mb-1"
        >
          {label}
          {opts.required && <span className="text-red-500"> *</span>}
        </label>
        <select
          id={id}
          value={form[id]}
          onChange={(e) => handleChange(id, e.target.value)}
          className={`w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 outline-none transition-colors ${
            err
              ? "border-red-500 focus:ring-red-500"
              : "border-neutral-300 dark:border-neutral-600 focus:ring-navy-500"
          } bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100`}
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        {err && (
          <div id={`${id}-feedback`} className="mt-1 text-xs text-red-500">
            {err}
          </div>
        )}
      </div>
    );
  };

  const textareaField = (id, label, rows = 3, opts = {}) => {
    const err = errors[id];
    return (
      <div key={id} className="mb-3">
        <label
          htmlFor={id}
          className="block text-xs font-bold text-neutral-900 mb-1"
        >
          {label}
          {opts.required && <span className="text-red-500"> *</span>}
        </label>
        <textarea
          id={id}
          rows={rows}
          placeholder={opts.placeholder || ""}
          value={form[id] || ""}
          onChange={(e) => handleChange(id, e.target.value)}
          className={`w-full px-3 py-2 text-sm rounded-lg border focus:ring-2 outline-none transition-colors ${
            err
              ? "border-red-500 focus:ring-red-500"
              : "border-neutral-300 dark:border-neutral-600 focus:ring-navy-500"
          } bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100`}
          aria-invalid={err ? "true" : undefined}
          aria-describedby={err ? `${id}-feedback` : undefined}
        />
        {err && (
          <div id={`${id}-feedback`} className="mt-1 text-xs text-red-500">
            {err}
          </div>
        )}
      </div>
    );
  };

  return (
    <TailwindModal show={show} onHide={onHide}>
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 rounded-t-xl">
          <div className="flex items-center gap-2">
            {mode === "edit" ? (
              <Pencil
                size={24}
                weight="bold"
                className="text-navy-500"
                aria-hidden="true"
              />
            ) : (
              <Plus size={24} weight="bold" className="text-navy-500" aria-hidden="true" />
            )}
            <h2 className="font-bold text-neutral-900">
              {mode === "edit" ? "Edit Anggota" : "Tambah Anggota"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onHide}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Tutup"
          >
            &times;
          </button>
        </div>

        <div className="p-4 pb-4 flex-1 overflow-y-auto">
          {serverError && (
            <div className="mb-3 p-2 text-xs rounded-lg bg-red-50 border border-red-200 text-red-700">
              {serverError}
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {field("member_no", "No. Anggota / NIK", "text", {
              placeholder: "Masukkan No. Anggota / NIK",
              required: true,
            })}
            {field("full_name", "Nama Lengkap", "text", {
              placeholder: "Masukkan nama lengkap",
              required: true,
            })}
            {field("email", "Email", "email", { placeholder: "email@contoh.com" })}
            {field("phone_number", "No. HP / Telepon", "tel", {
              placeholder: "081234567890",
            })}
            {selectField("member_type", "Jenis Anggota", MEMBER_TYPES)}
            {selectField("gender", "Jenis Kelamin", [
              "",
              ...GENDERS,
            ])}
            {field("date_of_brith", "Tanggal Lahir", "date")}
            {field("join_date", "Tanggal Bergabung", "date")}
            {field("nik_ktp", "NIK KTP", "text", { placeholder: "NIK KTP" })}
            <div className="md:col-span-2">
              {textareaField("address", "Alamat", 3, { placeholder: "Alamat lengkap" })}
            </div>
            {selectField("status", "Status", ["Aktif", "NonAktif"])}
            {field("status_id", "Status ID", "text", { placeholder: "Status ID" })}
            {field("province_id", "Provinsi ID", "text", { placeholder: "Provinsi ID" })}
            {field("city_id", "Kota ID", "text", { placeholder: "Kota ID" })}
            {field("district_id", "Kecamatan ID", "text", { placeholder: "Kecamatan ID" })}
            {field("subdistrict_id", "Kelurahan ID", "text", { placeholder: "Kelurahan ID" })}
            {field("rt", "RT", "text", { placeholder: "RT" })}
            {field("rw", "RW", "text", { placeholder: "RW" })}
            {field("ktp_photo_path", "Foto KTP", "text", { placeholder: "Foto KTP path" })}
            {field("selfie_photo_path", "Foto Selfie", "text", { placeholder: "Foto Selfie path" })}
            {field("profile_photo_path", "Foto Profil", "text", { placeholder: "Foto Profil path" })}
          </div>
        </div>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 flex gap-2 justify-end">
          <button
            type="button"
            onClick={onHide}
            disabled={submitting}
            className="px-4 py-2 font-semibold border rounded-lg bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50 disabled:pointer-events-none"
            aria-label={`Batal ${mode === "edit" ? "edit" : "tambah"} anggota`}
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 font-semibold rounded-lg shadow-sm bg-navy-500 text-white hover:bg-navy-600 disabled:opacity-50 disabled:pointer-events-none transition-colors flex items-center gap-2"
            aria-label={submitting ? "Menyimpan data anggota..." : `Simpan data anggota (${mode === "edit" ? "edit" : "tambah"})`}
          >
            {submitting ? "Menyimpan..." : mode === "edit" ? "Perbarui" : "Simpan"}
          </button>
        </div>
      </form>
    </TailwindModal>
  );
};

export default memo(AddEditMemberModal);