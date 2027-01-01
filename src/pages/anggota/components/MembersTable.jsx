import { useCallback, memo } from "react";
import TablePagination from "../../../components/ui/TablePagination";
import {
  Eye,
  CaretUp,
  CaretDown,
  ArrowsDownUp,
  Phone,
  EnvelopeSimple,
  IdentificationCard,
  X,
  UserGear,
  Pencil,
} from "phosphor-react";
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

const FILTER_LABELS = {
  memberNo: "No. Anggota / NIK",
  nameOrContact: "Nama / Kontak",
  type: "Jenis Anggota",
  role: "Peran",
  joinDate: "Bergabung",
  status: "Status",
};

const badgeVariant = (kind) => {
  switch (kind) {
    case "primary":
      return "bg-navy-500 text-white px-3 py-1 rounded-full font-bold";
    case "success":
      return "bg-emerald-500 text-white px-3 py-1 rounded-full font-bold";
    case "secondary":
      return "bg-neutral-500 text-white px-3 py-1 rounded-full font-bold";
    case "light":
      return "bg-neutral-200 border border-neutral-300 text-neutral-900 px-3 py-1 rounded-full font-bold";
    default:
      return "bg-neutral-200 text-neutral-900 px-3 py-1 rounded-full font-bold";
  }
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


  const renderSortIcon = useCallback((key) => {
    const isSorted = sortConfig && sortConfig.key === key;
    const direction = isSorted ? sortConfig.direction : "unsorted";

    if (!isSorted) {
      return (
        <ArrowsDownUp
          size={16}
          className="text-neutral-400 ml-1 opacity-50"
          weight="bold"
          aria-hidden="true"
        />
      );
    }
    return direction === "asc" ? (
      <CaretUp size={16} className="text-navy-500 ml-1" weight="bold" aria-hidden="true" />
    ) : (
      <CaretDown size={16} className="text-navy-500 ml-1" weight="bold" aria-hidden="true" />
    );
  }, [sortConfig]);

  const activeFilterEntries = Object.entries(filters).filter(([, v]) => Boolean(v));
  const hasAnyFilter = activeFilterEntries.length > 0;

  const filterSummary = activeFilterEntries
    .map(([key, value]) => `${FILTER_LABELS[key] || key}: "${value}"`)
    .join(" · ");

  const filterInput = (id, name, placeholder, ariaLabel, value, onChange) => (
    <input
      id={id}
      name={name}
      autoComplete="off"
      data-lpignore="true"
      data-1p-ignore="true"
      type="text"
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={value || ""}
      onChange={onChange}
      className="w-full px-2 py-1.5 text-xs border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-navy-500 outline-none transition-colors"
    />
  );

  const filterSelect = (id, name, options, value, onChange, ariaLabel) => (
    <select
      id={id}
      name={name}
      autoComplete="off"
      data-lpignore="true"
      data-1p-ignore="true"
      value={value || ""}
      aria-label={ariaLabel || id}
      onChange={onChange}
      className="w-full px-2 py-1.5 text-xs border border-neutral-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-navy-500 outline-none transition-colors"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  const renderRowActions = (m) => (
    <td className="w-32 text-center members-actions-cell">
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          className="members-icon-btn text-navy-500 border rounded-lg p-1.5 shadow-none transition-colors"
          onClick={() => onSelectMember(m)}
          title="Lihat Detail Profil Lengkap"
          aria-label={`Lihat detail profil ${m.full_name || "anggota"}`}
        >
          <Eye size={20} weight="bold" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="members-icon-btn text-amber-600 border rounded-lg p-1.5 shadow-none transition-colors"
          onClick={() => onEditRole?.(m)}
          title="Ubah Role / Peran Anggota"
          aria-label={`Ubah role atau peran ${m.full_name || "anggota"}`}
        >
          <UserGear size={20} weight="bold" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="members-icon-btn text-amber-600 border rounded-lg p-1.5 shadow-none transition-colors"
          onClick={() => onEditMember?.(m)}
          title="Edit Data Anggota"
          aria-label={`Edit data ${m.full_name || "anggota"}`}
        >
          <Pencil size={20} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </td>
  );

  return (
    <>
      <span
        ref={tableHeadingRef}
        tabIndex={-1}
        className="sr-only members-table-heading"
        aria-label="Daftar anggota koperasi"
      >
        Daftar anggota koperasi
      </span>

      {/* Desktop / tablet: tabel 8 kolom */}
      <div className="overflow-x-auto members-table-desktop">
        <table className="w-full text-sm mb-0" aria-label="Daftar anggota koperasi">
          <caption className="sr-only">
            Tabel daftar anggota koperasi dengan filter per kolom, pengurutan, dan aksi detail serta ubah role per baris.
          </caption>
          <thead className="bg-neutral-100 dark:bg-neutral-800">
            <tr>
              <th className="text-center py-2 w-12" scope="col">
                <input
                  type="checkbox"
                  checked={isCurrentPageAllSelected}
                  onChange={(e) =>
                    onToggleSelectAll?.(
                      paginatedMembers.map((m) => m.member_id),
                      e.target.checked
                    )
                  }
                  title="Pilih semua di halaman ini"
                  aria-label="Pilih semua anggota di halaman ini"
                  className="rounded border-neutral-300 text-navy-500 focus:ring-navy-500"
                />
              </th>
              <th className="py-2 text-right w-24" scope="col">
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
                    className={`select-none text-nowrap members-sort-head`}
                    style={{ width: col.width }}
                  >
                    <button
                      type="button"
                      className="members-sort-btn flex items-center gap-1 text-left py-2 px-2 text-sm font-medium text-neutral-700 hover:text-navy-600 transition-colors"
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
                    className={`text-nowrap members-sort-head py-2 px-2 text-sm font-medium text-neutral-700`}
                    style={{ width: col.width }}
                  >
                    {col.label}
                  </th>
                ),
              )}
            </tr>

            <tr className="bg-neutral-100/50 dark:bg-neutral-800/50">
              <th className="text-center py-2" scope="col">
                {/* spacer kolom checkbox */}
              </th>
              <th className="py-2 px-1 text-center" scope="col">
                {hasAnyFilter && (
                  <button
                    type="button"
                    className="border border-red-500 text-red-500 hover:bg-red-50 text-xs px-2 py-1 rounded transition-colors members-icon-btn"
                    onClick={onResetFilters}
                    title="Reset Semua Pencarian Kolom"
                    aria-label="Reset semua filter pencarian"
                  >
                    <X size={20} weight="bold" aria-hidden="true" />
                  </button>
                )}
              </th>
              {COLUMNS.map((col) => {
                const filterProps = {
                  member_no: {
                    id: "filter-member-no",
                    label: "Filter nomor anggota atau NIK",
                    placeholder: "Cari No/NIK...",
                    aria: "Filter nomor anggota atau NIK",
                    key: "memberNo",
                    type: "input",
                  },
                  full_name: {
                    id: "filter-name-contact",
                    label: "Filter nama, nomor telepon, atau email",
                    placeholder: "Cari Nama/HP/Email...",
                    aria: "Filter nama, nomor telepon, atau email anggota",
                    key: "nameOrContact",
                    type: "input",
                  },
                  member_type: {
                    id: "filter-type",
                    label: "Filter jenis anggota",
                    placeholder: null,
                    aria: "Filter jenis anggota",
                    key: "type",
                    type: "select",
                    options: ["Semua", "Reguler", "Luar Biasa"],
                  },
                  roles: {
                    id: "filter-role",
                    label: "Filter peran atau role anggota",
                    placeholder: "Filter Peran...",
                    aria: "Filter peran atau role anggota",
                    key: "role",
                    type: "input",
                  },
                  join_date: {
                    id: "filter-join-date",
                    label: "Filter tahun atau bulan bergabung",
                    placeholder: "Cari Thn/Bln...",
                    aria: "Filter tahun atau bulan bergabung",
                    key: "joinDate",
                    type: "input",
                  },
                  status: {
                    id: "filter-status",
                    label: "Filter status anggota",
                    placeholder: null,
                    aria: "Filter status anggota",
                    key: "status",
                    type: "select",
                    options: ["Semua", "Aktif", "Nonaktif"],
                  },
                }[col.key];
                return (
                  <th
                    key={`filter-${col.key}`}
                    scope="col"
                    className={`py-2 px-1 members-filter-cell`}
                    style={{ width: col.width }}
                  >
                    {filterProps.type === "select" ? (
                      filterSelect(
                        filterProps.id,
                        "anggota-search",
                        filterProps.options,
                        filters[filterProps.key] || "",
                        (e) => onFilterChange?.(filterProps.key, e.target.value),
                        filterProps.aria
                      )
                    ) : (
                      filterInput(
                        filterProps.id,
                        "anggota-search",
                        filterProps.placeholder,
                        filterProps.aria,
                        filters[filterProps.key] || "",
                        (e) => onFilterChange?.(filterProps.key, e.target.value)
                      )
                    )}
                  </th>
                );
              })}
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
                <td colSpan="8" className="text-center py-5 text-neutral-500">
                  <div className="py-3">
                    <p className="mb-1 font-medium text-neutral-900">
                      Tidak ada data anggota yang cocok.
                    </p>
                    {hasAnyFilter ? (
                      <>
                        <small className="text-neutral-500 block mb-1">
                          Filter aktif:
                        </small>
                        <p className="small text-neutral-900 font-medium mb-2 px-3">
                          {filterSummary}
                        </p>
                      </>
                    ) : (
                      <small className="text-neutral-500 block mb-2">
                        Belum ada anggota terdaftar di sistem.
                      </small>
                    )}
                    {hasAnyFilter && (
                      <button
                        type="button"
                        className="text-navy-600 text-xs p-0 underline underline-offset-4 hover:text-navy-800"
                        onClick={onResetFilters}
                      >
                        Reset Semua Pencarian
                      </button>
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
                  <tr
                    key={m.member_id}
                    className={isSelected ? "bg-navy-500/10" : ""}
                  >
                    <td className="text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectMember?.(m.member_id)}
                        aria-label={`Pilih ${m.full_name || "anggota"}`}
                        className="rounded border-neutral-300 text-navy-500 focus:ring-navy-500"
                      />
                    </td>
                    {renderRowActions(m)}
                    <td>
                      <div className="font-bold text-navy-500 font-monospace">
                        {m.member_no || `${m.member_id?.substring(0, 8)}...`}
                      </div>
                      {m.nik_ktp && (
                        <small className="text-neutral-500 flex items-center gap-1">
                          <IdentificationCard size={14} weight="bold" aria-hidden="true" />
                          {maskSensitiveData(m.nik_ktp, { visibleChars: 4 })}
                        </small>
                      )}
                    </td>
                    <td>
                      <div className="font-semibold text-neutral-900">{m.full_name}</div>
                      <div className="flex flex-wrap items-center gap-2 text-neutral-500 text-xs">
                        {m.phone_number && (
                          <span className="inline-flex items-center gap-1">
                            <Phone size={13} weight="bold" aria-hidden="true" />
                            {maskSensitiveData(m.phone_number, { visibleChars: 4 })}
                          </span>
                        )}
                        {m.email && (
                          <span className="inline-flex items-center gap-1 text-neutral-500 text-xs members-email">
                            <EnvelopeSimple size={13} weight="bold" aria-hidden="true" />
                            {maskSensitiveData(m.email, { visibleChars: 4 })}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`px-3 py-1 rounded-full font-bold ${badgeVariant(
                        String(m.member_type || "").toLowerCase().includes("reguler")
                          ? "primary"
                          : "warning"
                      )}`}>
                        {m.member_type || "Reguler"}
                      </span>
                    </td>
                    <td>
                      {roles.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {roles.map((r, i) => (
                            <span
                              key={i}
                              className="bg-neutral-200 border border-neutral-300 text-neutral-900 px-2 py-0.5 rounded text-xs font-medium"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-neutral-500 text-xs">Anggota</span>
                      )}
                    </td>
                    <td className="text-neutral-500 text-xs">
                      {formatDate
                        ? formatDate(m.join_date || m.created_at || m.createdAt)
                        : (m.join_date || "-")}
                    </td>
                    <td>
                      <span className={`px-3 py-1 rounded-full font-bold ${badgeVariant(
                        String(m.status?.status_name || "").toUpperCase() === "AKTIF"
                          ? "success"
                          : "secondary"
                      )}`}>
                        {m.status?.status_name || "Aktif"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile: kartu per anggota (< 768px) */}
      <div className="members-card-list block md:hidden">
        {loading ? (
          Array.from({ length: 4 }, (_, i) => (
            <div key={`card-skeleton-${i}`} aria-hidden="true" className="members-card members-skeleton-row">
              <div className="flex justify-between items-center mb-2">
                <div className="skeleton skeleton-line w-40" />
                <div className="skeleton skeleton-pill w-20" />
              </div>
              <div className="skeleton skeleton-line w-70 mb-2" />
              <div className="skeleton skeleton-line w-50" />
            </div>
          ))
        ) : totalItems === 0 ? (
          <div className="members-card text-center py-4 text-neutral-500">
            <p className="mb-1 font-medium text-neutral-900">
              Tidak ada data anggota yang cocok.
            </p>
            {hasAnyFilter ? (
              <>
                <small className="text-neutral-500 block mb-1">Filter aktif:</small>
                <p className="small text-neutral-900 font-medium mb-2">
                  {filterSummary}
                </p>
                <button
                  type="button"
                  className="text-navy-600 text-xs p-0 underline underline-offset-4 hover:text-navy-800"
                  onClick={onResetFilters}
                >
                  Reset Semua Pencarian
                </button>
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

            return (
              <div
                key={m.member_id}
                className={`members-card ${isSelected ? "members-card-selected" : ""}`}
              >
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-neutral-900 break-words">
                      {m.full_name || "-"}
                    </div>
                    <div className="font-bold text-navy-500 font-monospace text-xs">
                      {m.member_no || `${m.member_id?.substring(0, 8)}...`}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelectMember?.(m.member_id)}
                    aria-label={`Pilih ${m.full_name || "anggota"}`}
                    className="rounded border-neutral-300 text-navy-500 focus:ring-navy-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`rounded-full font-bold ${badgeVariant(
                    String(m.status?.status_name || "").toUpperCase() === "AKTIF"
                      ? "success"
                      : "secondary"
                  )}`}>
                    {m.status?.status_name || "Aktif"}
                  </span>
                  <span className={`rounded-full font-bold ${badgeVariant(
                    String(m.member_type || "").toLowerCase().includes("reguler")
                      ? "primary"
                      : "warning"
                  )}`}>
                    {m.member_type || "Reguler"}
                  </span>
                  {roles.map((r, i) => (
                    <span
                      key={i}
                      className="bg-neutral-200 border border-neutral-300 text-neutral-900 px-2 py-0.5 rounded text-xs font-medium"
                    >
                      {r}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-neutral-500 text-xs mb-3">
                  {m.phone_number && (
                    <span className="inline-flex items-center gap-1">
                      <Phone size={13} weight="bold" aria-hidden="true" />
                      {maskSensitiveData(m.phone_number, { visibleChars: 4 })}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <IdentificationCard size={13} weight="bold" aria-hidden="true" />
                    {m.nik_ktp ? maskSensitiveData(m.nik_ktp, { visibleChars: 4 }) : "-"}
                  </span>
                </div>

                <div className="flex justify-between items-center gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-700">
                  <small className="text-neutral-500">
                    Bergabung: {formatDate ? formatDate(m.join_date || m.created_at) : (m.join_date || "-")}
                  </small>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="members-icon-btn text-navy-500 border rounded-lg p-1.5 shadow-none transition-colors"
                      onClick={() => onSelectMember(m)}
                      title="Lihat Detail Profil Lengkap"
                      aria-label={`Lihat detail profil ${m.full_name || "anggota"}`}
                    >
                      <Eye size={20} weight="bold" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="members-icon-btn text-amber-600 border rounded-lg p-1.5 shadow-none transition-colors"
                      onClick={() => onEditRole?.(m)}
                      title="Ubah Role / Peran Anggota"
                      aria-label={`Ubah role atau peran ${m.full_name || "anggota"}`}
                    >
                      <UserGear size={20} weight="bold" aria-hidden="true" />
                    </button>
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
          entityLabel="anggota"
          ariaLabel="Pagination anggota"
        />
      )}
    </>
  );
};

export default memo(MembersTable);