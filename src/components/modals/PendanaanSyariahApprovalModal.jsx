import { useState, useEffect } from "react";
import { Handshake, X, Check } from "phosphor-react";
import TailwindModal from "../ui/TailwindModal";
import Swal from "sweetalert2";
import api from "../../utils/api/common";
import approvalService from "../../utils/api/UApproval";

import PendanaanNominalHeader from "./pendanaan/PendanaanNominalHeader";
import PendanaanInfoCard from "./pendanaan/PendanaanInfoCard";
import PendanaanApprovalFlow from "./pendanaan/PendanaanApprovalFlow";
import PendanaanActionForm from "./pendanaan/PendanaanActionForm";

const PendanaanSyariahApprovalModal = ({
  show,
  onHide,
  transaction,
  formatRp,
  viewOnly = false,
}) => {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [transferProof, setTransferProof] = useState(null);

  useEffect(() => {
    if (!show) {
      setNotes("");
      setTransferProof(null);
    }
  }, [show]);

  let userData = null;
  try {
    const rawUser = localStorage.getItem("userData");
    if (rawUser) userData = JSON.parse(rawUser);
  } catch (err) {
    /* console.error: "Failed to parse user data:", err */
  }

  const currentRole =
    transaction?.currentStep?.verifierRole?.role_name ||
    transaction?.currentStep?.step_name?.split(" ")[1] ||
    "Ketua";

  const currentStatus =
    transaction?.status?.toUpperCase() ||
    transaction?.final_status?.toUpperCase() ||
    "";
  const isApproved = [
    "APPROVED",
    "DISETUJUI",
    "PAID",
    "COMPLETED",
    "ACTIVE",
    "LUNAS",
  ].includes(currentStatus);
  const isRejected = currentStatus === "REJECTED" || currentStatus === "DITOLAK";

  const canApprove =
    !viewOnly &&
    (() => {
      if (isApproved || isRejected) return false;
      if (!currentRole) return true;
      if (!userData) return true;

      const target = currentRole.toLowerCase();
      const userRole =
        typeof userData.role === "string" ? userData.role.toLowerCase() : "";
      const userRoles = Array.isArray(userData.roles)
        ? userData.roles.map((r) => (typeof r === "string" ? r.toLowerCase() : (r.role_name || "").toLowerCase()))
        : [];
      const userRoleAssignments = Array.isArray(userData.roleAssignments)
        ? userData.roleAssignments.map((ra) =>
            (ra.role?.role_name || ra.role_name || "").toLowerCase()
          )
        : [];
      const fullName =
        typeof userData.full_name === "string"
          ? userData.full_name.toLowerCase()
          : "";

      const allRoles = [userRole, ...userRoles, ...userRoleAssignments, fullName].filter(Boolean);

      return allRoles.some((r) => r.includes(target) || target.includes(r));
    })();

  if (!transaction) return null;

  const getEvidenceUrl = (item, type) => {
    const id = item?.id || item?.financing_id;
    if (!id) return "#";
    let url = `${api.defaults.baseURL}/financing/evidence/${id}/download`;
    if (type) {
      url += `?type=${type}`;
    }
    return url;
  };

  const formatCurrency = (val) => {
    if (val == null) return "Rp 0";
    const num = Number(val);
    if (isNaN(num)) return val;
    if (formatRp) {
      try {
        return formatRp(num);
      } catch (e) { /* ignore */ }
    }
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const handleApprove = async () => {
    setLoading(true);
    try {
      Swal.fire({
        title: "Memproses...",
        text: "Sedang menyetujui Pendanaan Syariah",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const payload = { action: "approve", notes: notes || "Disetujui" };

      if (
        currentRole?.toLowerCase() === "bendahara" &&
        transaction?.metode_pencairan !== "Tunai"
      ) {
        if (!transferProof) {
          Swal.close();
          Swal.fire("Peringatan", "Bukti transfer wajib diunggah", "warning");
          setLoading(false);
          return;
        }
        payload.transfer_proof = await fileToBase64(transferProof);
      }

      const res = await approvalService.processFinancingApproval(
        transaction.id || transaction.financing_id,
        payload
      );

      if (res.data?.success || res.status === 200) {
        Swal.fire(
          "Berhasil!",
          "Pendanaan Syariah Berhasil Disetujui!",
          "success"
        ).then(() => {
          onHide();
          window.location.reload();
        });
      } else {
        Swal.fire(
          "Gagal",
          res.data?.message || "Gagal memproses persetujuan.",
          "error"
        );
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan sistem",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    try {
      Swal.fire({
        title: "Memproses...",
        text: "Sedang menolak Pendanaan Syariah",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const res = await approvalService.processFinancingApproval(
        transaction.id || transaction.financing_id,
        { action: "reject", notes: notes || "Ditolak" }
      );

      if (res.data?.success || res.status === 200) {
        Swal.fire("Berhasil!", "Pendanaan Syariah Ditolak!", "success").then(
          () => {
            onHide();
            window.location.reload();
          }
        );
      } else {
        Swal.fire(
          "Gagal",
          res.data?.message || "Gagal memproses penolakan.",
          "error"
        );
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Terjadi kesalahan sistem",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TailwindModal show={show} onHide={onHide} size="2xl" className="shadow-2xl border-none">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h2 className="font-bold text-neutral-900 text-lg flex items-center gap-3">
          <div className="bg-blue-500/10 p-2 rounded-lg flex">
            <Handshake size={24} className="text-blue-600" weight="fill" aria-hidden="true" />
          </div>
          Persetujuan Pendanaan Syariah
        </h2>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {/* Nominal Card */}
        <PendanaanNominalHeader
          amount={transaction.amount_requested}
          formatCurrency={formatCurrency}
        />

        {/* Info Pendanaan & Dokumen Usaha */}
        <PendanaanInfoCard
          transaction={transaction}
          formatCurrency={formatCurrency}
          getEvidenceUrl={getEvidenceUrl}
        />

        {/* Approval Flow */}
        <PendanaanApprovalFlow
          transaction={transaction}
          isApproved={isApproved}
          isRejected={isRejected}
        />

        {/* Form Aksi Approval */}
        {canApprove && (
          <PendanaanActionForm
            currentRole={currentRole}
            transaction={transaction}
            setTransferProof={setTransferProof}
            notes={notes}
            setNotes={setNotes}
          />
        )}
      </div>
      <div className="border-t border-neutral-200 px-4 pb-4 pt-3">
        <div className="w-full flex flex-col md:flex-row gap-2">
          {canApprove ? (
            <>
              <button
                type="button"
                onClick={handleReject}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 border border-danger text-danger font-bold py-2 rounded-xl hover:bg-danger/10 disabled:opacity-60 transition-colors"
              >
                {loading ? "Memproses..." : (
                  <>
                    <X className="mr-2" aria-hidden="true" /> Tolak
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleApprove}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-2 rounded-xl shadow-sm hover:bg-emerald-600 disabled:opacity-60 transition-colors"
              >
                {loading ? "Memproses..." : (
                  <>
                    <Check className="mr-2" aria-hidden="true" /> Terima & Lanjutkan
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onHide}
              className="flex-1 flex items-center justify-center gap-2 border border-neutral-300 text-neutral-700 font-bold py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 disabled:opacity-60 transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </TailwindModal>
  );
};

export default PendanaanSyariahApprovalModal;
