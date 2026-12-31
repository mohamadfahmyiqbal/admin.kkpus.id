export const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const statusVariant = (status) => {
  switch (status) {
    case "PENDING":
      return "bg-warning text-neutral-900";
    case "APPROVED":
      return "bg-navy-600 text-white shadow-sm";
    case "PAID":
      return "bg-emerald-600 text-white shadow-sm";
    case "REJECTED":
      return "bg-danger text-white shadow-sm";
    case "WITHDRAWAL_REQUESTED":
      return "bg-info text-white shadow-sm";
    case "WITHDRAWN":
      return "bg-emerald-600 text-white shadow-sm";
    default:
      return "bg-neutral-200 text-neutral-800";
  }
};

export const SukukInvestorStatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center px-3 py-2 rounded-full text-xs font-medium shadow-sm ${statusVariant(status)}`}
  >
    {status}
  </span>
);