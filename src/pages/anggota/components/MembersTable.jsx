import { useCallback, memo } from "react";
import TablePagination from "../../../components/ui/TablePagination";
import { Table, Badge, Button, Form } from "react-bootstrap";
import { Eye, CaretUp, CaretDown, ArrowsDownUp, Phone, IdentificationCard, X, UserGear, Pencil, Envelope } from "phosphor-react";
import { maskSensitiveData } from "../../../utils/helpers";

const COLUMNS = [
  { key: "member_no", label: "No. Anggota / NIK", width: "18%", sortable: true },
  { key: "full_name", label: "Nama & Kontak", width: "22%", sortable: true },
  { key: "member_type", label: "Jenis Anggota", width: "14%", sortable: true },
  { key: "roles", label: "Peran / Role", width: "13%", sortable: false },
  { key: "join_date", label: "Bergabung", width: "12%", sortable: true },
  { key: "status", label: "Status", width: "11%", sortable: true },
];

const SKELETON_ROWS = 8;

// Helper to generate avatar initials (fallback to first two letters of the name)
const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const FILTER_LABELS = {
  memberNo: "No. Anggota / NIK",
  nameOrContact: "Nama / Kontak",
  type: "Jenis Anggota",
  role: "Peran",
  joinDate: "Bergabung",
  status: "Status",
};

