import { User } from "phosphor-react";

const TerminationMemberInfoSection = ({ data }) => {
  const member = data?.member;
  const memberName = member?.full_name || "-";
  const memberType = data?.member?.status?.status_name || member?.member_type || "Anggota";
  const email = member?.account?.email || member?.email || "-";
  const phone = member?.phone_number || "-";
  const submittedAt = data?.submitted_at;
  const emergencyContact = member?.emergencyContacts?.[0];
  const employment = member?.employments?.[0];
  const bankAccount = member?.bankAccounts?.[0];

  const row = (label, value) => (
    <div className="mb-2 flex justify-between">
      <span className="text-neutral-500 font-medium text-sm">{label}</span>
      <span className="font-bold text-neutral-900">{value || "-"}</span>
    </div>
  );

  return (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">
        1. Informasi Anggota Lengkap
      </h6>
      <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        <div className="flex items-center mb-4">
          <div
            className="rounded-full text-red-500 flex items-center justify-center mr-3 bg-red-100 w-[60px] h-[60px] flex-shrink-0"
          >
            <User size={28} aria-hidden="true" />
          </div>
          <div>
            <h5 className="font-bold mb-1 text-neutral-900">{memberName}</h5>
            <span className="bg-neutral-200/10 text-neutral-600 px-3 py-1 rounded-full font-bold">
              {memberType}
            </span>
          </div>
        </div>

        {row("Waktu Pengajuan", submittedAt ? new Date(submittedAt).toLocaleString("id-ID") : "-")}
        {row("NIK / Identitas", member?.nik_ktp || "-")}
        {row("Email", email)}
        {row("No HP", phone)}

        <div className="mt-4 border-t pt-3 border-neutral-200 dark:border-neutral-700">
          <h6 className="font-bold text-neutral-900 text-xs mb-3 uppercase">Kontak Darurat</h6>
          {row("Nama", emergencyContact?.contact_name || "-")}
          {row("Hubungan", emergencyContact?.relation || "-")}
          {row("Telepon", emergencyContact?.phone_number || "-")}
        </div>

        <div className="mt-4 border-t pt-3 border-neutral-200 dark:border-neutral-700">
          <h6 className="font-bold text-neutral-900 text-xs mb-3 uppercase">Informasi Pekerjaan</h6>
          {row("Instansi", employment?.employer_name || "-")}
          {row("Jabatan", employment?.occupation || "-")}
        </div>

        <div className="mt-4 border-t pt-3 border-neutral-200 dark:border-neutral-700">
          <h6 className="font-bold text-neutral-900 text-xs mb-3 uppercase">Informasi Bank</h6>
          {row("Bank", bankAccount?.bank_name || "-")}
          {row("No Rekening", bankAccount?.bank_account_no || "-")}
          {row("Atas Nama", bankAccount?.account_holder || "-")}
        </div>
      </div>
    </>
  );
};

export default TerminationMemberInfoSection;