/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import TailwindModal from "../../../../components/ui/TailwindModal";
import { ArrowLeft, Confetti, Check, Eye } from "phosphor-react";
import Swal from "sweetalert2";
import programService from "../../../../utils/api/UProgram";

const iconButton = ({ children, onClick, title, color }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`p-2 rounded-full border shadow-sm ${color}`}
    aria-label={title}
  >
    {children}
  </button>
);

const ArisanDrawView = ({ batch, onBack }) => {
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showProofModal, setShowProofModal] = useState(false);
  const [selectedDraw, setSelectedDraw] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchDraws = async () => {
    setLoading(true);
    try {
      const res = await programService.getArisanDraws(batch.arisan_batch_id);
      if (res.data?.success) {
        setDraws(res.data.data || []);
      }
    } catch (err) {
      /* console.error: "Error fetching draws:", err */
      Swal.fire("Error", "Gagal mengambil data kocokan", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (batch?.arisan_batch_id) {
      fetchDraws();
    }
  }, [batch]);

  const handleConductDraw = async () => {
    const nextMonth = draws.length + 1;
    if (nextMonth > (batch.cooperation_months || 12)) {
      Swal.fire(
        "Selesai",
        "Kocokan sudah dilakukan untuk seluruh periode (bulan).",
        "info"
      );
      return;
    }

    const confirmRes = await Swal.fire({
      title: `Kocok Untuk Bulan ${nextMonth}?`,
      text: "Sistem akan memilih peserta secara acak (kocokan otomatis).",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Kocok Sekarang!",
      cancelButtonText: "Batal",
    });

    if (confirmRes.isConfirmed) {
      try {
        const res = await programService.conductArisanDraw(
          batch.arisan_batch_id,
          { draw_month: nextMonth }
        );
        if (res.data?.success) {
          Swal.fire(
            "Berhasil",
            `Pemenang bulan ${nextMonth} telah terpilih!`,
            "success"
          );
          fetchDraws();
        }
      } catch (err) {
        /* console.error: "Error conducting draw:", err */
        const msg = err.response?.data?.message || "Gagal melakukan kocokan";
        Swal.fire("Error", msg, "error");
      }
    }
  };

  const handleOpenProofModal = (item) => {
    setSelectedDraw(item);
    setProofFile(null);
    setShowProofModal(true);
  };

  const handleUploadProof = async () => {
    if (!proofFile) {
      Swal.fire("Error", "Silakan pilih file bukti transfer terlebih dahulu.", "error");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("status", "TRANSFERRED");
      fd.append("bukti_transfer", proofFile);

      const res = await programService.updateArisanDrawStatus(
        selectedDraw.arisan_draw_id,
        fd
      );
      if (res.data?.success) {
        Swal.fire("Berhasil", "Status pencairan berhasil diupdate", "success");
        setShowProofModal(false);
        fetchDraws();
      }
    } catch (err) {
      /* console.error: "Error updating draw status:", err */
      Swal.fire("Error", "Gagal mengupdate status pencairan.", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex align-center justify-between mb-4 gap-3">
        <iconButton
          color="border-neutral-200 bg-white text-neutral-600 shadow-sm hover:bg-neutral-50"
          onClick={onBack}
          title="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </iconButton>
        <div className="flex-1">
          <h4 className="font-bold text-neutral-900 mb-1">
            Riwayat Pencairan / Kocokan - {batch.batch_name}
          </h4>
          <p className="text-neutral-500 small mb-0">
            Kelola riwayat pemenang kocokan dan status pencairan dana.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 bg-blue-600 text-white rounded-xl px-4 py-2 font-medium shadow-sm hover:bg-blue-700 transition-colors"
          onClick={handleConductDraw}
        >
          <Confetti size={20} aria-hidden="true" /> Kocok Bulan Selanjutnya
        </button>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left align-middle border-collapse">
            <caption className="sr-only">
              Jadwal pencairan arisan — bulan, pemenang, tanggal kocok, dan total pencairan
            </caption>
            <thead className="bg-neutral-50 text-neutral-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Bulan Ke</th>
                <th className="px-4 py-3">Pemenang</th>
                <th className="px-4 py-3">Tanggal Kocok</th>
                <th className="px-4 py-3 text-end">Total Pencairan</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
                  </td>
                </tr>
              ) : draws.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-neutral-500">
                    Belum ada kocokan dilakukan.
                  </td>
                </tr>
              ) : (
                draws.map((d) => (
                  <tr key={d.arisan_draw_id} className="border-b">
                    <td className="px-4 py-3 font-bold text-neutral-900">
                      Bulan {d.draw_month}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-neutral-900">
                        {d.winner?.full_name || "-"}
                      </div>
                      <div className="small text-neutral-500">
                        {d.winner?.phone_number || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {d.draw_date
                        ? new Date(d.draw_date).toLocaleDateString("id-ID")
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-end font-bold text-emerald-600">
                      Rp {parseFloat(d.disbursement_amount || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${
                          d.status === "TRANSFERRED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {d.status === "PENDING" ? (
                        <button
                          type="button"
                          className="p-1 rounded-full border border-blue-600/20 bg-blue-600/5 text-blue-600 text-xs shadow-sm hover:bg-blue-600/10 transition-colors mx-auto flex items-center gap-1"
                          onClick={() => handleOpenProofModal(d)}
                          title="Tandai Cair"
                          aria-label="Tandai Cair"
                        >
                          <Check size={16} aria-hidden="true" /> Tandai Cair
                        </button>
                      ) : (
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-neutral-500 small flex items-center gap-1">
                            <Check size={16} className="text-emerald-600" aria-hidden="true" /> Selesai
                          </span>
                          {d.transfer_proof && (
                            <a
                              href={`https://api.kkpus.id/api/${d.transfer_proof}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 small text-decoration-none flex items-center gap-1 hover:underline"
                            >
                              <Eye size={14} aria-hidden="true" /> Lihat Bukti
                            </a>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Upload Bukti Transfer */}
      <TailwindModal
        show={showProofModal}
        onHide={() => !uploading && setShowProofModal(false)}
        size="md"
      >
        <div className="px-4 pt-4">
          <h5 className="font-semibold text-neutral-900 text-sm">Upload Bukti Transfer</h5>
        </div>
        <div className="p-4">
          <p className="text-neutral-500 text-sm mb-3">
            Anda akan menandai pencairan untuk pemenang{" "}
            <strong className="text-neutral-900">{selectedDraw?.winner?.full_name}</strong>{" "}
            (Bulan ke-{selectedDraw?.draw_month}). Silakan upload bukti transfer sejumlah{" "}
            <strong className="text-neutral-900">
              Rp{" "}
              {parseFloat(selectedDraw?.disbursement_amount || 0).toLocaleString("id-ID")}
            </strong>
            .
          </p>
          <div className="mb-3">
            <label className="block text-xs font-medium text-neutral-700 mb-1.5">
              File Bukti Transfer
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              onChange={(e) => setProofFile(e.target.files[0])}
              disabled={uploading}
              className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm disabled:opacity-60"
            />
            <p className="text-neutral-500 text-xs mt-1">
              Maksimal ukuran file 5MB. Format yang didukung: JPG, PNG, PDF.
            </p>
          </div>
        </div>
        <div className="px-4 pb-4 flex justify-end gap-2 border-t border-neutral-200 bg-neutral-50">
          <button
            type="button"
            onClick={() => setShowProofModal(false)}
            disabled={uploading}
            className="px-4 py-2 rounded-xl font-medium border border-neutral-300 text-neutral-700 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-60 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleUploadProof}
            disabled={uploading || !proofFile}
            className={`px-4 py-2 rounded-xl font-medium shadow-sm disabled:opacity-60 transition-colors ${
              uploading || !proofFile
                ? "bg-neutral-300 text-neutral-500"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {uploading ? (
              <span className="flex items-center gap-1">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Memproses...
              </span>
            ) : (
              "Simpan & Cairkan"
            )}
          </button>
        </div>
      </TailwindModal>
    </div>
  );
};

export default ArisanDrawView;
