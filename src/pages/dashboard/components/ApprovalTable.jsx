

import { ArrowRight } from "phosphor-react";
import EmptyState from "../../../components/ui/EmptyState";

const ApprovalTable = ({
  data = [],
  titleField = "item",
  nameField = "name",
  loading,
  emptyMessage,
  onAction,
  onSeeAll,
  seeAllPage,
}) => (
  <>
    <div className="table-responsive">
      <table className="min-w-full align-middle text-sm mb-0 border-collapse custom-table-admin">
        <thead>
          <tr
            className="uppercase text-xs text-neutral-500"
            style={{ letterSpacing: "0.5px", fontSize: "0.8rem" }}
          >
            <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200 rounded-tl-lg">
              Rincian
            </th>
            <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200">
              Nominal
            </th>
            <th scope="col" className="px-4 py-3 text-left bg-neutral-50 border-b border-neutral-200">
              Waktu
            </th>
            <th scope="col" className="px-4 py-3 text-right bg-neutral-50 border-b border-neutral-200 rounded-tr-lg">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="4" className="text-center py-4 text-neutral-500">
                <span className="inline-block h-4 w-4 border-b-2 border-emerald-600 rounded-full animate-spin mr-2" aria-hidden="true" />
                Memuat data...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan="4" className="p-0">
                <EmptyState title="Antrian Kosong" message={emptyMessage} />
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={item.id} className="border-b border-neutral-100 hover:bg-neutral-50">
                <td className="px-4 py-4 border-b border-neutral-100">
                  <div
                    className="font-bold text-neutral-900 mb-1 truncate"
                    style={{ maxWidth: "180px" }}
                  >
                    {item[titleField] || item.full_name || item.item || item.name || "-"}
                  </div>
                  <div
                    className="text-neutral-500 truncate"
                    style={{ maxWidth: "180px" }}
                  >
                    {item[nameField] || item.status_name || item.name || item.tx_category || "-"}
                  </div>
                </td>
                <td className="px-4 py-4 font-semibold text-neutral-900 border-b border-neutral-100">
                  {item.amount || "-"}
                </td>
                <td className="px-4 py-4 text-neutral-500 border-b border-neutral-100">
                  {item.date || "-"}
                </td>
                <td className="px-4 py-4 text-right border-b border-neutral-100">
                  <button
                    type="button"
                    className="rounded-full px-3 py-2 shadow-sm border border-neutral-300 bg-white text-emerald-600 font-semibold text-xs hover:bg-neutral-50"
                    onClick={() => onAction(item)}
                  >
                    {item.is_manual_payment ? "Proses" : item.registration_id ? "Review" : "Proses"}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
    {data.length > 0 && (
      <div className="text-center py-3 border-top mt-2">
        <button
          type="button"
          className="text-xs font-bold p-0 inline-flex items-center gap-1 text-emerald-600 hover:underline"
          onClick={() => onSeeAll(seeAllPage)}
          aria-label={`Lihat semua ${seeAllPage || "data"} antrian persetujuan`}
        >
          Lihat Semua <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>
    )}
  </>
);

export default ApprovalTable;
