import TailwindModal from "../../../../components/ui/TailwindModal";
import { Info } from "phosphor-react";

export const MemberInfoModal = ({ show, onHide, member, formatRupiah }) => (
  <TailwindModal show={show} onHide={onHide} size="md" className="border-none shadow-lg">
    <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
      <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
        <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
          <Info size={22} className="text-info" weight="fill" aria-hidden="true" />
        </div>
        Informasi Pendaftaran Anggota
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
      {member && (
        <div className="grid gap-4">
          <div className="p-3 bg-surface-50 rounded-xl">
            <p className="text-neutral-500 text-xs mb-1">Nama Anggota</p>
            <p className="font-bold text-lg text-neutral-900">{member.nama}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 border border-neutral-200 rounded-xl flex flex-col h-full">
              <p className="text-neutral-500 text-xs mb-1">Kategori</p>
              <p className="font-medium text-neutral-900">{member.kategori}</p>
            </div>
            <div className="p-3 border border-neutral-200 rounded-xl flex flex-col h-full">
              <p className="text-neutral-500 text-xs mb-1">Durasi</p>
              <p className="font-medium text-neutral-900">{member.term}</p>
            </div>
            <div className="p-3 border border-neutral-200 rounded-xl flex flex-col h-full">
              <p className="text-neutral-500 text-xs mb-1">Target Nominal</p>
              <p className="font-medium text-emerald-600">{formatRupiah(member.target)}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl flex justify-between items-center">
              <div>
                <p className="text-emerald-600 text-xs flex items-center gap-1 mb-1 font-bold">
                  Saldo Saat Ini
                </p>
                <p className="text-neutral-500 text-xs">
                  Kekurangan: {formatRupiah(member.kekurangan)}
                </p>
              </div>
              <p className="font-bold text-emerald-600 text-xl">{formatRupiah(member.saldo)}</p>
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

export { MemberTransactionsModal } from "../TabunganDetailModals";
export default MemberInfoModal;