import React from "react";
import { useState } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import {
  User,
  Trash,
  IdentificationCard,
  Phone,
  EnvelopeSimple,
  GenderIntersex,
  MapPin,
  Buildings,
  CreditCard,
  PhoneCall,
  Calendar,
  Wallet,
  Coins,
  Receipt,
  FileImage,
} from "phosphor-react";
import ProtectedImage from "../../../components/ui/ProtectedImage";
import { maskSensitiveData } from "../../../utils/helpers";

const InfoCard = ({ icon: Icon, label, value, subValue, colProps = { md: 6 } }) => (
  <div {...colProps}>
    <div className="p-3 rounded-3 bg-white h-100 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 text-neutral-500 mb-1">
          {Icon && <Icon size={16} className="text-navy-500 opacity-75" aria-hidden="true" />}
          <small className="font-semibold uppercase" style={{ letterSpacing: "0.5px" }}>
            {label}
          </small>
        </div>
        <div className="font-bold text-neutral-900 text-sm break-words">{value || "-"}</div>
      </div>
      {subValue && <small className="text-neutral-500 mt-1">{subValue}</small>}
    </div>
  </div>
);

const MemberDetailModal = ({ show, onHide, member, onDelete, formatDate, onEditRole }) => {
  const [activeTab, setActiveTab] = useState("semua");

  if (!member) return null;

  // Mendukung bentuk array maupun single object dari berbagai skenario response backend
  const emp =
    (Array.isArray(member.employments) ? member.employments[0] : member.employments) ||
    member.employment ||
    member.employment_info ||
    null;

  const bank =
    (Array.isArray(member.bankAccounts) ? member.bankAccounts[0] : member.bankAccounts) ||
    member.bankAccount ||
    member.bank_info ||
    null;

  const ec =
    (Array.isArray(member.emergencyContacts) ? member.emergencyContacts[0] : member.emergencyContacts) ||
    member.emergencyContact ||
    member.emergency_contact_info ||
    null;

  const bus = member.business || null;
  const fin = member.financial_summary || null;

  const reg =
    (Array.isArray(member.registration) ? member.registration[0] : member.registration) ||
    member.member_registration ||
    null;

  const roles =
    member.roleAssignments && member.roleAssignments.length > 0
      ? member.roleAssignments.map((ra) => ra.role?.role_name).filter(Boolean)
      : [];

  // Susun alamat domisili lengkap menggabungkan field granular dari Member maupun MemberRegistration
  const addressParts = [
    member.address || reg?.address_ktp,
    (member.rt || reg?.rt) && `RT ${member.rt || reg?.rt}`,
    (member.rw || reg?.rw) && `RW ${member.rw || reg?.rw}`,
    reg?.subdistrict_name && `Kel. ${reg.subdistrict_name}`,
    reg?.district_name && `Kec. ${reg.district_name}`,
    reg?.city_name && `Kota/Kab. ${reg.city_name}`,
    reg?.province_name && `Prov. ${reg.province_name}`,
  ].filter(Boolean);

  const fullAddress = addressParts.length > 0 ? addressParts.join(", ") : "-";

  const badge = (kind, children) => {
    const cls = {
      navy: "bg-navy-500 text-white",
      emerald: "bg-emerald-500 text-white",
      amber: "bg-amber-500 text-white",
      secondary: "bg-neutral-500 text-white",
      dark: "bg-neutral-800 text-white",
      light: "bg-neutral-200 border border-neutral-300 text-neutral-900",
    }[kind] || "";
    return (
      <span className={`rounded-full px-3 py-1 font-bold text-xs ${cls}`}>{children}</span>
    );
  };

  return (
    <TailwindModal show={show} onHide={onHide} centered size="lg" scrollable className="member-detail-modal">
      <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 rounded-t-xl">
        <div className="flex items-center gap-2">
          <span className="font-bold text-neutral-900">Detail Profil Lengkap Anggota</span>{" "}
          <span className="bg-neutral-200 border border-neutral-300 text-neutral-900 rounded-full px-3 py-1 text-xs font-normal small">
            {member.member_no || member.member_id?.substring(0, 8)}
          </span>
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

      <div className="px-4 pb-4 flex-1 overflow-y-auto">
        {/* Banner Header Ringkasan Profil */}
        <div className="p-3 mb-4 rounded-xl bg-navy-100 border border-navy-200 text-navy-900 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-white text-navy-500 shadow-sm flex items-center justify-center w-16 h-16 flex-shrink-0">
              <User size={32} weight="bold" aria-hidden="true" />
            </div>
            <div>
              <h5 className="font-bold text-neutral-900 mb-1">{member.full_name}</h5>
              <div className="flex flex-wrap items-center gap-2">
                {badge(
                  String(member.member_type || "").toLowerCase().includes("reguler")
                    ? "navy"
                    : "amber",
                  member.member_type || "Reguler"
                )}
                {badge(
                  String(member.status?.status_name || "").toUpperCase() === "AKTIF"
                    ? "emerald"
                    : "secondary",
                  member.status?.status_name || "Aktif"
                )}
                {roles.length > 0 ? roles.map((r) => badge("dark", r)) : badge("light", "Anggota")}
                {onEditRole && (
                  <button
                    type="button"
                    className="p-0 text-navy-600 text-decoration-none text-xs font-semibold hover:underline"
                    onClick={() => onEditRole(member)}
                    title="Ubah Role Anggota"
                    aria-label={`Ubah role ${member.full_name || "anggota"}`}
                  >
                    (Ubah Role)
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="text-sm-end text-neutral-500 text-sm">
            Bergabung sejak:
            <div className="font-semibold text-neutral-900">
              {formatDate
                ? formatDate(member.join_date || member.created_at || member.createdAt)
                : (member.join_date || "-")}
            </div>
          </div>
        </div>

        {/* Tab Navigasi Kategori Data */}
        <div className="mt-3">
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === "semua"
                  ? "bg-navy-500 text-white"
                  : "bg-neutral-200 text-neutral-700 border border-neutral-300 dark:border-neutral-600"
              }`}
              onClick={() => setActiveTab("semua")}
            >
              Semua Informasi
            </button>
            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === "pribadi"
                  ? "bg-navy-500 text-white"
                  : "bg-neutral-200 text-neutral-700 border border-neutral-300 dark:border-neutral-600"
              }`}
              onClick={() => setActiveTab("pribadi")}
            >
              Biodata
            </button>
            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === "keuangan"
                  ? "bg-navy-500 text-white"
                  : "bg-neutral-200 text-neutral-700 border border-neutral-300 dark:border-neutral-600"
              }`}
              onClick={() => setActiveTab("keuangan")}
            >
              Simpanan & Finansial
            </button>
            <button
              type="button"
              className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === "pekerjaan"
                  ? "bg-navy-500 text-white"
                  : "bg-neutral-200 text-neutral-700 border border-neutral-300 dark:border-neutral-600"
              }`}
              onClick={() => setActiveTab("pekerjaan")}
            >
              Pekerjaan & Rekening
            </button>
            {(reg?.ktp_photo_path || reg?.selfie_photo_path) && (
              <button
                type="button"
                className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                  activeTab === "dokumen"
                    ? "bg-navy-500 text-white"
                    : "bg-neutral-200 text-neutral-700 border border-neutral-300 dark:border-neutral-600"
                }`}
                onClick={() => setActiveTab("dokumen")}
              >
                Dokumen KTP
              </button>
            )}
          </div>

          <div className="pt-2">
            {/* Tab 0: Semua Informasi */}
            {activeTab === "semua" && (
              <div className="flex flex-col gap-4">
                {/* 1. Biodata */}
                <div>
                  <h6 className="font-bold text-neutral-900 mb-3 text-xs uppercase flex items-center gap-2">
                    <User size={16} className="text-navy-500" aria-hidden="true" /> Biodata & Kontak Anggota
                  </h6>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <InfoCard
                      icon={IdentificationCard}
                      label="Nomor Induk Kependudukan (NIK)"
                      value={maskSensitiveData(member.nik_ktp || reg?.nik_ktp, { visibleChars: 4 })}
                    />
                    <InfoCard
                      icon={Phone}
                      label="Nomor Telepon / WhatsApp"
                      value={maskSensitiveData(member.phone_number || reg?.phone_number, { visibleChars: 4 })}
                    />
                    <InfoCard
                      icon={EnvelopeSimple}
                      label="Alamat Email"
                      value={maskSensitiveData(member.email || reg?.email, { visibleChars: 4 })}
                    />
                    <InfoCard
                      icon={GenderIntersex}
                      label="Jenis Kelamin"
                      value={
                        member.gender === "L"
                          ? "Laki-laki"
                          : member.gender === "P"
                          ? "Perempuan"
                          : member.gender
                      }
                    />
                    <InfoCard
                      icon={Calendar}
                      label="Tanggal Lahir"
                      value={
                        (member.date_of_birth || member.date_of_brith)
                          ? formatDate
                            ? formatDate(member.date_of_birth || member.date_of_brith)
                            : (member.date_of_birth || member.date_of_brith)
                          : "-"
                      }
                    />
                    <InfoCard
                      icon={Calendar}
                      label="Tanggal Registrasi Akun"
                      value={
                        formatDate
                          ? formatDate(member.created_at || member.createdAt)
                          : "-"
                      }
                    />
                    <InfoCard
                      icon={MapPin}
                      label="Alamat Lengkap Domisili"
                      value={fullAddress}
                      colProps={{ md: 12 }}
                    />
                  </div>
                </div>

                {/* 2. Pekerjaan & Rekening */}
                <div>
                  <h6 className="font-bold text-neutral-900 mb-3 text-xs uppercase flex items-center gap-2">
                    <Buildings size={16} className="text-navy-500" aria-hidden="true" /> Pekerjaan, Rekening & Usaha
                  </h6>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <InfoCard
                      icon={Buildings}
                      label="Pekerjaan / Jabatan"
                      value={emp?.occupation}
                      subValue={emp?.employer_name ? `Instansi: ${emp.employer_name}` : null}
                    />
                    <InfoCard
                      icon={MapPin}
                      label="Alamat Tempat Kerja"
                      value={emp?.employer_address}
                    />
                    <InfoCard
                      icon={Buildings}
                      label="Nama Usaha Mandiri"
                      value={bus?.business_name}
                      subValue={
                        bus?.monthly_revenue
                          ? `Omzet: Rp ${Number(bus.monthly_revenue).toLocaleString("id-ID")}/bln`
                          : null
                      }
                    />
                    <InfoCard
                      icon={CreditCard}
                      label="Rekening Bank Penarikan / Setoran"
                      value={bank ? `${bank.bank_name || "-"} - ${maskSensitiveData(bank.bank_account_no || "-", { visibleChars: 4 })}` : "-"}
                      subValue={bank?.account_holder ? `a.n ${bank.account_holder}` : null}
                    />
                    <InfoCard
                      icon={PhoneCall}
                      label="Kontak Darurat"
                      value={ec?.contact_name}
                      subValue={
                        ec
                          ? `${ec.relation || "Hubungan keluarga"} • ${maskSensitiveData(ec.phone_number || "-", { visibleChars: 4 })}`
                          : null
                      }
                      colProps={{ md: 12 }}
                    />
                  </div>
                </div>

                {/* 3. Finansial */}
                <div>
                  <h6 className="font-bold text-neutral-900 mb-3 text-xs uppercase flex items-center gap-2">
                    <Wallet size={16} className="text-navy-500" aria-hidden="true" /> Simpanan & Finansial Koperasi
                  </h6>
                  {fin ? (
                    <div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-center h-full">
                          <small className="text-emerald-500 font-bold block mb-1">Simpanan Pokok</small>
                          <h6 className="font-bold text-neutral-900 mb-0">
                            Rp {Number(fin.simpanan_pokok || 0).toLocaleString("id-ID")}
                          </h6>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-500/10 text-center h-full">
                          <small className="text-emerald-500 font-bold block mb-1">Simpanan Wajib</small>
                          <h6 className="font-bold text-neutral-900 mb-0">
                            Rp {Number(fin.simpanan_wajib || 0).toLocaleString("id-ID")}
                          </h6>
                        </div>
                        <div className="p-3 rounded-xl bg-navy-500/10 text-center h-full">
                          <small className="text-navy-500 font-bold block mb-1">Simpanan Sukarela</small>
                          <h6 className="font-bold text-neutral-900 mb-0">
                            Rp {Number(fin.simpanan_sukarela || 0).toLocaleString("id-ID")}
                          </h6>
                        </div>
                        <div className="p-3 rounded-xl bg-sky-500/10 text-center h-full">
                          <small className="text-sky-500 font-bold block mb-1">Tabungan Reguler</small>
                          <h6 className="font-bold text-neutral-900 mb-0">
                            Rp {Number(fin.tabungan_reguler || 0).toLocaleString("id-ID")}
                          </h6>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <InfoCard
                          icon={Coins}
                          label="Investasi Halal"
                          value={`Rp ${Number(fin.total_investasi || 0).toLocaleString("id-ID")}`}
                          colProps={{ sm: 6, md: 3 }}
                        />
                        <InfoCard
                          icon={Coins}
                          label="Pendanaan Syariah"
                          value={`Rp ${Number(fin.total_pendanaan_syariah || 0).toLocaleString("id-ID")}`}
                          colProps={{ sm: 6, md: 3 }}
                        />
                        <InfoCard
                          icon={Receipt}
                          label="Total Pinjaman Terbayar"
                          value={`Rp ${Number(fin.pinjaman_terbayar || 0).toLocaleString("id-ID")}`}
                          subValue={`Sisa: Rp ${Number(fin.pinjaman_sisa_cicilan || 0).toLocaleString("id-ID")}`}
                          colProps={{ sm: 6, md: 3 }}
                        />
                        <InfoCard
                          icon={Receipt}
                          label="Arisan Diikuti"
                          value={`${fin.arisan_diikuti_count || 0} Batch`}
                          subValue={`Terbayar: Rp ${Number(fin.arisan_terbayar || 0).toLocaleString("id-ID")}`}
                          colProps={{ sm: 6, md: 3 }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 text-center text-neutral-500 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
                      <Wallet size={32} className="mb-2 text-neutral-400 opacity-75" aria-hidden="true" />
                      <p className="mb-0 text-sm">Belum ada ringkasan simpanan finansial tercatat untuk anggota ini.</p>
                    </div>
                  )}
                </div>

                {/* 4. Dokumen KTP jika ada */}
                {(reg?.ktp_photo_path || reg?.selfie_photo_path) && (
                  <div>
                    <h6 className="font-bold text-neutral-900 mb-3 text-xs uppercase flex items-center gap-2">
                      <FileImage size={16} className="text-navy-500" aria-hidden="true" /> Dokumen Registrasi
                    </h6>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {reg.ktp_photo_path && (
                        <div className="md:w-1/2">
                          <div className="border shadow-none text-center p-3 h-full">
                            <small className="font-bold text-neutral-500 block mb-2">Foto KTP</small>
                            <ProtectedImage
                              path={reg.ktp_photo_path}
                              asLink
                              fallback="https://placehold.co/400x300?text=KTP+Tidak+Ditemukan"
                              alt="Foto KTP"
                              className="w-full h-auto rounded border shadow-sm"
                              style={{ maxHeight: "180px", objectFit: "contain", width: "100%", cursor: "zoom-in" }}
                            />
                          </div>
                        </div>
                      )}
                      {reg.selfie_photo_path && (
                        <div className="md:w-1/2">
                          <div className="border shadow-none text-center p-3 h-full">
                            <small className="font-bold text-neutral-500 block mb-2">Swafoto (Selfie)</small>
                            <ProtectedImage
                              path={reg.selfie_photo_path}
                              asLink
                              fallback="https://placehold.co/400x300?text=Swafoto+Tidak+Ditemukan"
                              alt="Swafoto"
                              className="w-full h-auto rounded border shadow-sm"
                              style={{ maxHeight: "180px", objectFit: "contain", width: "100%", cursor: "zoom-in" }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 1: Biodata Spesifik */}
            {activeTab === "pribadi" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <InfoCard
                  icon={IdentificationCard}
                  label="Nomor Induk Kependudukan (NIK)"
                  value={member.nik_ktp || reg?.nik_ktp}
                />
                <InfoCard
                  icon={Phone}
                  label="Nomor Telepon / WhatsApp"
                  value={member.phone_number || reg?.phone_number}
                />
                <InfoCard
                  icon={EnvelopeSimple}
                  label="Alamat Email"
                  value={member.email || reg?.email}
                />
                <InfoCard
                  icon={GenderIntersex}
                  label="Jenis Kelamin"
                  value={
                    member.gender === "L"
                      ? "Laki-laki"
                      : member.gender === "P"
                      ? "Perempuan"
                      : member.gender
                  }
                />
                <InfoCard
                  icon={Calendar}
                  label="Tanggal Lahir"
                  value={
                    member.date_of_brith
                      ? formatDate
                        ? formatDate(member.date_of_brith)
                        : member.date_of_brith
                      : "-"
                  }
                />
                <InfoCard
                  icon={Calendar}
                  label="Tanggal Registrasi Akun"
                  value={
                    formatDate
                      ? formatDate(member.created_at || member.createdAt)
                      : "-"
                  }
                />
                <InfoCard
                  icon={MapPin}
                  label="Alamat Lengkap Domisili"
                  value={fullAddress}
                  colProps={{ md: 12 }}
                />
              </div>
            )}

            {/* Tab 2: Finansial Spesifik */}
            {activeTab === "keuangan" && (
              <div>
                {fin ? (
                  <div>
                    <h6 className="font-bold text-neutral-900 mb-3 text-xs uppercase">
                      Kolektif Simpanan & Tabungan
                    </h6>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                      <div className="p-3 rounded-xl bg-emerald-500/10 text-center h-full">
                        <small className="text-emerald-500 font-bold block mb-1">Simpanan Pokok</small>
                        <h6 className="font-bold text-neutral-900 mb-0">
                          Rp {Number(fin.simpanan_pokok || 0).toLocaleString("id-ID")}
                        </h6>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-500/10 text-center h-full">
                        <small className="text-emerald-500 font-bold block mb-1">Simpanan Wajib</small>
                        <h6 className="font-bold text-neutral-900 mb-0">
                          Rp {Number(fin.simpanan_wajib || 0).toLocaleString("id-ID")}
                        </h6>
                      </div>
                      <div className="p-3 rounded-xl bg-navy-500/10 text-center h-full">
                        <small className="text-navy-500 font-bold block mb-1">Simpanan Sukarela</small>
                        <h6 className="font-bold text-neutral-900 mb-0">
                          Rp {Number(fin.simpanan_sukarela || 0).toLocaleString("id-ID")}
                        </h6>
                      </div>
                      <div className="p-3 rounded-xl bg-sky-500/10 text-center h-full">
                        <small className="text-sky-500 font-bold block mb-1">Tabungan Reguler</small>
                        <h6 className="font-bold text-neutral-900 mb-0">
                          Rp {Number(fin.tabungan_reguler || 0).toLocaleString("id-ID")}
                        </h6>
                      </div>
                    </div>

                    <h6 className="font-bold text-neutral-900 mb-3 text-xs uppercase">
                      Portofolio & Pinjaman / Pembiayaan
                    </h6>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <InfoCard
                        icon={Coins}
                        label="Investasi Halal"
                        value={`Rp ${Number(fin.total_investasi || 0).toLocaleString("id-ID")}`}
                        colProps={{ sm: 6, md: 3 }}
                      />
                      <InfoCard
                        icon={Coins}
                        label="Pendanaan Syariah"
                        value={`Rp ${Number(fin.total_pendanaan_syariah || 0).toLocaleString("id-ID")}`}
                        colProps={{ sm: 6, md: 3 }}
                      />
                      <InfoCard
                        icon={Receipt}
                        label="Total Pinjaman Terbayar"
                        value={`Rp ${Number(fin.pinjaman_terbayar || 0).toLocaleString("id-ID")}`}
                        subValue={`Sisa: Rp ${Number(fin.pinjaman_sisa_cicilan || 0).toLocaleString("id-ID")}`}
                        colProps={{ sm: 6, md: 3 }}
                      />
                      <InfoCard
                        icon={Receipt}
                        label="Arisan Diikuti"
                        value={`${fin.arisan_diikuti_count || 0} Batch`}
                        subValue={`Terbayar: Rp ${Number(fin.arisan_terbayar || 0).toLocaleString("id-ID")}`}
                        colProps={{ sm: 6, md: 3 }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-neutral-500 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
                    <Wallet size={32} className="mb-2 text-neutral-400 opacity-50" aria-hidden="true" />
                    <p className="mb-0 text-sm">Belum ada data ringkasan finansial untuk anggota ini.</p>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Pekerjaan Spesifik */}
            {activeTab === "pekerjaan" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <InfoCard
                  icon={Buildings}
                  label="Pekerjaan / Jabatan"
                  value={emp?.occupation}
                  subValue={emp?.employer_name ? `Instansi: ${emp.employer_name}` : null}
                />
                <InfoCard
                  icon={MapPin}
                  label="Alamat Tempat Kerja"
                  value={emp?.employer_address}
                />
                <InfoCard
                  icon={Buildings}
                  label="Nama Usaha Mandiri"
                  value={bus?.business_name}
                  subValue={
                    bus?.monthly_revenue
                      ? `Omzet: Rp ${Number(bus.monthly_revenue).toLocaleString("id-ID")}/bln`
                      : null
                  }
                />
                <InfoCard
                  icon={CreditCard}
                  label="Rekening Bank Penarikan / Setoran"
                  value={bank ? `${bank.bank_name || "-"} - ${bank.bank_account_no || "-"}` : "-"}
                  subValue={bank?.account_holder ? `a.n ${bank.account_holder}` : null}
                />
                <InfoCard
                  icon={PhoneCall}
                  label="Kontak Darurat"
                  value={ec?.contact_name}
                  subValue={
                    ec
                      ? `${ec.relation || "Hubungan keluarga"} • ${ec.phone_number || "-"}`
                      : null
                  }
                  colProps={{ md: 12 }}
                />
              </div>
            )}

            {/* Tab 4: Dokumen Spesifik */}
            {activeTab === "dokumen" && (reg?.ktp_photo_path || reg?.selfie_photo_path) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reg.ktp_photo_path && (
                  <div className="md:w-1/2">
                    <div className="border shadow-none text-center p-3 h-full">
                      <small className="font-bold text-neutral-500 block mb-2">Foto KTP Anggota</small>
                      <ProtectedImage
                        path={reg.ktp_photo_path}
                        asLink
                        alt="Foto KTP"
                        className="w-full h-auto rounded border shadow-sm"
                        style={{ maxHeight: "200px", objectFit: "contain", width: "100%", cursor: "zoom-in" }}
                      />
                    </div>
                  </div>
                )}
                {reg.selfie_photo_path && (
                  <div className="md:w-1/2">
                    <div className="border shadow-none text-center p-3 h-full">
                      <small className="font-bold text-neutral-500 block mb-2">Swafoto (Selfie) Anggota</small>
                      <ProtectedImage
                        path={reg.selfie_photo_path}
                        asLink
                        alt="Swafoto"
                        className="w-full h-auto rounded border shadow-sm"
                        style={{ maxHeight: "200px", objectFit: "contain", width: "100%", cursor: "zoom-in" }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 flex justify-between gap-2">
        <button
          type="button"
          className="flex items-center gap-2 font-semibold shadow-none border border-red-500 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          onClick={() => onDelete(member?.member_id)}
          aria-label={`Hapus permanen anggota ${member?.full_name || "ini"}`}
        >
          <Trash size={16} aria-hidden="true" /> Hapus Anggota Ini
        </button>
        <button
          type="button"
          className="px-4 py-2 font-semibold rounded-lg bg-neutral-50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          onClick={onHide}
          aria-label="Tutup modal detail anggota"
        >
          Tutup
        </button>
      </div>
    </TailwindModal>
  );
};

export default React.memo(MemberDetailModal);