import React, { useState } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { Users, Info, Receipt } from "phosphor-react";
import TablePagination from "../../../components/ui/TablePagination";
import { MemberInfoModal, MemberTransactionsModal } from "./details/MemberInfoModal";

export const ProgramDetailModal = ({
  show,
  onHide,
  selectedRow,
  formatRupiah,
}) => (
  <TailwindModal show={show} onHide={onHide} size="md" className="border-none shadow-lg">
    <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
      <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
        <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
          <Info size={24} className="text-info" weight="fill" aria-hidden="true" />
        </div>
        Informasi Program Tabungan
      </h3>
      <button
        type="button"
        onClick={onHide}
        className="text-neutral-400 hover:text-neutral-600 transition-colors"
        aria-label="Tutup"
      >
        &times;
      </button>
    </div>

    <div className="p-4 px-4 pb-4">
      {selectedRow && (
        <div className="grid gap-4">
          <div className="p-3 bg-surface-50 rounded-xl">
            <p className="text-neutral-500 text-xs mb-1">Nama Program</p>
            <p className="font-bold text-lg text-neutral-900">{selectedRow.nama}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 border border-neutral-200 rounded-xl flex flex-col h-full">
              <p className="text-neutral-500 text-xs mb-1">Kategori</p>
              <p className="font-medium text-neutral-900">{selectedRow.kategori}</p>
            </div>
            <div className="p-3 border border-neutral-200 rounded-xl flex flex-col h-full">
              <p className="text-neutral-500 text-xs mb-1">Total Saldo Terkumpul</p>
              <p className="font-bold text-emerald-600 text-lg">
                {formatRupiah(selectedRow.saldo)}
              </p>
              <p className="text-neutral-500 text-xs">
                Dari {selectedRow.members?.length || 0} anggota
              </p>
            </div>
          </div>
        </div>
      )}
    </div>

    <div className="border-t border-neutral-200 pt-3 px-4 pb-4">
      <button
        type="button"
        onClick={onHide}
        className="w-full py-2 rounded-xl font-bold bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200"
      >
        Tutup
      </button>
    </div>
  </TailwindModal>
);

