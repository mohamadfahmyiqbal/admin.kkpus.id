import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Badge,
} from "react-bootstrap";
import Swal from "sweetalert2";
import api from "../../utils/api/common";

const BASE_URL = "/training/admin";

const trainingService = {
  getRankings: () => api.get(`${BASE_URL}/rankings`),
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
      <div className="text-center p-5">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-4 shadow-sm p-4">
      <Table responsive hover className="align-middle border-top-0 mb-0">
        <caption className="visually-hidden">
          Peringkat peserta training berdasarkan total skor dan jumlah materi yang telah diselesaikan
        </caption>
        <thead className="table-light">
          <tr>
            <th className="text-secondary fw-semibold border-0 rounded-start-2">
              Peringkat
            </th>
            <th className="text-secondary fw-semibold border-0">
              Nama Anggota
            </th>
            <th className="text-secondary fw-semibold border-0">
              Total Skor
            </th>
            <th className="text-secondary fw-semibold border-0 text-center rounded-end-2">
              Materi Selesai
            </th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, idx) => (
              <tr key={item.ranking_id}>
                <td>
                  <div
                    className={`fw-bold d-flex align-items-center justify-content-center rounded-circle ${
                      idx === 0
                        ? "bg-warning text-white"
                        : idx === 1
                        ? "bg-secondary text-white"
                        : idx === 2
                        ? "bg-orange text-white"
                        : "bg-light text-muted"
                    }`}
                    style={{ width: "32px", height: "32px" }}
                  >
                    {idx + 1}
                  </div>
                </td>
                <td className="fw-medium text-dark">
                  {item.user?.nama_lengkap || "Unknown"}
                </td>
                <td className="text-primary fw-bold">{item.total_score}</td>
                <td className="text-center">{item.materials_completed}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="text-center py-4 text-muted">
                Belum ada data ranking.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
};

export default RankingTab;