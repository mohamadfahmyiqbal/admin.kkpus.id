import { User } from "phosphor-react";
import { ProtectedImage } from "../../../components/ui/ProtectedImage";

const MemberIdentitySection = ({ data }) => {
  const src = data?.registration || data?.member?.registration || data || {};
  const {
    full_name,
    nik_ktp,
    member_type,
    ktp_photo_path,
    selfie_photo_path,
    province_name,
    city_name,
    district_name,
    subdistrict_name,
    rt,
    rw,
    address_ktp,
  } = src;

  const resolvedKtp =
    ktp_photo_path ||
    data?.foto_ktp ||
    data?.ktp_photo_path ||
    data?.member?.ktp_photo_path ||
    src?.foto_ktp ||
    null;
  const resolvedSelfie =
    selfie_photo_path ||
    data?.foto_swafoto ||
    data?.selfie_photo_path ||
    data?.member?.selfie_photo_path ||
    src?.foto_swafoto ||
    null;
  return (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">
        1. Informasi Registrasi & Identitas
      </h6>
      <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        <div className="flex items-center gap-4 md:flex-row flex-col">
          <div className="text-center flex-shrink-0 mb-3 md:mb-0 md:text-start">
            <div className="mx-auto mx-md-0 rounded-full text-navy-500 flex items-center justify-center bg-navy-100 w-20 h-20">
              <User size={36} aria-hidden="true" />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">Nama Lengkap</span>
                <span className="font-bold text-neutral-900 text-start">{full_name || "-"}</span>
              </div>
            </div>
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">
                  Nomor Identitas (NIK)
                </span>
                <span className="font-bold text-neutral-900 text-start">
                  {nik_ktp || "-"}
                </span>
              </div>
            </div>
            <div className="pb-1">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">
                  Tipe Anggota
                </span>
                <span className="text-start">
                  <span className="bg-emerald-500/10 text-emerald-500 px-3 py-2 rounded-full font-bold">
                    {data.memberTypeDetail?.status_name ||
                      data.member?.status?.status_name ||
                      member_type ||
                      "Calon Anggota"}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t pt-3 border-neutral-200 dark:border-neutral-700">
          <h6 className="font-bold mb-3 mt-4 text-neutral-900">
            Verifikasi Dokumen
          </h6>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="text-center p-3 rounded-3 bg-neutral-100 dark:bg-neutral-900 shadow-sm border border-neutral-200 dark:border-neutral-700">
              <p className="small font-bold text-neutral-500 mb-2">Foto KTP</p>
              <ProtectedImage
                path={resolvedKtp || "/default-ktp.svg"}
                className="w-full h-auto rounded border shadow-sm"
                alt="KTP"
                style={{
                  maxHeight: "200px",
                  objectFit: "contain",
                  width: "100%",
                  backgroundColor: "#fff",
                }}
              />
            </div>
            <div className="text-center p-3 rounded-3 bg-neutral-100 dark:bg-neutral-900 shadow-sm border border-neutral-200 dark:border-neutral-700">
              <p className="small font-bold text-neutral-500 mb-2">Swafoto</p>
              <ProtectedImage
                path={resolvedSelfie || "/default-selfie.svg"}
                className="w-full h-auto rounded border shadow-sm"
                alt="Selfie"
                style={{
                  maxHeight: "200px",
                  objectFit: "contain",
                  width: "100%",
                  backgroundColor: "#fff",
                }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 border-t pt-3 border-neutral-200 dark:border-neutral-700">
          <h6 className="font-bold mb-3 mt-4 text-neutral-900">
            Detail Domisili (Sesuai KTP)
          </h6>
          <div className="flex flex-col gap-3">
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">Provinsi</span>
                <span className="font-semibold text-neutral-900 text-start">
                  {province_name || "-"}
                </span>
              </div>
            </div>
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">
                  Kota / Kabupaten
                </span>
                <span className="font-semibold text-neutral-900 text-start">
                  {city_name || "-"}
                </span>
              </div>
            </div>
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">Kecamatan</span>
                <span className="font-semibold text-neutral-900 text-start">
                  {district_name || "-"}
                </span>
              </div>
            </div>
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">
                  Kelurahan
                </span>
                <span className="font-semibold text-neutral-900 text-start">
                  {subdistrict_name || "-"}
                </span>
              </div>
            </div>
            <div className="border-b border-neutral-200 pb-2">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">RT / RW</span>
                <span className="font-semibold text-neutral-900 text-start">
                  RT.{rt || "00"} / RW.{rw || "00"}
                </span>
              </div>
            </div>
            <div className="pb-1">
              <div className="flex justify-between">
                <span className="text-neutral-500 font-medium text-sm">
                  Alamat Lengkap
                </span>
                <span className="font-semibold text-neutral-900 text-start">
                  {address_ktp || "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MemberIdentitySection;