export const ProgramMembersModal = ({
  show,
  onHide,
  selectedRow,
  formatRupiah,
}) => {
  const [selectedMember, setSelectedMember] = useState(null);
  const [showMemberInfo, setShowMemberInfo] = useState(false);
  const [showMemberTx, setShowMemberTx] = useState(false);

  const [filter, setFilter] = useState({
    kategori: "",
    nama: "",
    term: "",
    saldo: "",
    kekurangan: "",
    target: "",
    status: "",
  });
  const [page, setPage] = React.useState(1);
  const pageSize = 5;

  const handleFilterChange = (field, val) => {
    setFilter((prev) => ({ ...prev, [field]: val }));
    setPage(1);
  };

  const filteredMembers = (selectedRow?.members || []).filter(
    (m) =>
      (m.kategori || "")
        .toLowerCase()
        .includes(filter.kategori.toLowerCase()) &&
      (m.nama || "").toLowerCase().includes(filter.nama.toLowerCase()) &&
      (m.term || "").toLowerCase().includes(filter.term.toLowerCase()) &&
      (m.saldo?.toString() || "")
        .toLowerCase()
        .includes(filter.saldo.toLowerCase()) &&
      (m.kekurangan?.toString() || "")
        .toLowerCase()
        .includes(filter.kekurangan.toLowerCase()) &&
      (m.target?.toString() || "")
        .toLowerCase()
        .includes(filter.target.toLowerCase()) &&
      (m.status || "").toLowerCase().includes(filter.status.toLowerCase())
  );

  const totalPages = Math.ceil(filteredMembers.length / pageSize);
  const pagedMembers = filteredMembers.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <TailwindModal show={show} onHide={onHide} size="xl" className="border-none shadow-lg">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
          <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
            <Users size={24} className="text-primary" weight="fill" aria-hidden="true" />
          </div>
          Daftar Anggota - {selectedRow?.nama}
        </h3>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>

      <div className="p-4 px-4 pb-4">
        <div className="border border-neutral-200 rounded-xl overflow-hidden border-separate">
          <div className="p-3 bg-surface-50">
            <div className="flex justify-between items-center mb-2">
              <span className="text-neutral-500 text-xs">Kategori</span>
              <span className="font-medium text-neutral-900">{selectedRow?.kategori}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-neutral-500 text-xs">Nama Anggota</span>
              <span className="font-bold text-neutral-900">{selectedRow?.nama}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-neutral-500 text-xs">Durasi</span>
              <span className="font-bold text-neutral-900">{selectedRow?.term} Bulan</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-neutral-500 text-xs">Total Saldo</span>
              <span className="font-bold text-emerald-600 text-lg">{formatRupiah(selectedRow?.saldo)}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-neutral-500 text-xs">Jumlah Anggota</span>
              <span className="font-bold text-neutral-600">{selectedRow?.members?.length || 0}</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Daftar anggota program tabungan meliputi kategori, nama anggota, durasi, total saldo, kekurangan, target nominal, dan status</caption>
              <thead className="bg-surface-50 sticky top-0 z-10">
                <tr>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Action
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Kategori
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Nama Anggota
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Durasi
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Total Saldo
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Kekurangan
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap" scope="col">
                    Target Nominal
                  </th>
                  <th className="px-2 py-2 text-neutral-500 text-xs font-medium text-nowrap text-center" scope="col">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {pagedMembers.length > 0 ? (
                  pagedMembers.map((m, idx) => (
                    <tr key={m.member_saving_target_id || idx}>
                      <td className="px-2 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setSelectedMember(m);
                              setShowMemberInfo(true);
                            }}
                            className="p-1.5 rounded-full border border-neutral-200 text-neutral-500 hover:bg-info hover:text-white transition-colors"
                            title="Informasi Pendaftaran"
                            style={{ width: "32px", height: "32px" }}
                          >
                            <Info size={18} weight="bold" aria-hidden="true" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedMember(m);
                              setShowMemberTx(true);
                            }}
                            className="p-1.5 rounded-full border border-neutral-200 text-primary hover:text-white transition-colors"
                            title="Riwayat Transaksi"
                            style={{ width: "32px", height: "32px" }}
                          >
                            <Receipt size={18} weight="bold" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="px-2 py-3 text-sm font-medium text-neutral-900 text-nowrap">
                        {m.kategori}
                      </td>
                      <td className="px-2 py-3 font-medium text-neutral-900 text-nowrap">
                        {m.nama}
                      </td>
                      <td className="px-2 py-3 text-sm text-neutral-500 text-nowrap">{m.term}</td>
                      <td className="px-2 py-3 font-medium text-emerald-600 text-end text-sm">
                        {formatRupiah(m.saldo)}
                      </td>
                      <td className="px-2 py-3 text-neutral-600 text-end text-sm">
                      {formatRupiah(m.kekurangan)}
                    </td>
                      <td className="px-2 py-3 text-neutral-500 text-end text-sm">
                        {formatRupiah(m.target)}
                      </td>
                      <td className="px-2 py-3 text-center text-sm">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                          m.status === "Aktif" || m.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-600"
                            : m.status === "PENDING"
                              ? "bg-neutral-100 text-neutral-600"
                              : "bg-neutral-100 text-neutral-600"
                        }`}>
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-neutral-500">
                      Data tidak ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredMembers.length > 0 && (
            <TablePagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={filteredMembers.length}
              pageSize={pageSize}
              onPageChange={setPage}
              entityLabel="entri"
              ariaLabel="Pagination anggota tabungan"
            />
          )}
        </div>
      </div>

      <MemberInfoModal
        show={showMemberInfo}
        onHide={() => setShowMemberInfo(false)}
        member={selectedMember}
        formatRupiah={formatRupiah}
      />

      <MemberTransactionsModal
        show={showMemberTx}
        onHide={() => setShowMemberTx(false)}
        member={selectedMember}
        formatRupiah={formatRupiah}
      />
    </TailwindModal>
  );
};