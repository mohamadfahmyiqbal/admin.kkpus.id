import { useState, useMemo } from "react";
import { Users } from "phosphor-react";
import ArisanBatchFilterHeader from "./table/ArisanBatchFilterHeader";
import ArisanBatchRow, { monthNames } from "./table/ArisanBatchRow";
import ArisanBatchPagination from "./table/ArisanBatchPagination";

const initialFilterState = {
  periode: "",
  kategori: "",
  nama: "",
  peserta: "",
  term: "",
  setoran: "",
  keberangkatan: "",
  total: "",
  status: "",
};

const ArisanBatchTable = ({
  batches = [],
  loading = false,
  onAddNew,
  onViewParticipant,
  onViewDraw,
  onEdit,
  onDelete,
}) => {
  const [filter, setFilter] = useState(initialFilterState);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const handleFilterChange = (field, val) => {
    setFilter((prev) => ({ ...prev, [field]: val }));
    setCurrentPage(1);
  };

  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const periodStr = `${
        b.period_start_month ? monthNames[b.period_start_month - 1] : ""
      } ${b.period_start_year}`.toLowerCase();
      const catStr = (b.category || "Arisan").toLowerCase();
      const nameStr = `${b.program_name} ${b.batch_name}`.toLowerCase();
      const participantStr = `${b.participant_count || 0}/${
        b.participants_quota
      }`.toLowerCase();
      const termStr = String(b.cooperation_months).toLowerCase();
      const setoranStr = String(b.monthly_installment).toLowerCase();
      const berangkatStr = String(b.jumlah_keberangkatan || "-").toLowerCase();
      const totalStr = String(b.target_amount).toLowerCase();
      const statusStr = (b.status || "").toLowerCase();

      return (
        periodStr.includes(filter.periode.toLowerCase()) &&
        catStr.includes(filter.kategori.toLowerCase()) &&
        nameStr.includes(filter.nama.toLowerCase()) &&
        participantStr.includes(filter.peserta.toLowerCase()) &&
        termStr.includes(filter.term.toLowerCase()) &&
        setoranStr.includes(filter.setoran.toLowerCase()) &&
        berangkatStr.includes(filter.keberangkatan.toLowerCase()) &&
        totalStr.includes(filter.total.toLowerCase()) &&
        statusStr.includes(filter.status.toLowerCase())
      );
    });
  }, [batches, filter]);

  const totalPages = Math.ceil(filteredBatches.length / pageSize);
  const pagedBatches = useMemo(() => {
    return filteredBatches.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize
    );
  }, [filteredBatches, currentPage]);

  return (
    <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left align-middle border-collapse">
          <caption className="sr-only">
            Daftar batch arisan meliputi periode, kategori, nama, peserta, term, setoran, keberangkatan, total, dan status
          </caption>
          <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase">
            <ArisanBatchFilterHeader
              filter={filter}
              onFilterChange={handleFilterChange}
            />
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {loading ? (
              <tr>
                <td colSpan="10" className="text-center py-12">
                  <div className="inline-flex items-center gap-2">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                    <span className="text-neutral-500 text-sm">Memuat data...</span>
                  </div>
                </td>
              </tr>
            ) : filteredBatches.length === 0 ? (
              <tr>
                <td colSpan="10" className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <Users size={48} className="text-neutral-300 mb-2 opacity-50" aria-hidden="true" />
                    <p className="text-neutral-500 text-sm mb-3">
                      Data tidak ditemukan atau belum ada batch arisan.
                    </p>
                    <button
                      type="button"
                      onClick={onAddNew}
                      className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Buat Batch Baru
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              pagedBatches.map((b) => (
                <ArisanBatchRow
                  key={b.arisan_batch_id}
                  batch={b}
                  onViewParticipant={onViewParticipant}
                  onViewDraw={onViewDraw}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      <ArisanBatchPagination
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={filteredBatches.length}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default ArisanBatchTable;
