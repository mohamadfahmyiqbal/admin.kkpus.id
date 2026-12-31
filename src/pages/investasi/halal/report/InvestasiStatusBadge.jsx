const statusVariant = (status) => {
  switch (status) {
    case "PENDING":
      return "bg-warning text-neutral-900";
    case "APPROVED":
      return "bg-navy-600 text-white";
    case "PAID":
      return "bg-emerald-600 text-white";
    case "REJECTED":
      return "bg-danger text-white";
    default:
      return "bg-neutral-200 text-neutral-800";
  }
};

const InvestasiStatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium shadow-sm ${statusVariant(status)}`}
  >
    {status}
  </span>
);

export default InvestasiStatusBadge;