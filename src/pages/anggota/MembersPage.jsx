import { useState, useEffect, useMemo, useCallback, useDeferredValue, Suspense, lazy, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Card, Button } from "react-bootstrap";
import { Plus } from "phosphor-react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";
import exportToExcel from "../../utils/helpers/exportToExcel";
import MembersHeader from "./components/MembersHeader";
import MembersStats from "./components/MembersStats";
import MembersTable from "./components/MembersTable";

// Lazy load modal berat untuk optimasi bundle size
const MemberDetailModal = lazy(() => import("./components/MemberDetailModal"));
const EditRoleModal = lazy(() => import("./components/EditRoleModal"));
const ImportAnggotaModal = lazy(() => import("./components/ImportAnggotaModal"));

const MembersPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberToEditRole, setMemberToEditRole] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [globalSearch, setGlobalSearch] = useState("");
  const reduceMotion = useReducedMotion();

  const handleGlobalSearch = useCallback((value) => {
    setGlobalSearch(value);
    setCurrentPage(1);
  }, []);


  // Fokus kembali ke area tabel setelah Swal/reload agar tidak jatuh ke filter.
  const tableHeadingRef = useRef(null);
  const restoreTableFocus = useCallback(() => {
    window.requestAnimationFrame(() => {
      tableHeadingRef.current?.focus({ preventScroll: true });
    });
  }, []);

  // State filter per-kolom di thead
  const [columnFilters, setColumnFilters] = useState({
    memberNo: "",
    nameOrContact: "",
    type: "",
    role: "",
    joinDate: "",
    status: "",
  });

  // Concurrent transition filter menggunakan useDeferredValue agar pengetikan tidak freeze
  const deferredFilters = useDeferredValue(columnFilters);

  const [sortConfig, setSortConfig] = useState({
    key: "join_date",
    direction: "desc",
  });

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/anggota/all?limit=1000");
      if (res.data?.success) {
        setMembers(res.data.data.members || []);
      }
    } catch (err) {
      Swal.fire("Error", "Gagal mengambil data anggota", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers, restoreTableFocus]);

  const formatDate = useCallback((dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, []);

  const handleFilterChange = useCallback((field, value) => {
    setColumnFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setColumnFilters({
      memberNo: "",
      nameOrContact: "",
      type: "",
      role: "",
      joinDate: "",
      status: "",
    });
    setCurrentPage(1);
  }, []);

  const handleSort = useCallback((key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  }, []);

  // Selection handlers
  const handleToggleSelectMember = useCallback((memberId) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  }, []);

  const handleToggleSelectAll = useCallback((pageMemberIds, isSelect) => {
    setSelectedMemberIds((prev) => {
      if (isSelect) {
        return Array.from(new Set([...prev, ...pageMemberIds]));
      } else {
        return prev.filter((id) => !pageMemberIds.includes(id));
      }
    });
  }, []);

  // Filter & Urutkan Data per-kolom (menggunakan deferredFilters untuk performa responsif)
  const processedMembers = useMemo(() => {
    const fMemberNo = (deferredFilters.memberNo || "").trim().toLowerCase();
    const fNameContact = (deferredFilters.nameOrContact || "").trim().toLowerCase();
    const fType = (deferredFilters.type || "").trim().toLowerCase();
    const fRole = (deferredFilters.role || "").trim().toLowerCase();
    const fJoinDate = (deferredFilters.joinDate || "").trim().toLowerCase();
    const fStatus = (deferredFilters.status || "").trim().toLowerCase();

    const filtered = members.filter((m) => {
      // 1. Filter No. Anggota / NIK
      if (fMemberNo) {
        const matchNo = String(m.member_no || "").toLowerCase().includes(fMemberNo);
        const matchNik = String(m.nik_ktp || "").toLowerCase().includes(fMemberNo);
        if (!matchNo && !matchNik) return false;
      }

      // 2. Filter Nama & Kontak (Nama, No HP, Email)
      if (fNameContact) {
        const matchName = String(m.full_name || "").toLowerCase().includes(fNameContact);
        const matchPhone = String(m.phone_number || "").toLowerCase().includes(fNameContact);
        const matchEmail = String(m.email || "").toLowerCase().includes(fNameContact);
        if (!matchName && !matchPhone && !matchEmail) return false;
      }

      // 1b. Filter pencarian global (Nama, Email, No HP, NIK, No. Anggota)
      if (fMemberNo) {
        const gName = String(m.full_name || "").toLowerCase().includes(fMemberNo);
        const gEmail = String(m.email || "").toLowerCase().includes(fMemberNo);
        const gPhone = String(m.phone_number || "").toLowerCase().includes(fMemberNo);
        const gNik = String(m.nik_ktp || "").toLowerCase().includes(fMemberNo);
        const gMemberNo = String(m.member_no || "").toLowerCase().includes(fMemberNo);
        if (!gName && !gEmail && !gPhone && !gNik && !gMemberNo) return false;
      }

      // 3. Filter Jenis Anggota
      if (fType) {
        if (!String(m.member_type || "").toLowerCase().includes(fType)) return false;
      }

      // 4. Filter Peran / Role
      if (fRole) {
        const roleNames = (m.roleAssignments || [])
          .map((ra) => ra.role?.role_name || "")
          .join(" ")
          .toLowerCase();
        const defaultRole = roleNames ? roleNames : "anggota";
        if (!defaultRole.includes(fRole)) return false;
      }

      // 5. Filter Tanggal Bergabung
      if (fJoinDate) {
        const dateStr = formatDate(m.join_date || m.created_at || m.createdAt).toLowerCase();
        const rawDate = String(m.join_date || "").toLowerCase();
        if (!dateStr.includes(fJoinDate) && !rawDate.includes(fJoinDate)) return false;
      }

      // 6. Filter Status
      if (fStatus) {
        const statusName = String(m.status?.status_name || "aktif").toLowerCase();
        if (!statusName.includes(fStatus)) return false;
      }

      return true;
    });

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        let aVal = a[sortConfig.key] || "";
        let bVal = b[sortConfig.key] || "";

        if (sortConfig.key === "status") {
          aVal = a.status?.status_name || "";
          bVal = b.status?.status_name || "";
        }

        if (sortConfig.key === "join_date") {
          const aTime = aVal ? new Date(aVal).getTime() : 0;
          const bTime = bVal ? new Date(bVal).getTime() : 0;
          return sortConfig.direction === "asc" ? aTime - bTime : bTime - aTime;
        }

        const cmp = String(aVal).localeCompare(String(bVal), "id-ID", {
          numeric: true,
          sensitivity: "base",
        });
        return sortConfig.direction === "asc" ? cmp : -cmp;
      });
    }

    return filtered;
  }, [members, deferredFilters, sortConfig, formatDate]);

  const handleExportMembers = useCallback(() => {
    if (!processedMembers || processedMembers.length === 0) {
      Swal.fire("Peringatan", "Tidak ada data anggota untuk diekspor", "warning");
      return;
    }

    const dataToExport = processedMembers.map((m, idx) => {
      const emp = m.employments?.[0] || m.employment || {};
      const bank = m.bankAccounts?.[0] || m.bankAccount || {};
      const ec = m.emergencyContacts?.[0] || m.emergencyContact || {};
      const bus = m.business || {};

      return {
        "No.": idx + 1,
        "No. Anggota": m.member_no || "-",
        "Nama Lengkap": m.full_name || "-",
        "NIK KTP": m.nik_ktp || "-",
        "No. HP / Telepon": m.phone_number || "-",
        "Email": m.email || "-",
        "Jenis Kelamin":
          m.gender === "L" ? "Laki-laki" : m.gender === "P" ? "Perempuan" : m.gender || "-",
        "Tanggal Lahir": m.date_of_brith ? formatDate(m.date_of_brith) : "-",
        "Jenis Anggota": m.member_type || "Reguler",
        "Tanggal Bergabung": formatDate(m.join_date),
        "Status": m.status?.status_name || "Aktif",
        "Alamat": m.address || "-",
        "RT": m.rt || "-",
        "RW": m.rw || "-",
        "Pekerjaan": emp.occupation || "-",
        "Nama Perusahaan / Tempat Bekerja": emp.employer_name || "-",
        "Nama Usaha": bus.business_name || "-",
        "Omzet Bulanan": bus.monthly_revenue
          ? `Rp ${Number(bus.monthly_revenue).toLocaleString("id-ID")}`
          : "-",
        "Nama Kontak Darurat": ec.contact_name || "-",
        "No HP Darurat": ec.phone_number || "-",
        "Hubungan": ec.relation || "-",
        "Nama Bank": bank.bank_name || "-",
        "Nomor Rekening": bank.bank_account_no || "-",
        "Nama Pemilik Rekening": bank.account_holder || "-",
      };
    });

    exportToExcel(dataToExport, `Data_Anggota_Koperasi_${new Date().toISOString().split("T")[0]}`, {
      maskFields: ["NIK KTP", "No. HP / Telepon", "Email", "Nomor Rekening"],
      maskOptions: { visibleChars: 4 },
    });
  }, [processedMembers, formatDate]);

  // Handler Hapus Anggota Tunggal dengan Verifikasi Sesi & Audit Log
  const handleDeleteMember = useCallback(async (memberId) => {
    if (!memberId) return;

    const { isConfirmed } = await Swal.fire({
      title: "Konfirmasi Hard Delete Anggota",
      html: `
        <div class="text-start small">
          <p class="text-danger fw-bold mb-1">PERINGATAN: Tindakan ini permanen!</p>
          <p class="text-muted mb-2">Seluruh data profil dan relasi anggota akan dihapus secara fisik dan dicatat dalam log audit aktivitas.</p>
          <p class="mb-1 fw-semibold text-dark">Pastikan sesi Anda masih valid sebelum melanjutkan.</p>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Ya, Hapus Permanen",
      cancelButtonText: "Batal",
    });

    if (isConfirmed) {
      try {
        const res = await api.delete(`/anggota/${memberId}`, {
          // Autentikasi via session cookie HttpOnly; tidak mengirim password.
          skipAuthRedirect: true,
        });

        if (res.data?.success) {
          fetchMembers();
          restoreTableFocus();
          Swal.fire("Berhasil", "Anggota berhasil dihapus secara permanen", "success");
        } else {
          Swal.genericError("Gagal menghapus anggota");
        }
      } catch (err) {
        Swal.genericError("Terjadi kesalahan saat menghapus anggota");
      }
    }
  }, [fetchMembers, restoreTableFocus]);

  const handleAddMember = useCallback(() => {}, []);

  const handleEditMember = useCallback((_member) => {}, []);
  const handleDeleteBatch = useCallback(async () => {
    if (selectedMemberIds.length === 0) {
      Swal.fire("Peringatan", "Pilih minimal satu anggota untuk dihapus", "warning");
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: "Konfirmasi Hard Delete Beranggotan",
      html: `
        <div class="text-start small">
          <p class="text-danger fw-bold mb-1">PERINGATAN: Tindakan ini permanen!</p>
          <p class="text-muted mb-2">Seluruh data profil dan relasi anggota yang dipilih akan dihapus secara fisik dan dicatat dalam log audit aktivitas.</p>
          <p class="mb-1 fw-semibold text-dark">Pastikan sesi Anda masih valid sebelum melanjutkan.</p>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Ya, Hapus Permanen",
      cancelButtonText: "Batal",
    });

    if (isConfirmed) {
      try {
        const res = await api.delete(`/anggota`, {
          // Autentikasi via session cookie HttpOnly; tidak mengirim password.
          body: JSON.stringify({ memberIds: selectedMemberIds }),
          skipAuthRedirect: true,
          headers: { "Content-Type": "application/json" },
        });

        if (res.data?.success) {
          fetchMembers();
          restoreTableFocus();
          Swal.fire("Berhasil", "Berangkat anggota berhasil dihapus secara permanen", "success");
        } else {
          Swal.genericError("Gagal menghapus anggota");
        }
      } catch (err) {
        Swal.genericError("Terjadi kesalahan saat menghapus anggota");
      }
    }
  }, [selectedMemberIds, fetchMembers, restoreTableFocus]);



  return (
    <div className="pb-5">
      <MembersHeader
        onImport={() => setShowImportModal(true)}
        onExport={handleExportMembers}
        disableExport={loading || processedMembers.length === 0}
        selectedCount={selectedMemberIds.length}
        onDeleteBatch={handleDeleteBatch}
        globalSearch={globalSearch}
        onGlobalSearch={handleGlobalSearch}
      />

      <Button
        variant="primary"
        className="mb-3"
        onClick={handleAddMember}
        aria-label="Tambah anggota baru"
      >
        <Plus size={18} weight="bold" aria-hidden="true" />
        Tambah Anggota
      </Button>

      <MembersStats members={members} loading={loading} />

      <Card className="border-0 shadow-sm rounded-4">
        <Card.Body className="p-3 p-md-4">
          <MembersTable
            loading={loading}
            members={processedMembers}
            onSelectMember={(member) => {
              setSelectedMember(member);
              setShowDetailModal(true);
            }}
            formatDate={formatDate}
            sortConfig={sortConfig}
            onSort={handleSort}
            currentPage={currentPage}
            filters={columnFilters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
            selectedMemberIds={selectedMemberIds}
            onToggleSelectAll={handleToggleSelectAll}
            onToggleSelectMember={handleToggleSelectMember}
            onEditRole={(member) => {
              setMemberToEditRole(member);
              setShowRoleModal(true);
            }}
            onEditMember={handleEditMember}
            tableHeadingRef={tableHeadingRef}
          />
        </Card.Body>
      </Card>

      <Suspense fallback={<div className="text-center py-4"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Memuat...</span></div></div>}>
        {showDetailModal && (
          <MemberDetailModal
            show={showDetailModal}
            onHide={() => setShowDetailModal(false)}
            member={selectedMember}
            onDelete={handleDeleteMember}
            formatDate={formatDate}
            reduceMotion={reduceMotion}
            onEditRole={(member) => {
              setMemberToEditRole(member);
              setShowRoleModal(true);
            }}
          />
        )}

        {showRoleModal && (
          <EditRoleModal
            show={showRoleModal}
            onHide={() => {
              setShowRoleModal(false);
              setMemberToEditRole(null);
            }}
            member={memberToEditRole}
            onSuccess={() => {
              fetchMembers();
              setShowDetailModal(false);
            }}
          />
        )}

        {showImportModal && (
          <ImportAnggotaModal
            show={showImportModal}
            onHide={() => setShowImportModal(false)}
            onSuccess={fetchMembers}
          />
        )}
      </Suspense>
    </div>
  );
};

export default MembersPage;