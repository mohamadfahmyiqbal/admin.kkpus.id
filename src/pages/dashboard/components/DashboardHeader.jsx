

import { ListDashes } from "phosphor-react";

const DashboardHeader = ({ onOpenLogs }) => (
  <div className="mb-4 flex justify-between items-center">
    <div>
      <h1 className="font-bold mb-1 text-xl">Panel Ringkasan Admin</h1>
      <p className="text-neutral-500 mb-0 text-sm">
        Selamat datang kembali, berikut status operasional hari ini.
      </p>
    </div>
    <button
      type="button"
      className="rounded-full px-4 py-2 shadow-sm flex items-center gap-2 bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors"
      onClick={onOpenLogs}
      aria-label="Lihat log aktivitas"
    >
      <ListDashes size={20} weight="bold" aria-hidden="true" /> Log Aktivitas
    </button>
  </div>
);

export default DashboardHeader;
