import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getRankings: () => api.get(`${BASE_URL}/rankings`),
};

const rankBadge = (idx) => {
  if (idx === 0) return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500 text-white text-xs font-bold";
  if (idx === 1) return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-500 text-white text-xs font-bold";
  if (idx === 2) return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-500 text-white text-xs font-bold";
  return "inline-flex items-center justify-center w-8 h-8 rounded-full bg-neutral-100 text-neutral-500 text-xs font-bold";
};

const RankingTab = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRankings = async () => {
    setLoading(true);
    try {
      const res = await trainingService.getRankings();
      if (res.data?.status) {
        setData(res.data.data);
      }
    } catch (err) {
      Swal.error("Gagal memuat ranking", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRankings();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div
          className="w-5 h-5 border-2 border-neutral-300 border-t-navy-700 rounded-full animate-spin"
          role="status"
          aria-label="Memuat..."
        />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-xl shadow-sm p-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse border-neutral-200 dark:border-neutral-700 rounded-xl overflow-hidden">
          <caption className="visually-hidden">
            Peringkat peserta training berdasarkan total skor dan jumlah materi
            yang telah diselesaikan
          </caption>
          <thead className="bg-neutral-50 dark:bg-neutral-900/50">
            <tr>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Peringkat
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Nama Anggota
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700">
                Total Skor
              </th>
              <th scope="col" className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider border-b border-neutral-200 dark:border-neutral-700 text-center">
                Materi Selesai
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700/50">
            {data.length > 0 ? (
              data.map((item, idx) => (
                <tr
                  key={item.ranking_id}
                  className="border-b border-neutral-100 dark:border-neutral-700/50 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <td className="px-4 py-3 text-center">
                    <div className={rankBadge(idx)}>{idx + 1}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-800 dark:text-neutral-100">
                    {item.user?.nama_lengkap || "Unknown"}
                  </td>
                  <td className="px-4 py-3 font-bold text-navy-700 dark:text-navy-400">
                    {item.total_score}
                  </td>
                  <td className="px-4 py-3 text-neutral-700 dark:text-neutral-300 text-center">
                    {item.materials_completed}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-4 text-center text-neutral-500"
                >
                  Belum ada data ranking.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RankingTab;
