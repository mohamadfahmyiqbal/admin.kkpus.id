/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo } from "react";
import TailwindModal from "../../../components/ui/TailwindModal";
import { Receipt } from "phosphor-react";
import tabunganService from "../../../utils/api/UTabungan";
import ManualPaymentApprovalModal from "../../../components/modals/ManualPaymentApprovalModal";
import { MemberBillsTable, MemberBillsPagination } from "./details/MemberBillsTable";
import MemberInvoiceModal from "./details/MemberInvoiceModal";

export { default as MemberInfoModal } from "./details/MemberInfoModal";

const SpinnerIcon = ({ size = "w-5 h-5", className = "" }) => (
  <svg
    className={`${size} text-current animate-spin ${className}`}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

const initialSearchState = {
  periode: "",
  tanggal: "",
  namaAnggota: "",
  namaSetoran: "",
  jumlah: "",
  status: "",
};

export const MemberTransactionsModal = ({
  show,
  onHide,
  member,
  formatRupiah,
}) => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(initialSearchState);
  const [page, setPage] = useState(1);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [selectedVerificationTx, setSelectedVerificationTx] = useState(null);

  const fetchBills = async () => {
    if (!member) return;
    setLoading(true);
    try {
      const res = await tabunganService.getAdminTabunganBills(
        member.member_saving_target_id
      );
      setBills(res.data?.data || []);
    } catch (err) {
      /* console.error: "Gagal mengambil transaksi:", err */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show && member) {
      fetchBills();
      setSearch(initialSearchState);
      setPage(1);
    }
  }, [show, member]);

  const handleFilterChange = (field, val) => {
    setSearch((prev) => ({ ...prev, [field]: val }));
    setPage(1);
  };

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      const peri = b.due_date
        ? new Date(b.due_date).toLocaleDateString("id-ID", {
            month: "long",
            year: "numeric",
          })
        : "-";
      const tgl = b.due_date
        ? new Date(b.due_date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "-";
      const mName = member?.nama || "";
      const sName = b.item_name || "Setoran Tabungan";
      const jml = b.amount?.toString() || "";
      const st = b.status || "";

      return (
        peri.toLowerCase().includes(search.periode.toLowerCase()) &&
        tgl.toLowerCase().includes(search.tanggal.toLowerCase()) &&
        mName.toLowerCase().includes(search.namaAnggota.toLowerCase()) &&
        sName.toLowerCase().includes(search.namaSetoran.toLowerCase()) &&
        jml.toLowerCase().includes(search.jumlah.toLowerCase()) &&
        st.toLowerCase().includes(search.status.toLowerCase())
      );
    });
  }, [bills, member, search]);

  const totalPages = Math.ceil(filteredBills.length / 5);
  const pagedBills = useMemo(() => {
    return filteredBills.slice((page - 1) * 5, page * 5);
  }, [filteredBills, page]);

  return (
    <>
      <TailwindModal show={show} onHide={onHide} size="xl" className="border-none shadow-lg">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
          <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
            <div className="bg-info/10 p-2 rounded-lg flex items-center justify-center">
              <Receipt size={24} className="text-info" weight="fill" aria-hidden="true" />
            </div>
            Riwayat Transaksi - {member?.nama}
          </h3>
          <button
            type="button"
            onClick={onHide}
            className="text-neutral-400 hover:text-neutral-600 transition-colors"
            aria-label="Tutup"
          >
            &times;
          </button>
        </div>

        <div className="p-4 px-4 pb-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <SpinnerIcon className="text-primary" />
            </div>
          ) : (
            <>
              <MemberBillsTable
                bills={pagedBills}
                search={search}
                onFilterChange={handleFilterChange}
                member={member}
                formatRupiah={formatRupiah}
                onViewInvoice={(invoice) => {
                  setSelectedInvoice(invoice);
                  setShowInvoice(true);
                }}
                onVerifyPayment={(tx) => setSelectedVerificationTx(tx)}
              />

              <MemberBillsPagination
                page={page}
                totalPages={totalPages}
                totalItems={filteredBills.length}
                onPageChange={setPage}
              />
            </>
          )}
        </div>

        <div className="border-t border-neutral-200 pt-3 px-4 pb-4">
          <button
            type="button"
            onClick={onHide}
            className="w-full py-2 rounded-xl font-bold bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200"
          >
            Tutup
          </button>
        </div>
      </TailwindModal>

      <MemberInvoiceModal
        show={showInvoice}
        onHide={() => setShowInvoice(false)}
        invoice={selectedInvoice}
        member={member}
        formatRupiah={formatRupiah}
      />

      <ManualPaymentApprovalModal
        show={Boolean(selectedVerificationTx)}
        onHide={() => setSelectedVerificationTx(null)}
        transaction={selectedVerificationTx}
        onSuccess={() => {
          setSelectedVerificationTx(null);
          fetchBills();
        }}
      />
    </>
  );
};
