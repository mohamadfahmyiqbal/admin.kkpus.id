import React from "react";
import { useState, useEffect } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { UserGear, WarningCircle } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../../utils/api/common";

const Spinner = ({ className = "" }) => (
  <div
    className={`w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin ${className}`}
    role="status"
    aria-hidden="true"
  />
);

const EditRoleModal = ({ show, onHide, member, onSuccess }) => {
  const [roles, setRoles] = useState([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Ambil list semua role dari server
  useEffect(() => {
    if (show) {
      const fetchRoles = async () => {
        setLoadingRoles(true);
        try {
          const res = await api.get("/anggota/roles");
          if (res.data?.success) {
            setRoles(res.data.data || []);
          }
        } catch (err) {
          void err;
        } finally {
          setLoadingRoles(false);
        }
      };
      fetchRoles();
    }
  }, [show]);

  // Set initial selected roles berdasarkan member yang dipilih
  useEffect(() => {
    if (member && show) {
      const currentRoleIds = (member.roleAssignments || [])
        .map((ra) => ra.role_id || ra.role?.role_id)
        .filter(Boolean);
      // Hanya izinkan 1 role per anggota (bagian ini akan divalidasi lagi saat submit).
      // Jika member sekarang punya >1 role, ambil yang pertama saja agar UI konsisten.
      if (currentRoleIds.length > 1) setSelectedRoleIds([currentRoleIds[0]]);
      else setSelectedRoleIds(currentRoleIds);
    } else {
      setSelectedRoleIds([]);
    }
  }, [member, show]);

  const handleCheckboxChange = (roleId) => {
    // Hanya izinkan 1 role per anggota: menggantikan pilihan sebelumnya
    // daripada menambahkannya.
    setSelectedRoleIds([roleId]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!member) return;

    // Validasi apakah anggota reguler
    const isReguler = String(member.member_type || "")
      .toLowerCase()
      .includes("reguler");
    if (!isReguler) {
      Swal.fire(
        "Peringatan",
        "Role hanya dapat diatur untuk jenis Anggota Reguler.",
        "warning"
      );
      return;
    }

    // Validasi: maksimal 1 role per anggota
    if (selectedRoleIds.length > 1) {
      Swal.fire('Peringatan', 'Setiap anggota hanya boleh memiliki 1 role. Pilih satu role saja.', 'warning');
      return;
    }

    // DEF-012: Backend mengembalikan 409 ROLE_ASSIGNED jika semua role tujuan
    // sudah aktif. Tangani di frontend agar tidak tampil sebagai error
    // (no-op update / tidak ada perubahan).
    const currentRoleIds = (member.roleAssignments || [])
      .map((ra) => ra.role_id || ra.role?.role_id)
      .filter(Boolean);
    const sortedSelected = [...selectedRoleIds].sort();
    const sortedCurrent = [...currentRoleIds].sort();
    const isNoOp =
      sortedSelected.length === sortedCurrent.length &&
      sortedSelected.every((id, idx) => id === sortedCurrent[idx]);
    if (isNoOp) {
      Swal.fire({
        icon: "info",
        title: "Tidak Ada Perubahan",
        text: `Role untuk ${member.full_name} sudah sesuai dengan pilihan Anda.`,
        timer: 1500,
        showConfirmButton: false,
      });
      onHide();
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.put(`/anggota/${member.member_id}/role`, {
        role_id: selectedRoleIds,
      });

      if (res.data?.success) {
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: `Role untuk ${member.full_name} berhasil diperbarui.`,
          timer: 2000,
          showConfirmButton: false,
        });
        onHide();
        onSuccess?.();
      }
    } catch (err) {
      Swal.fire(
        "Gagal",
        err.response?.data?.message || "Terjadi kesalahan saat merubah role.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isReguler = String(member?.member_type || "")
    .toLowerCase()
    .includes("reguler");

  return (
    <TailwindModal show={show} onHide={onHide} size="md">
      <form onSubmit={handleSubmit} className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 rounded-t-xl">
          <div className="flex items-center gap-2">
            <UserGear size={24} weight="bold" className="text-navy-500" aria-hidden="true" />
            <span className="font-bold text-neutral-900">Ubah Role / Peran Anggota</span>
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
          {member && (
            <div className="p-3 mb-3 rounded-3 border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800">
              <div className="flex justify-between items-center">
                <div>
                  <h6 className="font-bold text-neutral-900 mb-0">{member.full_name}</h6>
                  <small className="text-neutral-500">
                    No. Anggota: <b>{member.member_no || member.member_id}</b>
                  </small>
                </div>
                <span className={`rounded-full px-3 py-1 font-medium ${isReguler ? "bg-navy-500 text-white" : "bg-amber-500 text-white"}`}>
                  {member.member_type || "Reguler"}
                </span>
              </div>
            </div>
          )}

          {!isReguler && (
            <div className="small p-2 mb-3 rounded-3 border-0 bg-amber-50 border border-amber-200 text-amber-700 flex items-center gap-1">
              <WarningCircle size={16} aria-hidden="true" />
              <span>Anggota berstatus <b>{member?.member_type || "Luar Biasa"}</b> tidak dapat diberikan role khusus kepengurusan. Ubah tipe menjadi <b>Reguler</b> jika ingin memberikan hak akses/role.</span>
            </div>
          )}

          <div className="mb-2">
            <label htmlFor="role-select" className="font-bold text-sm text-neutral-900 mb-2 block">
              Pilih Peran / Hak Akses Pengguna:
            </label>
            <p className="text-neutral-500 text-xs mb-3">
              Pilih satu atau beberapa role yang akan diberikan kepada anggota ini. Jika semua tidak dicentang, anggota akan berstatus sebagai <b>Anggota Biasa</b>.
            </p>

            {loadingRoles ? (
              <div className="text-center py-4 text-neutral-500">
                <Spinner className="me-1 inline-block text-navy-500" />
                Memuat daftar role...
              </div>
            ) : roles.length === 0 ? (
              <div className="text-center py-3 text-neutral-500 border rounded-3 bg-neutral-50 dark:bg-neutral-800">
                <small>Tidak ada role yang tersedia di sistem.</small>
              </div>
            ) : (
              <div className="flex flex-col gap-2 p-3 rounded-3 border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
                {roles.map((r) => {
                  const isChecked = selectedRoleIds.includes(r.role_id);
                  return (
                    <div
                      key={r.role_id}
                      className={`p-3 rounded-3 border cursor-pointer flex items-center justify-between transition-colors ${isChecked ? "border-navy-500 bg-navy-500/10" : "border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}
                      onClick={() => isReguler && handleCheckboxChange(r.role_id)}
                      style={{ cursor: isReguler ? "pointer" : "not-allowed" }}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`role-${r.role_id}`}
                          checked={isChecked}
                          onChange={() => handleCheckboxChange(r.role_id)}
                          disabled={!isReguler}
                          className="text-navy-500 focus:ring-navy-500 border-neutral-300 rounded"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <label
                          htmlFor={`role-${r.role_id}`}
                          className="font-semibold text-neutral-900 mb-0 cursor-pointer"
                          style={{ cursor: isReguler ? "pointer" : "not-allowed" }}
                        >
                          {r.role_name}
                        </label>
                      </div>
                      {r.description && (
                        <small className="text-neutral-500 ml-2">{r.description}</small>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-neutral-200 dark:border-neutral-700 flex gap-2 justify-end">
          <button
            type="button"
            onClick={onHide}
            disabled={submitting}
            className="px-4 py-2 font-semibold border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors disabled:opacity-50 disabled:pointer-events-none"
            aria-label="Batal ubah role"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting || !isReguler}
            className="px-4 py-2 font-semibold bg-navy-500 text-white hover:bg-navy-600 rounded-lg shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-colors"
            aria-label={submitting ? "Menyimpan role..." : "Simpan perubahan role"}
          >
            {submitting ? (
              <>
                <Spinner className="mr-1 inline-block" />
                Menyimpan...
              </>
            ) : (
              "Simpan Role"
            )}
          </button>
        </div>
      </form>
    </TailwindModal>
  );
};

export default React.memo(EditRoleModal);