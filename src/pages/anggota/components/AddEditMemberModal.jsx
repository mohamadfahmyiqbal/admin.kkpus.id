import { useState, useCallback, useEffect, memo } from "react";
import { Modal, Button, Form, Alert } from "react-bootstrap";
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

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton className="border-0 px-4 pt-4 pb-2">
          <Modal.Title className="fw-bold fs-5 d-flex align-items-center gap-2">
            {mode === "edit" ? (
              <>
                <Pencil
                  size={24}
                  className="text-primary"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>Edit Anggota</span>
              </>
            ) : (
              <>
                <Plus
                  size={24}
                  className="text-primary"
                  weight="bold"
                  aria-hidden="true"
                />
                <span>Tambah Anggota</span>
              </>
            )}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="px-4 pb-4">
          {serverError && (
            <Alert variant="danger" className="small mb-3">
              {serverError}
            </Alert>
          )}
          <div className="row g-3">
            <div className="col-md-6">
              <Form.Label htmlFor="member_no" className="fw-bold small text-dark mb-1">
                No. Anggota / NIK <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                id="member_no"
                placeholder="Masukkan No. Anggota / NIK"
                value={form.member_no}
                onChange={(e) => handleChange("member_no", e.target.value)}
                isInvalid={!!errors.member_no}
                aria-invalid={errors.member_no ? "true" : undefined}
                aria-describedby={errors.member_no ? "member_no-feedback" : undefined}
              />
              {errors.member_no && (
                <Form.Control.Feedback type="invalid" id="member_no-feedback">
                  {errors.member_no}
                </Form.Control.Feedback>
              )}
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="full_name" className="fw-bold small text-dark mb-1">
                Nama Lengkap <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                id="full_name"
                placeholder="Masukkan nama lengkap"
                value={form.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
                isInvalid={!!errors.full_name}
                aria-invalid={errors.full_name ? "true" : undefined}
                aria-describedby={errors.full_name ? "full_name-feedback" : undefined}
              />
              {errors.full_name && (
                <Form.Control.Feedback type="invalid" id="full_name-feedback">
                  {errors.full_name}
                </Form.Control.Feedback>
              )}
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="email" className="fw-bold small text-dark mb-1">
                Email
              </Form.Label>
              <Form.Control
                type="email"
                id="email"
                placeholder="email@contoh.com"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="phone_number" className="fw-bold small text-dark mb-1">
                No. HP / Telepon
              </Form.Label>
              <Form.Control
                type="tel"
                id="phone_number"
                placeholder="081234567890"
                value={form.phone_number}
                onChange={(e) => handleChange("phone_number", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="member_type" className="fw-bold small text-dark mb-1">
                Jenis Anggota
              </Form.Label>
              <Form.Select
                id="member_type"
                value={form.member_type}
                onChange={(e) => handleChange("member_type", e.target.value)}
              >
                {MEMBER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Form.Select>
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="gender" className="fw-bold small text-dark mb-1">
                Jenis Kelamin
              </Form.Label>
              <Form.Select
                id="gender"
                value={form.gender}
                onChange={(e) => handleChange("gender", e.target.value)}
              >
                <option value="">Pilih</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Form.Select>
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="date_of_brith" className="fw-bold small text-dark mb-1">
                Tanggal Lahir
              </Form.Label>
              <Form.Control
                type="date"
                id="date_of_brith"
                value={form.date_of_brith}
                onChange={(e) => handleChange("date_of_brith", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="join_date" className="fw-bold small text-dark mb-1">
                Tanggal Bergabung
              </Form.Label>
              <Form.Control
                type="date"
                id="join_date"
                value={form.join_date}
                onChange={(e) => handleChange("join_date", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="nik_ktp" className="fw-bold small text-dark mb-1">
                NIK KTP
              </Form.Label>
              <Form.Control
                id="nik_ktp"
                placeholder="NIK KTP"
                value={form.nik_ktp}
                onChange={(e) => handleChange("nik_ktp", e.target.value)}
              />
            </div>
            <div className="col-12">
              <Form.Label htmlFor="address" className="fw-bold small text-dark mb-1">
                Alamat
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                id="address"
                placeholder="Alamat lengkap"
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="status" className="fw-bold small text-dark mb-1">
                Status
              </Form.Label>
              <Form.Select
                id="status"
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
              >
                <option value="Aktif">Aktif</option>
                <option value="NonAktif">Non Aktif</option>
              </Form.Select>
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="status_id" className="fw-bold small text-dark mb-1">
                Status ID
              </Form.Label>
              <Form.Control
                id="status_id"
                placeholder="Status ID"
                value={form.status_id}
                onChange={(e) => handleChange("status_id", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="province_id" className="fw-bold small text-dark mb-1">
                Provinsi ID
              </Form.Label>
              <Form.Control
                id="province_id"
                placeholder="Provinsi ID"
                value={form.province_id}
                onChange={(e) => handleChange("province_id", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="city_id" className="fw-bold small text-dark mb-1">
                Kota ID
              </Form.Label>
              <Form.Control
                id="city_id"
                placeholder="Kota ID"
                value={form.city_id}
                onChange={(e) => handleChange("city_id", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="district_id" className="fw-bold small text-dark mb-1">
                Kecamatan ID
              </Form.Label>
              <Form.Control
                id="district_id"
                placeholder="Kecamatan ID"
                value={form.district_id}
                onChange={(e) => handleChange("district_id", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="subdistrict_id" className="fw-bold small text-dark mb-1">
                Kelurahan ID
              </Form.Label>
              <Form.Control
                id="subdistrict_id"
                placeholder="Kelurahan ID"
                value={form.subdistrict_id}
                onChange={(e) => handleChange("subdistrict_id", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="rt" className="fw-bold small text-dark mb-1">
                RT
              </Form.Label>
              <Form.Control
                id="rt"
                placeholder="RT"
                value={form.rt}
                onChange={(e) => handleChange("rt", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="rw" className="fw-bold small text-dark mb-1">
                RW
              </Form.Label>
              <Form.Control
                id="rw"
                placeholder="RW"
                value={form.rw}
                onChange={(e) => handleChange("rw", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="ktp_photo_path" className="fw-bold small text-dark mb-1">
                Foto KTP
              </Form.Label>
              <Form.Control
                id="ktp_photo_path"
                placeholder="Foto KTP path"
                value={form.ktp_photo_path}
                onChange={(e) => handleChange("ktp_photo_path", e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="selfie_photo_path" className="fw-bold small text-dark mb-1">
                Foto Selfie
              </Form.Label>
              <Form.Control
                id="selfie_photo_path"
                placeholder="Foto Selfie path"
                value={form.selfie_photo_path}
                onChange={(e) =>
                  handleChange("selfie_photo_path", e.target.value)
                }
              />
            </div>
            <div className="col-md-6">
              <Form.Label htmlFor="profile_photo_path" className="fw-bold small text-dark mb-1">
                Foto Profil
              </Form.Label>
              <Form.Control
                id="profile_photo_path"
                placeholder="Foto Profil path"
                value={form.profile_photo_path}
                onChange={(e) =>
                  handleChange("profile_photo_path", e.target.value)
                }
              />
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="px-4 pb-3">
          <Button
            variant="outline-secondary"
            onClick={onHide}
            disabled={submitting}
            aria-label={`Batal ${mode === "edit" ? "edit" : "tambah"} anggota`}
          >
            Batal
          </Button>
          <Button
            variant="primary"
            type="submit"
            disabled={submitting}
            className="d-flex align-items-center gap-2 fw-semibold px-4 shadow-sm"
            aria-label={submitting ? "Menyimpan data anggota..." : `Simpan data anggota (${mode === "edit" ? "edit" : "tambah"})`}
          >
            {submitting
              ? "Menyimpan..."
              : mode === "edit"
                ? "Perbarui"
                : "Simpan"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default memo(AddEditMemberModal);
