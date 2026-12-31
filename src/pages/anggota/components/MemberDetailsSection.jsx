const MemberDetailsSection = ({ data }) => {
  const { memberTypeDetail, member_type, member, registered_at, email, phone_number } = data || {};

  const section = (title, children) => (
    <>
      <h6 className="font-bold mb-3 mt-4 text-neutral-900">{title}</h6>
      <div className="border rounded-xl shadow-sm p-4 mb-4 bg-white dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700">
        {children}
      </div>
    </>
  );

  const row = (label, value) => (
    <div className="border-b border-neutral-200 pb-2 mb-2 flex justify-between last:mb-0">
      <span className="text-neutral-500 font-medium text-sm">{label}</span>
      <span className="font-semibold text-neutral-900 text-start">{value || "-"}</span>
    </div>
  );

  return (
    <>
      {section(
        "3. Informasi Akun",
        <>
          {row("Waktu Pendaftaran", registered_at ? new Date(registered_at).toLocaleString("id-ID") : "-")}
          {row("Tipe Anggota", memberTypeDetail?.status_name || member?.status?.status_name || member_type || "-")}
          {row("Role / Akses", member?.roleAssignments && member.roleAssignments.length > 0
            ? member.roleAssignments.map((e) => e.role?.role_name).join(", ")
            : "Anggota")}
          {row("Email", email || "-")}
          {row("No. Handphone", phone_number || "-")}
          {row("No. Telepon Darurat", member?.emergencyContacts?.[0]?.phone_number || "-")}
          {row("Hubungan Kontak Darurat", member?.emergencyContacts?.[0]?.relation
            ? `${member.emergencyContacts[0].contact_name} (${member.emergencyContacts[0].relation})`
            : "-")}
        </>
      )}

      {section(
        "4. Informasi Pekerjaan",
        <>
          {row("Pekerjaan / Jabatan", member?.employments?.[0]?.occupation || "-")}
          {row("Nama Instansi / Perusahaan", member?.employments?.[0]?.employer_name || "-")}
          {row("Alamat Instansi", member?.employments?.[0]?.employer_address || "-")}
        </>
      )}

      {section(
        "5. Informasi Bank",
        <>
          {row("Nama Bank", member?.bankAccounts?.[0]?.bank_name || "-")}
          {row("No. Rekening", member?.bankAccounts?.[0]?.bank_account_no || "-")}
          {row("Nama Pemilik Rekening", member?.bankAccounts?.[0]?.account_holder || "-")}
        </>
      )}
    </>
  );
};

export default MemberDetailsSection;