import TailwindModal from "../../../../components/ui/TailwindModal";

const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const statusVariant = (status) => {
  if (status === "OPEN") return "bg-emerald-600 text-white";
  if (status === "CLOSED") return "bg-danger text-white";
  return "bg-neutral-200 text-neutral-800";
};

const transactionStatusVariant = (status) => {
  if (status === "APPROVED") return "bg-navy-600 text-white";
  if (status === "PAID") return "bg-emerald-600 text-white";
  return "bg-warning text-neutral-900";
};

const DetailSukukModal = ({ show, onHide, transaction }) => {
  if (!transaction) return null;

  return (
    <TailwindModal show={show} onHide={onHide} size="lg" centered>
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-3 px-4">
        <h2 className="font-bold text-neutral-900 text-lg flex items-center gap-2">
          Detail Investasi Halal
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
        <div className="mb-4 text-center">
          <h3 className="font-bold text-navy-600 mb-1">
            {transaction.issue_name || "Detail Sukuk"}
          </h3>
          <p className="text-neutral-500 mb-0 text-sm">
            Diterbitkan oleh: {transaction.issuer || "Koperasi"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <div className="bg-neutral-100 border border-neutral-200 rounded-lg p-4">
              <h6 className="font-bold mb-3 border-b border-neutral-200 pb-2 text-neutral-700">
                Informasi Pendanaan
              </h6>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Kategori</p>
                  <p className="font-semibold mb-0 text-neutral-900">
                    {transaction.type || "Sukuk"}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Status Penawaran</p>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusVariant(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Target Pendanaan</p>
                  <p className="font-semibold mb-0 text-neutral-900">
                    {formatCurrency(transaction.total_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Proyeksi Imbal Hasil</p>
                  <p className="font-semibold mb-0 text-emerald-600">
                    {transaction.coupon || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Tenor</p>
                  <p className="font-semibold mb-0 text-neutral-900">
                    {transaction.tenor || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Minimum Investasi</p>
                  <p className="font-semibold mb-0 text-neutral-900">
                    {formatCurrency(transaction.min_investment)}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Harga per Lembar</p>
                  <p className="font-semibold mb-0 text-neutral-900">
                    {formatCurrency(transaction.price)}
                  </p>
                </div>
                <div>
                  <p className="text-neutral-500 mb-1 text-xs">Periode Penawaran</p>
                  <p className="font-semibold mb-0 text-neutral-900 text-sm">
                    {transaction.start_date
                      ? new Date(transaction.start_date).toLocaleDateString("id-ID")
                      : "-"}
                    {" s/d "}
                    {transaction.end_date
                      ? new Date(transaction.end_date).toLocaleDateString("id-ID")
                      : "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="bg-neutral-100 border border-neutral-200 rounded-lg p-4">
              <h6 className="font-bold mb-2 text-neutral-700">Deskripsi Produk</h6>
              <p className="text-neutral-500 mb-0 text-sm leading-relaxed">
                {transaction.description ||
                  "Sukuk dengan imbal hasil menarik dan risiko terukur yang dikelola secara profesional sesuai prinsip syariah."}
              </p>
            </div>
          </div>

          {transaction.member && (
            <div className="md:col-span-2">
              <div className="bg-neutral-100 border border-neutral-200 rounded-lg p-4">
                <h6 className="font-bold mb-3 border-b border-neutral-200 pb-2 text-neutral-700">
                  Data Transaksi Anggota
                </h6>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-neutral-500 mb-1 text-xs">Nama Anggota</p>
                    <p className="font-semibold mb-0 text-neutral-900">
                      {transaction.member?.full_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-neutral-500 mb-1 text-xs">Tanggal Order</p>
                    <p className="font-semibold mb-0 text-neutral-900">
                      {transaction.order_date
                        ? new Date(transaction.order_date).toLocaleDateString("id-ID")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-neutral-500 mb-1 text-xs">Nominal Investasi</p>
                    <p className="font-bold text-navy-600 mb-0 text-lg">
                      {formatCurrency(transaction.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-neutral-500 mb-1 text-xs">Status Transaksi</p>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${transactionStatusVariant(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-neutral-200 pt-3 px-4 pb-4 flex justify-end">
        <button
          type="button"
          onClick={onHide}
          className="bg-neutral-200 text-neutral-800 font-medium rounded-full px-4 py-2 hover:bg-neutral-300 transition-colors"
        >
          Tutup
        </button>
      </div>
    </TailwindModal>
  );
};

export default DetailSukukModal;