import { motion, useReducedMotion } from "framer-motion";

const statBadgeColors = {
  primary: "bg-emerald-100 text-emerald-600",
  success: "bg-emerald-100 text-emerald-600",
  warning: "bg-amber-100 text-amber-600",
  danger: "bg-red-100 text-red-600",
  info: "bg-blue-100 text-blue-600",
  dark: "bg-neutral-100 text-neutral-600",
};

export const MotionCard = ({ children, className = "", ...props }) => {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      whileHover={reduceMotion ? undefined : { y: -5, boxShadow: "0 10px 25px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`h-100 rounded-xl bg-white shadow-sm border border-neutral-200 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

const StatSkeleton = () => (
  <div className="flex items-center p-3" aria-hidden="true">
    <div className="p-2 rounded-md me-2 flex-shrink-0 animate-pulse bg-neutral-200" style={{ width: 40, height: 40 }} />
    <div className="overflow-hidden flex-grow-1">
      <h6 className="mb-2 animate-pulse bg-neutral-200 rounded" style={{ width: "60%" }} />
      <h5 className="animate-pulse bg-neutral-200 rounded" style={{ width: "40%" }} />
    </div>
  </div>
);

const DashboardStats = ({ stats = [], loading = false, fetchData = () => {} }) => (
  <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-3" aria-busy={loading}>
    {loading
      ? [0, 1, 2].map((i) => (
          <div key={`skeleton-${i}`} className="mb-3">
            <MotionCard>
              <StatSkeleton />
            </MotionCard>
          </div>
        ))
      : stats.length > 0
        ? stats.map((s, idx) => (
          <div key={s.title || idx} className="mb-3">
            <MotionCard>
              <div className="flex items-center p-3" aria-label={`Statistik ${s.title}: ${s.value}`}>
                <div
                  className={`p-2 rounded-md me-2 flex-shrink-0 ${statBadgeColors[s.color] || "bg-neutral-100 text-neutral-600"}`}
                  aria-hidden="true"
                >
                  {s.icon}
                </div>
                <div className="overflow-hidden">
                  <h6
                    className="text-neutral-500 mb-0 font-semibold uppercase text-sm truncate"
                    style={{ letterSpacing: "0.5px" }}
                    title={s.title}
                  >
                    {s.title}
                  </h6>
                  <h5 className="font-bold mb-0 truncate" title={s.value == null ? "—" : String(s.value)}>
                    {s.value == null ? "—" : s.value}
                  </h5>
                </div>
              </div>
            </MotionCard>
          </div>
        ))
        : (
          <div className="text-center py-5 md:col-span-3">
            <div className="mb-3 text-center bg-white/5 rounded-xl border border-neutral-200 max-w-sm mx-auto">
              <div className="mx-auto">
                <p className="text-neutral-500 text-lg">
                  <span className="text-neutral-400" aria-hidden="true" style={{ fontStyle: "italic" }}>📦</span>
                  <span>Data belum tersedia</span>
                </p>
                <button
                  type="button"
                  className="mt-2 text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-md hover:bg-emerald-700 transition-colors"
                  onClick={() => fetchData()}
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          </div>
        )}
  </div>
);

export default DashboardStats;
