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
  // Extended section data (mock/placeholder fallbacks with TODO until API provides them)
  const [memberStats, setMemberStats] = useState({ total: null, active: null, regular: null, luarBiasa: null });
  const [memberDistribution, setMemberDistribution] = useState({
    jenis: { reguler: 0, luarBiasa: 0 },
    status: { aktif: 0, menunggu: 0, nonAktif: 0 },
  });
  const [simpananSummary, setSimpananSummary] = useState({ total: null, pokok: null, wajib: null, sukarela: null });
  const [simpananDistribution, setSimpananDistribution] = useState({
    byJenis: [],
    byTipe: [],
    byStatus: [],
  });
  const [jualBeliSummary, setJualBeliSummary] = useState({ totalPembiayaan: null, labaBerjalan: null, totalDP: null, pendingApproval: null });
  const [pinjamanSummary, setPinjamanSummary] = useState({ total: null, pending: null, lunasRatio: null });
  const [investasiSummary, setInvestasiSummary] = useState({ total: null, pembiayaanAktif: null, sukuk: null });
  const [pendanaanSummary, setPendanaanSummary] = useState({ totalAktif: null, bagiHasilMargin: null, pending: null });
  const fetchDebounceRef = useRef(null);
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const regionPromise = (typeof dashboardService.getMemberRegionStats === "function")
        ? dashboardService.getMemberRegionStats().catch(() => null)
        : Promise.resolve(null);
      const [dashRes, regRes, regionRes] = await Promise.all([
        dashboardService.getAdminDashboardData(),
        approvalService.getPendingRegistrations(),
        regionPromise,
      ]);

      if (dashRes.data?.success) {
        const d = dashRes.data.data || {};
        setStats(d.stats || initialDashboardState.stats);
        setPendingCategorized(d.pendingCategorized || initialDashboardState.pendingCategorized);
        setNotifications(d.notifications || []);
        // Extended sections: read from API if provided, else derive/placeholder (TODO)
        setMemberStats(d.memberStats || { total: null, active: null, regular: null, luarBiasa: null });
        setMemberDistribution(d.memberDistribution || {
          jenis: { reguler: 0, luarBiasa: 0 },
          status: { aktif: 0, menunggu: 0, nonAktif: 0 },
        });
        setSimpananSummary(d.simpananSummary || { total: null, pokok: null, wajib: null, sukarela: null });
        setSimpananDistribution(d.simpananDistribution || { byJenis: [], byTipe: [], byStatus: [] });
        setJualBeliSummary(d.jualBeliSummary || { totalPembiayaan: null, labaBerjalan: null, totalDP: null, pendingApproval: null });
        setPinjamanSummary(d.pinjamanSummary || { total: null, pending: null, lunasRatio: null });
        setInvestasiSummary(d.investasiSummary || { total: null, pembiayaanAktif: null, sukuk: null });
        setPendanaanSummary(d.pendanaanSummary || { totalAktif: null, bagiHasilMargin: null, pending: null });
      }
      if (regionRes?.data?.success) {
        const r = regionRes.data.data || {};
        if (r.memberDistribution) setMemberDistribution(r.memberDistribution);
        if (r.memberStats) setMemberStats(r.memberStats);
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
        // Debounce fetchData: 300ms
        if (fetchDebounceRef.current) {
          clearTimeout(fetchDebounceRef.current);
        }
        fetchDebounceRef.current = setTimeout(() => {
          fetchData();
        }, 300);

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

  // Derive member totals from existing stats when API does not provide memberStats
  const memberStatsMemo = useMemo(() => {
    if (memberStats && memberStats.total != null) return memberStats;
    const totalStat = (stats || []).find((s) => String(s.title || "").toLowerCase().includes("total anggota"));
    return { ...memberStats, total: totalStat ? totalStat.value : null };
  }, [memberStats, stats]);

  return {
    loading,
    error,
    statsList,
    categorizedData,
    totalPending,
    notifications,
    fetchData,
    // Extended section data (TODO: wire to real API endpoints when available)
    memberStats: memberStatsMemo,
    memberDistribution,
    simpananSummary,
    simpananDistribution,
    jualBeliSummary,
    pinjamanSummary,
    investasiSummary,
    pendanaanSummary,
  };
};

export default useDashboardData;