const MembersTable = ({
  loading = false,
  members = [],
  onSelectMember,
  formatDate,
  sortConfig = { key: "", direction: "asc" },
  onSort,
  currentPage = 1,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  filters = {},
  onFilterChange,
  onResetFilters,
  selectedMemberIds = [],
  onToggleSelectAll,
  onToggleSelectMember,
  onEditRole,
  onEditMember,
  tableHeadingRef,
}) => {
  const totalItems = members?.length || 0;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedMembers = members?.slice(startIndex, startIndex + pageSize) || [];

  const isCurrentPageAllSelected =
    paginatedMembers.length > 0 &&
    paginatedMembers.every((m) => selectedMemberIds.includes(m.member_id));

  const isSomeSelected =
    paginatedMembers.some((m) => selectedMemberIds.includes(m.member_id)) &&
    !isCurrentPageAllSelected;

  const renderSortIcon = useCallback((key) => {
    const isSorted = sortConfig && sortConfig.key === key;
    const direction = isSorted ? sortConfig.direction : "unsorted";

    if (!isSorted) {
      return (
        <ArrowsDownUp
          size={16}
          className="text-muted ms-1 opacity-50"
          weight="bold"
          aria-hidden="true"
        />
      );
    }
    return direction === "asc" ? (
      <CaretUp size={16} className="text-primary ms-1" weight="bold" aria-hidden="true" />
    ) : (
      <CaretDown size={16} className="text-primary ms-1" weight="bold" aria-hidden="true" />
    );
  }, [sortConfig]);

  const activeFilterEntries = Object.entries(filters).filter(([, v]) => Boolean(v));
  const hasAnyFilter = activeFilterEntries.length > 0;

  const filterSummary = activeFilterEntries
    .map(([key, value]) => `${FILTER_LABELS[key] || key}: "${value}"`)
    .join(" · ");

  const renderFilterCell = (key, control) => (
    <th key={`filter-${key}`} className="py-2 px-2 members-filter-cell" scope="col">
      {control}
    </th>
  );

  const renderRowActions = (m) => (
    <td className="text-center members-actions-cell">
      <div className="d-flex align-items-center justify-content-center gap-2">
        <Button
          variant="light"
          size="sm"
          className="members-icon-btn text-primary border shadow-none"
          onClick={() => onSelectMember(m)}
          title="Lihat Detail Profil Lengkap"
          aria-label={`Lihat detail profil ${m.full_name || "anggota"}`}
        >
          <Eye size={20} weight="bold" aria-hidden="true" />
        </Button>
        <Button
          variant="light"
          size="sm"
          className="members-icon-btn text-warning-emphasis border shadow-none"
          onClick={() => onEditRole?.(m)}
          title="Ubah Role / Peran Anggota"
          aria-label={`Ubah role atau peran ${m.full_name || "anggota"}`}
        >
          <UserGear size={20} weight="bold" aria-hidden="true" />
        </Button>
        <Button
          variant="light"
          size="sm"
          className="members-icon-btn text-warning-emphasis border shadow-none"
          onClick={() => onEditMember?.(m)}
          title="Edit Data Anggota"
          aria-label={`Edit data ${m.full_name || "anggota"}`}
        >
          <Pencil size={20} weight="bold" aria-hidden="true" />
        </Button>
      </div>
    </td>
  );

  return (
    <>
      <span
        ref={tableHeadingRef}
        tabIndex={-1}
        className="visually-hidden members-table-heading"
        aria-label="Daftar anggota koperasi"
      >
        Daftar anggota koperasi
      </span>

      {/* Desktop / tablet: tabel 8 kolom */}
      <div className="table-responsive members-table-desktop">
        <Table hover className="align-middle mb-0" aria-label="Daftar anggota koperasi">
          <caption className="visually-hidden">
            Tabel daftar anggota koperasi dengan filter per kolom, pengurutan, dan aksi detail serta ubah role per baris.
          </caption>
          <thead className="table-light">
            <tr>
              <th className="text-center members-check-cell" scope="col">
                <Form.Check
                  type="checkbox"
                  checked={isCurrentPageAllSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = isSomeSelected;
                  }}
                  onChange={(e) =>
                    onToggleSelectAll?.(
                      paginatedMembers.map((m) => m.member_id),
                      e.target.checked
                    )
                  }
                  title="Pilih semua di halaman ini"
                  aria-label="Pilih semua anggota di halaman ini"
                />
              </th>
              <th className="text-center text-nowrap members-action-head" scope="col">
                Aksi
              </th>
              {COLUMNS.map((col) =>
                col.sortable ? (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={
                      sortConfig?.key === col.key
                        ? sortConfig.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                    className="user-select-none text-nowrap members-sort-head"
                    style={{ width: col.width }}
                  >
                    <button
                      type="button"
                      className="members-sort-btn"
                      onClick={() => onSort?.(col.key)}
                      aria-label={`Urutkan berdasarkan ${col.label}`}
                    >
                      {col.label} {renderSortIcon(col.key)}
                    </button>
                  </th>
                ) : (
                  <th
                    key={col.key}
                    scope="col"
                    className="text-nowrap members-sort-head"
                    style={{ width: col.width }}
                  >
                    {col.label}
                  </th>
                ),
              )}
            </tr>

            <tr className="bg-light bg-opacity-75">
              <th className="text-center py-2" scope="col">
                {/* spacer kolom checkbox */}
              </th>
              <th className="py-2 px-1 text-center" scope="col">
                {hasAnyFilter && (
                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="border-0 members-icon-btn"
                    onClick={onResetFilters}
                    title="Reset Semua Pencarian Kolom"
                    aria-label="Reset semua filter pencarian"
                  >
                    <X size={20} weight="bold" aria-hidden="true" />
                  </Button>
                )}
              </th>
              {renderFilterCell(
                "member_no",
                <>
                  <label htmlFor="filter-member-no" className="visually-hidden">Filter nomor anggota atau NIK</label>
                  <Form.Control
                    id="filter-member-no"
                    size="sm"
                    type="text"
                    name="anggota-search"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    placeholder="Cari No/NIK..."
                    aria-label="Filter nomor anggota atau NIK"
                    value={filters.memberNo || ""}
                    onChange={(e) => onFilterChange?.("memberNo", e.target.value)}
                    className="bg-white border-1"
                  />
                </>,
              )}
              {renderFilterCell(
                "full_name",
                <>
                  <label htmlFor="filter-name-contact" className="visually-hidden">Filter nama, nomor telepon, atau email</label>
                  <Form.Control
                    id="filter-name-contact"
                    size="sm"
                    type="text"
                    name="anggota-search"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    placeholder="Cari Nama/HP/Email..."
                    aria-label="Filter nama, nomor telepon, atau email anggota"
                    value={filters.nameOrContact || ""}
                    onChange={(e) => onFilterChange?.("nameOrContact", e.target.value)}
                    className="bg-white border-1"
                  />
                </>,
              )}
              {renderFilterCell(
                "member_type",
                <>
                  <label htmlFor="filter-type" className="visually-hidden">Filter jenis anggota</label>
                  <Form.Select
                    id="filter-type"
                    size="sm"
                    name="anggota-search"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    value={filters.type || ""}
                    aria-label="Filter jenis anggota"
                    onChange={(e) => onFilterChange?.("type", e.target.value)}
                    className="bg-white border-1"
                  >
                    <option value="">Semua</option>
                    <option value="reguler">Reguler</option>
                    <option value="luar biasa">Luar Biasa</option>
                  </Form.Select>
                </>,
              )}
              {renderFilterCell(
                "roles",
                <>
                  <label htmlFor="filter-role" className="visually-hidden">Filter peran atau role anggota</label>
                  <Form.Control
                    id="filter-role"
                    size="sm"
                    type="text"
                    name="anggota-search"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    placeholder="Filter Peran..."
                    aria-label="Filter peran atau role anggota"
                    value={filters.role || ""}
                    onChange={(e) => onFilterChange?.("role", e.target.value)}
                    className="bg-white border-1"
                  />
                </>,
              )}
              {renderFilterCell(
                "join_date",
                <>
                  <label htmlFor="filter-join-date" className="visually-hidden">Filter tahun atau bulan bergabung</label>
                  <Form.Control
                    id="filter-join-date"
                    size="sm"
                    type="text"
                    name="anggota-search"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    placeholder="Cari Thn/Bln..."
                    aria-label="Filter tahun atau bulan bergabung"
                    value={filters.joinDate || ""}
                    onChange={(e) => onFilterChange?.("joinDate", e.target.value)}
                    className="bg-white border-1"
                  />
                </>,
              )}
              {renderFilterCell(
                "status",
                <>
                  <label htmlFor="filter-status" className="visually-hidden">Filter status anggota</label>
                  <Form.Select
                    id="filter-status"
                    size="sm"
                    name="anggota-search"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    value={filters.status || ""}
                    aria-label="Filter status anggota"
                    onChange={(e) => onFilterChange?.("status", e.target.value)}
                    className="bg-white border-1"
                  >
                    <option value="">Semua</option>
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                    <option value="ditolak">Ditolak</option>
                  </Form.Select>
                </>,
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: SKELETON_ROWS }, (_, i) => (
                <tr key={`skeleton-${i}`} aria-hidden="true" className="members-skeleton-row">
                  <td className="text-center"><div className="skeleton skeleton-box" /></td>
                  <td className="text-center"><div className="skeleton skeleton-circle" /></td>
                  <td><div className="skeleton skeleton-line w-60" /></td>
                  <td>
                    <div className="skeleton skeleton-line w-70 mb-1" />
                    <div className="skeleton skeleton-line w-40" />
                  </td>
                  <td><div className="skeleton skeleton-pill" /></td>
                  <td><div className="skeleton skeleton-line w-50" /></td>
                  <td><div className="skeleton skeleton-line w-60" /></td>
                  <td><div className="skeleton skeleton-pill w-70" /></td>
                </tr>
              ))
            ) : totalItems === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-5 text-muted">
                  <div className="py-3">
                    <p className="mb-1 fw-medium text-dark">Tidak ada data anggota yang cocok.</p>
                    {hasAnyFilter ? (
                      <>
                        <small className="text-muted d-block mb-1">
                          Filter aktif:
                        </small>
                        <p className="small text-dark fw-semibold mb-2 px-3">
                          {filterSummary}
                        </p>
                      </>
                    ) : (
                      <small className="text-muted d-block mb-2">
                        Belum ada anggota terdaftar di sistem.
                      </small>
                    )}
                    {hasAnyFilter && (
                      <Button
                        variant="link"
                        size="sm"
                        className="p-0 text-decoration-none"
                        onClick={onResetFilters}
                      >
                        Reset Semua Pencarian
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedMembers.map((m) => {
                const roles =
                  m.roleAssignments && m.roleAssignments.length > 0
                    ? m.roleAssignments.map((ra) => ra.role?.role_name).filter(Boolean)
                    : [];

                const isSelected = selectedMemberIds.includes(m.member_id);

                return (
                  <tr key={m.member_id} className={isSelected ? "table-primary bg-opacity-10" : ""}>
                    <td className="text-center">
                      <Form.Check
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectMember?.(m.member_id)}
                        aria-label={`Pilih ${m.full_name || "anggota"}`}
                      />
                    </td>
                    {renderRowActions(m)}
                    <td>
                      <div className="fw-bold text-primary font-monospace">
                        {m.member_no || `${m.member_id?.substring(0, 8)}...`}
                      </div>
                      {m.nik_ktp && (
                        <small className="text-muted d-flex align-items-center gap-1">
                          <IdentificationCard size={14} weight="bold" aria-hidden="true" /> {maskSensitiveData(m.nik_ktp, { visibleChars: 4 })}
                        </small>
                      )}
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        {/* Avatar initials circle */}
                        <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-label-lg shrink-0">
                          {getInitials(m.full_name)}
                        </div>
                        <div>
                          <div className="fw-semibold text-dark">{m.full_name}</div>
                          <div className="font-body-sm text-body-sm text-muted">
                            {m.email} • {m.phone_number}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge
                        bg={
                          String(m.member_type || "").toLowerCase().includes("reguler")
                            ? "primary"
                            : "warning"
                        }
                        className="px-3 py-1 rounded-pill members-type-badge"
                      >
                        {m.member_type || "Reguler"}
                      </Badge>
                    </td>
                    <td>
                      {roles.length > 0 ? (
                        <div className="d-flex flex-wrap gap-1">
                          {roles.map((r, i) => (
                            <Badge key={i} bg="light" text="dark" className="border">
                              {r}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted small">Anggota</span>
                      )}
                    </td>
                    <td className="text-muted small">
                      {formatDate
                        ? formatDate(m.join_date || m.created_at || m.createdAt)
                        : (m.join_date || "-")}
                    </td>
                    <td>
                      {m.status?.status_name === "Aktif" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-primary-fixed/40 text-on-primary-fixed-variant font-label-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                          {m.status?.status_name || "Aktif"}
                        </span>
                      ) : m.status?.status_name === "Menunggu" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                          {m.status?.status_name || "Menunggu"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-error-container text-on-error-container font-label-md">
                          <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                          {m.status?.status_name || "Non-Aktif"}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>

      {/* Mobile: kartu per anggota (< 768px) */}
      <div className="members-card-list d-md-none">
        {loading ? (
          Array.from({ length: 4 }, (_, i) => (
            <div key={`card-skeleton-${i}`} aria-hidden="true" className="members-card members-skeleton-row">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="skeleton skeleton-line w-40" />
                <div className="skeleton skeleton-pill w-20" />
              </div>
              <div className="skeleton skeleton-line w-70 mb-2" />
              <div className="skeleton skeleton-line w-50" />
            </div>
          ))
        ) : totalItems === 0 ? (
          <div className="members-card text-center py-4 text-muted">
            <p className="mb-1 fw-medium text-dark">Tidak ada data anggota yang cocok.</p>
            {hasAnyFilter ? (
              <>
                <small className="d-block mb-1">Filter aktif:</small>
                <p className="small text-dark fw-semibold mb-2">{filterSummary}</p>
                <Button variant="link" size="sm" className="p-0 text-decoration-none" onClick={onResetFilters}>
                  Reset Semua Pencarian
                </Button>
              </>
            ) : (
              <small>Belum ada anggota terdaftar di sistem.</small>
            )}
          </div>
        ) : (
          paginatedMembers.map((m) => {
            const roles =
              m.roleAssignments && m.roleAssignments.length > 0
                ? m.roleAssignments.map((ra) => ra.role?.role_name).filter(Boolean)
                : [];
            const isSelected = selectedMemberIds.includes(m.member_id);
            const statusColor =
              String(m.status?.status_name || "").toUpperCase() === "AKTIF" ? "success" : "secondary";

            return (
              <div
                key={m.member_id}
                className={`card members-card ${isSelected ? "members-card-selected" : ""} border-0 shadow-sm`}
              >
                <div className="card-body p-3">
                  <div className="d-flex align-items-start gap-3">
                    <div className="flex-shrink-0" style={{ width: 44, height: 44 }}>
                      <span
                        className="d-flex align-items-center justify-content-center rounded-circle fw-bold"
                        style={{
                          width: 44,
                          height: 44,
                          fontSize: "1rem",
                          lineHeight: 1,
                          backgroundColor: "#0d6efd",
                          color: "#fff",
                        }}
                      >
                        {getInitials(m.full_name)}
                      </span>
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-baseline gap-2">
                        <div className="fw-semibold text-dark text-break">{m.full_name || "-"}</div>
                        <Badge bg={statusColor}>
                          {m.status?.status_name || "Aktif"}
                        </Badge>
                      </div>
                      <div className="small text-truncate mt-1 text-muted d-flex align-items-center gap-1">
                        <span
                          className="text-nowrap"
                          style={{ fontSize: "0.75rem", fontWeight: 600, color: "#6c757d" }}
                        >
                          No. KOP
                        </span>{" "}
                        <span className="fw-bold text-primary font-monospace">
                          {m.member_no || `${m.member_id?.substring(0, 8)}...`}
                        </span>
                        {m.nik_ktp && (
                          <>
                            {" · "}
                            <span className="text-nowrap" style={{ fontSize: "0.75rem", fontWeight: 600, color: "#6c757d" }}>
                              NIK
                            </span>{" "}
                            {maskSensitiveData(m.nik_ktp, { visibleChars: 4 })}
                          </>
                        )}
                      </div>
                      {m.email && (
                        <div className="small text-truncate mt-1 text-muted d-flex align-items-center gap-1">
                          <Envelope size={13} weight="bold" aria-hidden="true" /> {m.email}
                        </div>
                      )}
                      <div className="d-flex flex-wrap align-items-center gap-2 text-muted small mt-2">
                        {m.phone_number && (
                          <span className="d-inline-flex align-items-center gap-1">
                            <Phone size={13} weight="bold" aria-hidden="true" /> {maskSensitiveData(m.phone_number, { visibleChars: 4 })}
                          </span>
                        )}
                        {m.nik_ktp ? (
                          <span className="d-inline-flex align-items-center gap-1">
                            <IdentificationCard size={13} weight="bold" aria-hidden="true" /> {maskSensitiveData(m.nik_ktp, { visibleChars: 4 })}
                          </span>
                        ) : (
                          <span className="d-inline-flex align-items-center gap-1">
                            <IdentificationCard size={13} weight="bold" aria-hidden="true" />{"-"}
                          </span>
                        )}
                      </div>
                      <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                        <Badge
                          bg={
                            String(m.member_type || "").toLowerCase().includes("reguler")
                              ? "primary"
                              : "warning"
                          }
                          className="rounded-pill members-type-badge"
                        >
                          {m.member_type || "Reguler"}
                        </Badge>
                        {roles.map((r, i) => (
                          <Badge key={i} bg="light" text="dark" className="border">
                            {r}
                          </Badge>
                        ))}
                        <span className="text-muted small">
                          Bergabung:{" "}
                          {formatDate
                            ? formatDate(m.join_date || m.created_at || m.createdAt)
                            : (m.join_date || "-")}
                        </span>
                      </div>
                    </div>
                    <div className="d-flex flex-column gap-2 align-items-end">
                      <Button
                        variant="light"
                        size="sm"
                        className="members-icon-btn text-primary border shadow-none"
                        onClick={() => onSelectMember(m)}
                        title="Lihat Detail Profil Lengkap"
                        aria-label={`Lihat detail profil ${m.full_name || "anggota"}`}
                      >
                        <Eye size={20} weight="bold" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="light"
                        size="sm"
                        className="members-icon-btn text-warning-emphasis border shadow-none"
                        onClick={() => onEditRole?.(m)}
                        title="Ubah Role / Peran Anggota"
                        aria-label={`Ubah role atau peran ${m.full_name || "anggota"}`}
                      >
                        <UserGear size={20} weight="bold" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="light"
                        size="sm"
                        className="members-icon-btn text-warning-emphasis border shadow-none"
                        onClick={() => onEditMember?.(m)}
                        title="Edit Data Anggota"
                        aria-label={`Edit data ${m.full_name || "anggota"}`}
                      >
                        <Pencil size={20} weight="bold" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {!loading && totalItems > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          pageSizeOptions={[10, 25, 50]}
          entityLabel="anggota"
          ariaLabel="Pagination anggota"
        />
      )}
    </>
  );
};

export default memo(MembersTable);