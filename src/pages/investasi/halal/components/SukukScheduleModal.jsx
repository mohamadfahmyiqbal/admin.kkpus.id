import TailwindModal from "../../../../components/ui/TailwindModal";
import { CalendarBlank, Coins, X } from "phosphor-react";

const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const SukukScheduleModal = ({ show, onHide, type, member, issueName }) => {
  if (!member) return null;

  const isPrincipal = type === "pengembalian";
  const title = isPrincipal
    ? "Jadwal Pengembalian Pokok"
    : "Jadwal Imbal Hasil";
  const icon = isPrincipal ? (
    <Coins size={24} aria-hidden="true" />
  ) : (
    <CalendarBlank size={24} aria-hidden="true" />
  );

  const schedules = (() => {
    const list = [];
    const now = new Date();
    if (isPrincipal) {
      const dueDate = new Date(now.setMonth(now.getMonth() + 12));
      list.push({
        id: 1,
        date: dueDate.toISOString().split("T")[0],
        amount: member.amount,
        status: member.status === "PAID" ? "Selesai" : "Menunggu",
        notes: "Pengembalian Pokok Sukuk (Jatuh Tempo)",
      });
    } else {
      const monthlyShare = member.imbal_hasil / 12;
      for (let i = 1; i <= 12; i++) {
        const d = new Date();
        d.setMonth(d.getMonth() + i);
        list.push({
          id: i,
          date: d.toISOString().split("T")[0],
          amount: monthlyShare,
          status: "Menunggu",
          notes: `Distribusi Bagi Hasil Bulan ke-${i}`,
        });
      }
    }
    return list;
  })();

  const totalAmount = schedules.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" centered className="shadow-xl border-none overflow-hidden">
      <div
        className={`px-4 pt-4 pb-3 border-b ${
          isPrincipal ? "bg-emerald-50" : "bg-sky-50"
        } border-neutral-200/50`}
        style={{ borderColor: "rgba(0,0,0,0.05)" }}
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div
              className={`bg-white p-3 rounded-full shadow-sm flex ${isPrincipal ? "text-emerald-600" : "text-sky-600"}`}
            >
              {icon}
            </div>
            <div>
              <h5 className="font-bold mb-1 text-neutral-900">{title}</h5>
              <div className="text-neutral-500 text-xs font-medium">
                {member.member_name} <span className="mx-2">•</span>{" "}
                <span className="text-neutral-400">{issueName}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-white shadow-sm w-8 h-8 text-neutral-600 hover:bg-neutral-100 transition-colors"
            style={{ width: "32px", height: "32px", border: "none" }}
            onClick={onHide}
          >
            <X size={18} className="text-neutral-400" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-0 flex-1 overflow-y-auto">
        <div className="overflow-x-auto" style={{ maxHeight: "60vh" }}>
          <table className="min-w-full align-middle">
            <caption className="sr-only">Jadwal pembayaran sukuk — tanggal, keterangan, nominal, dan status</caption>
            <thead className="bg-neutral-100 sticky top-0 z-10 text-neutral-500 uppercase">
              <tr>
                <th className="py-3 px-4 border-b border-neutral-200">No</th>
                <th className="py-3 border-b border-neutral-200">Tanggal</th>
                <th className="py-3 border-b border-neutral-200">Keterangan</th>
                <th className="py-3 text-end border-b border-neutral-200">Nominal</th>
                <th className="py-3 text-center border-b border-neutral-200 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="border-t border-neutral-200 divide-y divide-neutral-200">
              {schedules.map((s, idx) => (
                <tr
                  key={s.id}
                  className="border-b border-neutral-200 transition-colors duration-200"
                >
                  <td className="px-4 text-neutral-500 text-xs">{idx + 1}</td>
                  <td className="font-medium text-neutral-900">
                    {new Date(s.date).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </td>
                  <td className="text-neutral-500 text-xs">{s.notes}</td>
                  <td className="text-end font-bold text-neutral-900">
                    {formatCurrency(s.amount)}
                  </td>
                  <td className="text-center px-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${s.status === "Selesai" ? "bg-emerald-600 text-white" : "bg-neutral-100 text-neutral-800 border border-neutral-200"}`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-neutral-100 sticky-bottom">
              <tr>
                <td
                  colSpan="3"
                  className="text-end font-bold px-4 py-3 uppercase tracking-wider"
                >
                  Total Estimasi:
                </td>
                <td className={`text-end font-bold ${isPrincipal ? "text-emerald-600" : "text-sky-600"} text-lg py-3`}>
                  {formatCurrency(totalAmount)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </TailwindModal>
  );
};

export default SukukScheduleModal;