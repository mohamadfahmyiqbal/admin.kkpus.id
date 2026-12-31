
import { useMemo } from "react";
import { useDashboardData } from "./hooks/useDashboardData.jsx";
import { useDashboardModals } from "./hooks/useDashboardModals.jsx";

const categoryLabel = {
  registration: "Keanggotaan",
  simpanan: "Simpanan",
  jualBeli: "Jual Beli",
  program: "Program / Pinjaman",
  tabungan: "Tabungan",
  investasi: "Investasi Halal",
};


const getRowFields = (item, category) => {
  const fields = {
    title: item.full_name || item.name || item.item || "-",
    nominal: item.amount || item.principal_amount || item.amount_requested || "-",
    time:
      item.date ||
      item.registered_at ||
      item.submitted_at ||
      item.created_at ||
      "-",
    actionLabel: item.is_manual_payment
      ? "Proses"
      : item.registration_id || category === "registration"
        ? "Review"
        : "Proses",
  };
  return fields;
};
const ApprovalCenter = () => {
  const { loading, categorizedData, totalPending, fetchData } = useDashboardData();
  const {
    handleReviewClick,
    handleWithdrawalReviewClick,
    handleJualBeliReviewClick,
    handleProgramReviewClick,
    handleTabunganReviewClick,
    handleInvestasiReviewClick,
  } = useDashboardModals(fetchData);

  const actionHandlers = {
    registration: handleReviewClick,
    simpanan: handleWithdrawalReviewClick,
    jualBeli: handleJualBeliReviewClick,
    program: handleProgramReviewClick,
    tabungan: handleTabunganReviewClick,
    investasi: handleInvestasiReviewClick,
  };

  const allItems = useMemo(() => {
    const result = [];
    Object.entries(categorizedData || {}).forEach(([category, items]) => {
      (items || []).forEach((item) => {
        result.push({ ...item, _category: category });
      });
    });
    return result;
  }, [categorizedData]);

  const badgeColors = {
    registration: "bg-emerald-100 text-emerald-700",
    simpanan: "bg-emerald-100 text-emerald-700",
    jualBeli: "bg-blue-100 text-blue-700",
    program: "bg-red-100 text-red-700",
    tabungan: "bg-amber-100 text-amber-700",
    investasi: "bg-neutral-100 text-neutral-700",
  };

  return (
    <div className="border border-neutral-200 shadow-sm rounded-xl bg-white h-100">
      <div className="bg-white py-4 px-4 border-b border-neutral-200 flex justify-between items-center rounded-t-xl">
        <h5 className="mb-0 font-bold text-lg">Approval Center</h5>
        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-neutral-100 text-neutral-700 text-xs font-semibold">
          {totalPending} Menunggu
        </span>
      </div>
      <div className="pt-0">
        {loading ? (
          <div className="text-center py-5 text-neutral-500">
            Memuat antrian persetujuan...
          </div>
        ) : allItems.length === 0 ? (
          <div className="text-center py-5 text-neutral-500">
            <p className="mb-0">Tidak ada antrian persetujuan</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full align-middle text-sm mb-0 border-collapse">
              <thead className="text-neutral-500 uppercase text-xs">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200 rounded-tl-lg">
                    Kategori
                  </th>
                  <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200">
                    Rincian
                  </th>
                  <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200">
                    Nominal
                  </th>
                  <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200">
                    Waktu
                  </th>
                  <th scope="col" className="px-4 py-3 text-right bg-neutral-50 border-b border-neutral-200 rounded-tr-lg">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {allItems.map((item) => {
                  const category = item._category;
                  const fields = getRowFields(item, category);
                  const handler = actionHandlers[category];
                  return (
                    <tr key={item.id || item._category + "-" + item.full_name}>
                      <td className="px-4 py-4 text-neutral-600 border-b border-neutral-100">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${badgeColors[category] || "bg-neutral-100 text-neutral-700"}`}
                        >
                          {categoryLabel[category] || category}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-semibold text-neutral-900 border-b border-neutral-100">
                        {fields.title}
                      </td>
                      <td className="px-4 py-4 font-semibold text-neutral-900 border-b border-neutral-100">
                        {fields.nominal}
                      </td>
                      <td className="px-4 py-4 text-neutral-500 border-b border-neutral-100">
                        {fields.time}
                      </td>
                      <td className="px-4 py-4 text-right border-b border-neutral-100">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-neutral-300 bg-white text-emerald-600 font-semibold text-xs shadow-sm hover:bg-neutral-50 transition-colors"
                          onClick={() => handler && handler(item)}
                        >
                          {fields.actionLabel}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovalCenter;
