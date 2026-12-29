
import { motion, useReducedMotion } from "framer-motion";
import { Package } from "phosphor-react";

export const EmptyState = ({
  icon: Icon = Package,
  title = "Tidak Ada Data",
  message = "Saat ini tidak ada data yang tersedia untuk ditampilkan.",
  action,
}) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.4 }}
      className="d-flex flex-column align-items-center justify-content-center py-5 text-center"
      role="status"
      aria-live="polite"
    >
    <div
      className="mb-3 d-flex align-items-center justify-content-center rounded-circle bg-subtle text-muted-foreground"
      style={{
        width: "80px",
        height: "80px",
      }}
    >
      <Icon size={40} weight="light" />
    </div>
    <h6 className="fw-bold text-dark mb-1">{title}</h6>
    <p className="text-muted small mb-4" style={{ maxWidth: "300px" }}>
      {message}
    </p>
    {action && <div className="mt-2">{action}</div>}
  </motion.div>
  );
};

export default EmptyState;
