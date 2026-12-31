import { User, ClockCounterClockwise, Receipt } from "phosphor-react";

const DetailRow = ({ label, value, valueClass }) => (
  <div className="px-4 py-3 flex justify-between items-center border-b border-neutral-200 bg-transparent">
    <span className="text-neutral-500 text-xs font-medium">{label}</span>
    <span className={`font-bold text-neutral-900 small text-right ${valueClass || ""}`}>{value}</span>
  </div>
);

const InvestasiDetailsSection = ({ transaction, formatCurrency }) => {
  return (
    <>
      {/* Member Info */}
      <div className="mb-4">
        <h6 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
          <User size={18} className="text-neutral-500" weight="fill" aria-hidden="true" />
          Informasi Anggota
        </h6>
        <div className="border rounded-2xl overflow-hidden bg-white shadow-sm" style={{ borderColor: "#f1f5f9" }}>
          <DetailRow label="Nama Lengkap" value={transaction.name || transaction.member_name} />
          <DetailRow label="ID Anggota" value={transaction.member_id || transaction.id} />
          <DetailRow label="Tipe Anggota" value={transaction.member_type || "Anggota Reguler"} />
        </div>
      </div>

      {/* Transaction Detail */}
      <div className="mb-4">
        <h6 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
          <ClockCounterClockwise size={18} className="text-neutral-500" weight="fill" aria-hidden="true" />
          Rincian Transaksi
        </h6>
        <div className="border rounded-2xl overflow-hidden bg-white shadow-sm" style={{ borderColor: "#f1f5f9" }}>
          <DetailRow label="Kategori" value={transaction.item || "Investasi Sukuk"} />
          <DetailRow label="Tanggal Pengajuan">
            {new Date(transaction.date || transaction.created_at).toLocaleString(
              "id-ID",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }
            )}
          </DetailRow>
          <DetailRow label="Nominal Investasi" value={formatCurrency(transaction.amount)} valueClass="text-green-600" />
        </div>
      </div>

      {/* Sukuk Detail */}
      <div className="mb-4">
        <h6 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
          <Receipt size={18} className="text-neutral-500" weight="fill" aria-hidden="true" />
          Detail Sukuk
        </h6>
        <div className="border rounded-2xl overflow-hidden bg-white shadow-sm" style={{ borderColor: "#f1f5f9" }}>
          <DetailRow label="Nama Sukuk" value={transaction.sukuk_name || "-"} />
          <DetailRow label="Penerbit" value={transaction.sukuk_publisher || "Pemerintah RI / Koperasi"} />
          <DetailRow label="Jenis" value={transaction.sukuk_type || "Sukuk Ritel"} />
          <DetailRow label="Imbal Hasil" value={`${transaction.sukuk_yield || 0}%`} />
        </div>
      </div>
    </>
  );
};

export default InvestasiDetailsSection;
