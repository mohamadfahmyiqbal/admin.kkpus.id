import { useState, useEffect, useCallback } from "react";
import Swal from "sweetalert2";
import commonApi from "../../utils/api/common";

const SpinnerIcon = ({ size = "w-5 h-5", className = "" }) => (
  <svg
    className={`${size} text-current animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const TabunganSummaryCards = ({ onRefresh }) => {
  const [summaryCards, setSummaryCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val || 0);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const res = await commonApi.get("/tabungan/admin");
      if (res.data?.data?.summary) {
        const cards = [];
        let idCounter = 1;

        Object.keys(res.data.data.summary)
          .sort((a, b) => b - a)
          .forEach((year) => {
            const yData = res.data.data.summary[year];
            Object.keys(yData).forEach((cat) => {
              cards.push({
                id: idCounter++,
                title: `Tabungan ${cat} (${year})`,
                total: formatCurrency(yData[cat]),
                year,
              });
            });
          });

        setSummaryCards(cards);
      }
    } catch (err) {
      Swal.error("Gagal memuat ringkasan tabungan", err.message);
    } finally {
      setLoading(false);
      onRefresh?.();
    }
  }, [onRefresh]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <SpinnerIcon className="text-primary" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {summaryCards.map((card) => (
        <div key={card.id} className="shadow-sm border border-neutral-200 rounded-xl p-3 h-full bg-white">
          <div className="overflow-hidden">
            <h3 className="font-bold text-emerald-600 text-sm">{card.title}</h3>
            <p className="text-end font-medium text-lg text-neutral-900">{card.total}</p>
            <p className="text-neutral-500 text-xs mt-1">{card.year}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TabunganSummaryCards;