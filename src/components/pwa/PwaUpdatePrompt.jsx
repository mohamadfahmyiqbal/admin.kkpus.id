import { useRegisterSW } from "virtual:pwa-register/react";
import { ArrowClockwise } from "phosphor-react";

export const PwaUpdatePrompt = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(registration) {
      if (registration) {
        // Optional: periodic check for service worker updates (every 1 hour)
        setInterval(() => {
          registration.update().catch(() => {});
        }, 60 * 60 * 1000);
      }
    },
    onRegisterError() {
      // Service Worker registration failed silently
    },
  });

  if (!needRefresh) {
    return null;
  }

  return (
    <div
      className="fixed bottom-6 right-6 z-[99999] max-w-[380px] pwa-update-prompt shadow-lg"
    >
      <div
        className="flex flex-col gap-2 border-0 text-white rounded-[12px] bg-[#02113d] shadow-[0_10px_30px_rgba(2,17,61,0.4)]"
      >
        <div className="flex items-center gap-2">
          <ArrowClockwise size={22} className="text-warning shrink-0" aria-hidden="true" />
          <div>
            <strong className="block text-sm font-semibold">
              Pembaruan Sistem Tersedia
            </strong>
            <p className="text-[#4f46e5] text-xs leading-none">
              Versi terbaru aplikasi telah siap. Klik perbarui untuk memuat perubahan.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-1 pt-1">
          <button
            type="button"
            className="text-xs px-3 py-1.5 border border-neutral-300 text-neutral-800 bg-white rounded hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-400"
            onClick={() => setNeedRefresh(false)}
          >
            Nanti
          </button>
          <button
            type="button"
            className="text-xs px-3.5 py-1.5 bg-emerald-500 text-white rounded hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            onClick={() => updateServiceWorker(true)}
          >
            Perbarui Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};

export default PwaUpdatePrompt;
