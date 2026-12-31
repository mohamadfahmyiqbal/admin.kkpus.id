import { useRef } from "react";
import { Printer, DownloadSimple } from "phosphor-react";
import DOMPurify from "dompurify";
import TailwindModal from "../ui/TailwindModal";

export const TransactionDetailModal = ({
  show,
  onHide,
  transaction,
  formatRupiah,
}) => {
  const printRef = useRef(null);

  if (!transaction) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isCompleted = [
    "Selesai",
    "COMPLETED",
    "APPROVED",
    "READY_TO_PAY",
    "PENDING_EXTERNAL",
    "DISBURSED",
  ].includes(transaction.status);

  const sanitizeHtml = (html) => {
    const allowedTags = new Set([
      "div", "span", "p", "table", "tr", "td", "th",
      "thead", "tbody", "h1", "h2", "h3", "h4", "h5", "h6",
      "br", "hr", "strong", "b", "em", "i", "ul", "ol", "li",
    ]);
    const allowedAttrs = new Set(["class", "style", "id"]);

    if (typeof DOMPurify !== "undefined") {
      return DOMPurify.sanitize(html, {
        ADD_TAGS: ["table", "thead", "tbody", "tr", "td", "th"],
        ADD_ATTR: ["class", "style", "id"],
        FORCE_BODY: false,
      });
    }

    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    const nodes = [];
    const walker = document.createTreeWalker(tmp, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) nodes.push(node);
    for (const n of nodes) {
      if (n.nodeType === Node.ELEMENT_NODE) {
        const tag = n.tagName.toLowerCase();
        if (!allowedTags.has(tag)) {
          n.remove();
          continue;
        }
        for (const attr of [...n.attributes]) {
          const name = attr.name.toLowerCase();
          if (!allowedAttrs.has(name) || name.startsWith("on") || /^javascript:/i.test(attr.value)) {
            n.removeAttribute(attr.name);
          }
        }
      }
    }
    return tmp.innerHTML;
  };

  // Fungsi Cetak Khusus Area Struk / Invoice Modal Saja
  const handlePrint = () => {
    if (!printRef.current) return;
    const printContents = printRef.current.innerHTML;
    const invoiceId = transaction.id || "transaksi";

    const printWindow = window.open("", "_blank", "width=800,height=800");
    if (!printWindow) {
      window.print();
      return;
    }

    // DOM manipulation (tanpa document.write): struktur HTML statis tanpa data user.
    const doc = printWindow.document;
    doc.open();
    doc.documentElement.innerHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Invoice</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <style>
    body{background-color:#fff;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;}
    .invoice-container{max-width:500px;margin:0 auto;border:1px solid #e2e8f0;padding:28px;border-radius:12px;}
    .border-dashed{border-style:dashed!important;}
    @media print{body{padding:0;}.invoice-container{border:none;}}
  </style>
</head>
<body>
  <div class="invoice-container"></div>
</body>
</html>`;

    // invoiceId dimasukkan ke title via textContent (output encoding, bukan innerHTML)
    const titleEl = doc.querySelector("title");
    if (titleEl) titleEl.textContent = `Invoice-${String(invoiceId)}`;

    // printContents disisipkan via innerHTML setelah sanitasi allowlist (output encoding data user)
    const container = doc.querySelector(".invoice-container");
    if (container) {
      container.innerHTML = sanitizeHtml(printContents);

      const script = doc.createElement("script");
      script.textContent = "window.onload=function(){window.focus();window.print();setTimeout(function(){window.close();},500);};";
      container.parentElement.appendChild(script);
    }

    doc.close();
  };

// Fungsi Download PDF Invoice
const handleDownloadPdf = () => {
   if (!printRef.current) return;
   const printContents = printRef.current.innerHTML;
   const invoiceId = transaction.id || "transaksi";

   const printWindow = window.open("", "_blank", "width=800,height=800");
   if (!printWindow) return;

   // DOM manipulation (tanpa document.write): struktur HTML statis tanpa data user.
   const doc = printWindow.document;
   doc.open();
   doc.documentElement.innerHTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Invoice</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
  <style>
    body{background-color:#fff;padding:24px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;}
    .invoice-container{max-width:550px;margin:0 auto;border:1px solid #cbd5e1;padding:32px;border-radius:12px;}
    .border-dashed{border-style:dashed!important;}
    @media print{body{padding:0;}.invoice-container{border:none;}}
  </style>
</head>
<body>
  <div class="invoice-container"></div>
</body>
</html>`;

  // invoiceId dimasukkan ke title via textContent (output encoding, bukan innerHTML)
  const titleEl = doc.querySelector("title");
  if (titleEl) titleEl.textContent = `Invoice-${String(invoiceId)}`;

  // printContents disisipkan via innerHTML setelah sanitasi allowlist (output encoding data user)
  const container = doc.querySelector(".invoice-container");
  if (container) {
    container.innerHTML = sanitizeHtml(printContents);

    const script = doc.createElement("script");
    script.textContent = "window.onload=function(){window.focus();window.print();setTimeout(function(){window.close();},500);};";
    container.parentElement.appendChild(script);
  }

  doc.close();
};

  return (
    <TailwindModal show={show} onHide={onHide} size="md" className="shadow-lg">
      <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4 px-4">
        <div>
          <h2 className="font-bold text-neutral-900 text-lg">INVOICE TRANSAKSI</h2>
          <p className="text-neutral-500 text-sm">Koperasi PUS</p>
        </div>
        <button
          type="button"
          onClick={onHide}
          className="text-neutral-400 hover:text-neutral-600 transition-colors p-1 rounded-full hover:bg-neutral-100"
          aria-label="Tutup"
        >
          &times;
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div
          className="invoice-container p-4 md:p-5 bg-white rounded-xl shadow-sm border border-neutral-200"
          ref={printRef}
        >
          <div className="text-center mb-4">
            <h2 className="font-bold text-neutral-900 mb-1">INVOICE TRANSAKSI</h2>
            <p className="text-neutral-500 text-sm mb-0">Koperasi PUS</p>
          </div>

          <div className="flex justify-center mb-4">
            <span
              className={`inline-block px-3 py-1.5 rounded-md text-xs font-bold uppercase border tracking-widest ${
                isCompleted
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
              style={{
                borderColor: isCompleted
                  ? "rgba(4, 120, 87, 0.3)"
                  : "rgba(180, 83, 9, 0.3)",
                letterSpacing: "1px",
              }}
            >
              {isCompleted ? "LUNAS" : "PENDING"}
            </span>
          </div>

          <hr className="border-t border-neutral-300/25 my-4" />

          <div className="mb-4 mt-4">
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-sm">No. Invoice</span>
              <span className="font-semibold text-neutral-900 text-sm">
                {transaction.id?.toUpperCase() || transaction.transaction_id?.toUpperCase() || "-"}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-sm">Waktu</span>
              <span className="font-semibold text-neutral-900 text-sm">
                {formatDate(transaction.date || transaction.created_at)}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-sm">Anggota</span>
              <span className="font-semibold text-neutral-900 text-sm">
                {transaction.member || transaction.full_name || "-"}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-sm">ID Anggota</span>
              <span className="font-semibold text-neutral-900 text-sm">
                {transaction.member_id?.substring(0, 8) || "-"}
              </span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-neutral-500 text-sm">Kasir / Teller</span>
              <span className="font-semibold text-neutral-900 text-sm">Sistem</span>
            </div>
          </div>

          <hr
            className="border-t border-neutral-300/25 border-dashed my-4"
            style={{ borderStyle: "dashed" }}
          />

          <div className="mt-4 mb-4">
            <h3 className="font-bold text-neutral-500 text-sm uppercase mb-3">
              Rincian Transaksi
            </h3>
            <div className="flex justify-between items-center mb-3">
              <div>
                <p className="font-bold text-neutral-900 mb-0">
                  {transaction.product_name || transaction.type || "Simpanan"}
                </p>
                <p className="text-sm text-neutral-500">Kategori: {transaction.type}</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-neutral-900">
                  {formatRupiah(transaction.amount || 0)}
                </span>
              </div>
            </div>
          </div>

          <hr
            className="border-t border-neutral-300/25 border-dashed my-4"
            style={{ borderStyle: "dashed" }}
          />

          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-neutral-500 text-sm">Subtotal</span>
              <span className="font-semibold text-neutral-900 text-sm">
                {formatRupiah(transaction.amount || 0)}
              </span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-neutral-500 text-sm">Biaya Admin</span>
              <span className="font-semibold text-neutral-900 text-sm">Rp 0</span>
            </div>
            <div className="flex justify-between items-center bg-neutral-50 p-3 rounded-xl mt-3">
              <span className="font-bold text-neutral-900">Total Pembayaran</span>
              <span className="font-bold text-xl text-blue-600">
                {formatRupiah(transaction.amount || 0)}
              </span>
            </div>
          </div>

          <div className="text-center mt-5">
            <p className="text-neutral-500 text-sm">
              Terima kasih telah bertransaksi.
              <br />
              Simpan struk ini sebagai bukti transaksi yang sah.
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3 flex flex-col sm:flex-row gap-2 justify-between items-center rounded-b-xl">
        <button
          type="button"
          onClick={onHide}
          className="flex-none border border-neutral-300 text-neutral-700 font-medium rounded-xl px-4 py-2 hover:bg-neutral-100 transition-colors"
        >
          Tutup
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="border border-blue-600 text-blue-600 font-medium rounded-xl px-3 py-2 hover:bg-blue-600 hover:text-white transition-colors flex items-center gap-2"
            title="Download / Simpan sebagai PDF"
          >
            <DownloadSimple size={18} aria-hidden="true" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="bg-blue-600 text-white font-medium rounded-xl px-4 py-2 hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Printer size={18} aria-hidden="true" />
            <span>Cetak Invoice</span>
          </button>
        </div>
      </div>
    </TailwindModal>
  );
};

export default TransactionDetailModal;
