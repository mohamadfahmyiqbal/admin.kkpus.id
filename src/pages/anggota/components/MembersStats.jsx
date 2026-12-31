import React from "react";
import { Users, ShieldCheck, User, Buildings } from "phosphor-react";

const TONE_CLASSES = {
  primary: "bg-navy-500/20 text-navy-500",
  success: "bg-emerald-500/20 text-emerald-500",
  info: "bg-sky-500/20 text-sky-500",
  warning: "bg-amber-500/20 text-amber-500",
};

const STATS = [
  {
    key: "total",
    title: "Total Anggota",
    caption: "+4,2% bulan ini",
    icon: <Users size={24} weight="regular" aria-hidden="true" />,
    tone: "primary",
  },
  {
    key: "aktif",
    title: "Anggota Aktif",
    caption: "92,8% dari total",
    icon: <ShieldCheck size={24} weight="regular" aria-hidden="true" />,
    tone: "success",
  },
  {
    key: "reguler",
    title: "Anggota Reguler",
    caption: "Simpanan Pokok & Wajib",
    icon: <User size={24} weight="regular" aria-hidden="true" />,
    tone: "info",
  },
  {
    key: "luarBiasa",
    title: "Anggota Luar Biasa",
    caption: "Mitra & Investor Syariah",
    icon: <Buildings size={24} weight="regular" aria-hidden="true" />,
    tone: "warning",
  },
];

const CARD_BASE =
  "h-100 border rounded-xl shadow-sm p-3 flex items-center gap-3 bg-white/88 backdrop-blur-lg border-white/45 [box-shadow:0_8px_24px_rgba(0,31,63,0.06)] dark:bg-neutral-900/92 dark:border-white/14 dark:[box-shadow:0_8px_24px_rgba(0,0,0,0.40)]";

const MembersStats = ({ members = [], loading = false }) => {
  const total = members.length;
  const regulerCount = members.filter((m) =>
    String(m.member_type || "").toLowerCase().includes("reguler")
  ).length;
  const luarBiasaCount = members.filter((m) =>
    String(m.member_type || "").toLowerCase().includes("luar biasa")
  ).length;
  const aktifCount = members.filter(
    (m) => String(m.status?.status_name || "").toUpperCase() === "AKTIF"
  ).length;

  const values = {
    total,
    aktif: aktifCount,
    reguler: regulerCount,
    luarBiasa: luarBiasaCount,
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4" aria-label="Statistik anggota koperasi">
        {STATS.map((stat) => {
          const value = loading ? "..." : values[stat.key].toLocaleString("id-ID");
          const isPositiveTrend = String(stat.caption).startsWith("+");
          return (
            <div
              key={stat.key}
              className={CARD_BASE}
              aria-label={`${stat.title}: ${value}`}
            >
              <div
                className={`flex items-center justify-center rounded flex-shrink-0 ${TONE_CLASSES[stat.tone]}`}
                style={{ width: 44, height: 44, flexShrink: 0 }}
                aria-hidden="true"
              >
                {stat.icon}
              </div>
              <div className="stat-content overflow-hidden flex flex-col">
                {loading ? (
                  <>
                    <div className="stat-skeleton-line w-1/2" />
                    <span className="stat-skeleton-value skeleton skeleton-pill">
                      {value}
                    </span>
                    <div className="stat-skeleton-line w-full mt-2" />
                  </>
                ) : (
                  <>
                    <p
                      className="stat-title text-xs text-neutral-500 truncate mb-1 font-medium"
                    >
                      {stat.title}
                    </p>
                    <h4
                      className="stat-value font-bold mb-1"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {value}
                    </h4>
                    <p
                      className={`stat-caption text-xs truncate mb-0 ${
                        isPositiveTrend ? "text-emerald-500" : "text-neutral-500"
                      }`}
                    >
                      {stat.caption}
                    </p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default React.memo(MembersStats);