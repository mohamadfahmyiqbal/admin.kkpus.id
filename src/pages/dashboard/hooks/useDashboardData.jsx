import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Users,
  Wallet,
  ShoppingCart,
  Heart,
  Bank,
  TrendUp,
} from "phosphor-react";
import Swal from "sweetalert2";
import { APP } from "../../../constants/app";
import DOMPurify from "dompurify";
import approvalService from "../../../utils/api/UApproval";
import dashboardService from "../../../utils/api/UDashboard";
import { getSocket } from "../../../utils/api/socket";

const initialDashboardState = {
  stats: [
    { title: "Total Anggota", value: null, icon: "Users", color: "primary" },
    { title: "Total Simpanan", value: null, icon: "Wallet", color: "success" },
    { title: "Total Jual Beli", value: null, icon: "ShoppingCart", color: "info" },
    { title: "Total Program", value: null, icon: "Heart", color: "danger" },
    { title: "Total Tabungan", value: null, icon: "Bank", color: "warning" },
    { title: "Total Investasi", value: null, icon: "TrendUp", color: "dark" },
  ],
  pendingCategorized: {
    simpanan: [],
    jualBeli: [],
    program: [],
    tabungan: [],
    investasi: [],
  },
  notifications: [],
};

export const useDashboardData = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(initialDashboardState.stats);
  const [pendingCategorized, setPendingCategorized] = useState(initialDashboardState.pendingCategorized);
  const [notifications, setNotifications] = useState([]);
  const [pendingRegistrations, setPendingRegistrations] = useState([]);
  const fetchDebounceRef = useRef(null);
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, regRes] = await Promise.all([
        dashboardService.getAdminDashboardData(),
        approvalService.getPendingRegistrations(),
      ]);

      if (dashRes.data?.success) {
        setStats(dashRes.data.data.stats || initialDashboardState.stats);
        setPendingCategorized(dashRes.data.data.pendingCategorized || initialDashboardState.pendingCategorized);
        setNotifications(dashRes.data.data.notifications || []);
      }
      if (regRes.data?.success) {
        setPendingRegistrations(regRes.data.data);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || "Gagal memuat data dashboard";
      setError(msg);
      Swal.fire({
        icon: "error",
        title: "Gagal Memuat Data",
        text: msg,
        confirmButtonText: "Tutup",
        timer: APP.SWAL_AUTO_CLOSE_MS,
        timerProgressBar: true,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Initial fetch
    fetchData();

    const socket = getSocket();
    if (socket) {
      let lastToastTime = 0;
      const refreshHandler = (payload) => {
<<<<<<< Updated upstream
        // Debounce fetchData: 300ms
        if (fetchDebounceRef.current) {
          clearTimeout(fetchDebounceRef.current);
        }
        fetchDebounceRef.current = setTimeout(() => {
          fetchData();
        }, 300);
=======
        if (!isMounted) return;
        fetchData();
>>>>>>> Stashed changes

        const now = Date.now();
        if (now - lastToastTime > 1500) {
          lastToastTime = now;
          // Sanitize payload for XSS protection
          const rawTitle = payload?.title || "Antrian Persetujuan";
          const rawMessage = payload?.message || "Terdapat pembaruan data di antrian persetujuan.";
          const title = DOMPurify.sanitize(rawTitle);
          const message = DOMPurify.sanitize(rawMessage);
          Swal.fire({
            icon: "info",
            title,
            text: message,
            showConfirmButton: false,
            timer: APP.SWAL_AUTO_CLOSE_MS,
            timerProgressBar: true,
            position: "top-end",
          });
        }
      };

      socket.on("APPROVAL_UPDATE", refreshHandler);
      socket.on("notifications:update", refreshHandler);
      socket.on("REGISTRATION_UPDATED", refreshHandler);
      socket.on("TRANSACTION_UPDATED", refreshHandler);

      return () => {
        if (fetchDebounceRef.current) {
          clearTimeout(fetchDebounceRef.current);
        }
        socket.off("APPROVAL_UPDATE", refreshHandler);
        socket.off("notifications:update", refreshHandler);
        socket.off("REGISTRATION_UPDATED", refreshHandler);
        socket.off("TRANSACTION_UPDATED", refreshHandler);
      };
    }
  }, [fetchData]);

  const statsList = useMemo(() => {
    const iconMap = {
      Users: <Users size={28} weight="bold" aria-hidden="true" />,
      Wallet: <Wallet size={28} weight="bold" aria-hidden="true" />,
      Heart: <Heart size={28} weight="bold" aria-hidden="true" />,
      ShoppingCart: <ShoppingCart size={28} weight="bold" aria-hidden="true" />,
      Bank: <Bank size={28} weight="bold" aria-hidden="true" />,
      TrendUp: <TrendUp size={28} weight="bold" aria-hidden="true" />,
    };
    return (stats || []).map((s) => ({
      ...s,
      icon: iconMap[s.icon] || s.icon || <Wallet size={28} aria-hidden="true" />,
    }));
  }, [stats]);
  const categorizedData = useMemo(() => {
    const manualFromSimpanan = (pendingCategorized?.simpanan || [])
      .filter((s) => s.is_manual_payment);
    const manualFromRegistration = (pendingCategorized?.registration || [])
      .filter((s) => s.is_manual_payment);

    const allManualRegMap = new Map();
    [...manualFromRegistration, ...manualFromSimpanan].forEach((item) => {
      if (!allManualRegMap.has(item.id)) {
        allManualRegMap.set(item.id, {
          ...item,
          full_name: item.name || item.full_name,
          status_name: item.item || "Verifikasi Setoran Pokok/Wajib",
          amount: item.amount,
          date: item.date,
          registration_id: item.id,
        });
      }
    });
    const registrationPayments = Array.from(allManualRegMap.values());

    const ensureId = (item) => ({
      ...item,
      id: item.id ?? `${item.full_name || item.item || item.name || "item"}-${item.date || ""}`,
    });

    return {
      registration: [
        ...(pendingRegistrations || []).map((r) => ({
          ...r,
          full_name: r.type === "TERMINATION" ? r.member?.full_name : (r.full_name || r.name),
          status_name: r.type === "TERMINATION" ? "Pengajuan Berhenti" : (r.memberTypeDetail?.status_name || r.member_type),
          date: r.registered_at || r.submitted_at || "-",
        })),
        ...registrationPayments,
      ].map(ensureId),
      simpanan: (pendingCategorized?.simpanan || []).map(ensureId),
      jualBeli: (pendingCategorized?.jualBeli || []).map(ensureId),
      program: (pendingCategorized?.program || []).map(ensureId),
      tabungan: (pendingCategorized?.tabungan || []).map(ensureId),
      investasi: (pendingCategorized?.investasi || []).map(ensureId),
    };
  }, [pendingRegistrations, pendingCategorized]);

  const totalPending = useMemo(() => {
    return Object.values(categorizedData).reduce(
      (acc, arr) => acc + (arr ? arr.length : 0),
      0
    );
  }, [categorizedData]);

  return {
    loading,
    error,
    statsList,
    categorizedData,
    totalPending,
    notifications,
    fetchData,
  };
};

export default useDashboardData;
