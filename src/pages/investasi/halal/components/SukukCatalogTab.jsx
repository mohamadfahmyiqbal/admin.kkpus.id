import { useState, useEffect } from "react";
import { Eye, Users, SmileyMeh } from "phosphor-react";
import api from "../../../../utils/api/common";
import DetailSukukModal from "./DetailSukukModal";
import SukukInvestorsModal from "./SukukInvestorsModal";

const formatCurrency = (val) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

const filterInput = (props) => (
  <input
    className="mt-2 text-lowercase rounded-lg shadow-none border border-neutral-200 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none"
    {...props}
  />
);

const statusVariant = (status) => {
  if (status === "OPEN") return "bg-emerald-600 text-white";
  return "bg-neutral-200 text-neutral-800";
};

const SukukCatalogTab = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showInvestors, setShowInvestors] = useState(false);
  const [selectedSukuk, setSelectedSukuk] = useState(null);
  const [filters, setFilters] = useState({
    type: "",
    issue_name: "",
    issuer: "",
    min_investment: "",
    total_amount: "",
    tenor: "",
    coupon: "",
    price: "",
    status: "",
  });

  const handleFilterChange = (e, field) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const filteredData = data.filter(
    (item) =>
      (item.type || "").toLowerCase().includes(filters.type.toLowerCase()) &&
      (item.issue_name || "")
        .toLowerCase()
        .includes(filters.issue_name.toLowerCase()) &&
      (item.issuer || "")
        .toLowerCase()
        .includes(filters.issuer.toLowerCase()) &&
      String(item.min_investment || "")
        .toLowerCase()
        .includes(filters.min_investment.toLowerCase()) &&
      String(item.total_amount || "")
        .toLowerCase()
        .includes(filters.total_amount.toLowerCase()) &&
      String(item.tenor || "")
        .toLowerCase()
        .includes(filters.tenor.toLowerCase()) &&
      (item.coupon || "")
        .toLowerCase()
        .includes(filters.coupon.toLowerCase()) &&
      String(item.price || "")
        .toLowerCase()
        .includes(filters.price.toLowerCase()) &&
      (item.status || "").toLowerCase().includes(filters.status.toLowerCase())
  );

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const res = await api.get("/financing/sukuk/catalog");
      if (res.data && res.data.data) {
        setData(res.data.data);
      } else {
        setData([]);
      }
    } catch (err) {
      /* console.error: "Gagal mengambil data investasi:", err */
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  return (
    <>
      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden mt-3">
        <div className="p-4">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h5 className="font-bold mb-1 text-neutral-900">
                Katalog Produk Investasi
              </h5>
              <p className="text-neutral-500 mb-0 text-sm">
                Daftar produk sukuk yang tersedia untuk anggota koperasi.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchCatalog}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium border border-neutral-300 text-neutral-700 shadow-sm bg-white hover:bg-neutral-50 transition-colors"
            >
              <svg
                className="w-4 h-4 text-neutral-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full align-middle divide-y divide-neutral-200">
              <caption className="sr-only">Katalog produk sukuk — nama, jenis, tingkat bagi hasil, tenor, dan status</caption>
              <thead className="bg-neutral-100 sticky top-0 z-20 text-neutral-500 uppercase">
                <tr>
                  <th className="py-3 px-4 border-b border-neutral-200">Aksi</th>
                  <th className="py-3 border-b border-neutral-200">Jenis</th>
                  <th className="py-3 border-b border-neutral-200">Nama</th>
                  <th className="py-3 border-b border-neutral-200">Penerbit</th>
                  <th className="py-3 text-end border-b border-neutral-200">Nilai Pendanaan</th>
                  <th className="py-3 text-end border-b border-neutral-200">Target Pendanaan</th>
                  <th className="py-3 text-center border-b border-neutral-200">Tenor</th>
                  <th className="py-3 text-center border-b border-neutral-200">Proyeksi</th>
                  <th className="py-3 text-center border-b border-neutral-200">Harga Sukuk</th>
                  <th className="py-3 text-center border-b border-neutral-200">Status</th>
                </tr>
                <tr className="bg-neutral-100 border-b border-neutral-200">
                  <th className="py-2 px-2 border-b-0" />
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.type,
                      onChange: (e) => handleFilterChange(e, "type"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.issue_name,
                      onChange: (e) => handleFilterChange(e, "issue_name"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.issuer,
                      onChange: (e) => handleFilterChange(e, "issuer"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.min_investment,
                      onChange: (e) => handleFilterChange(e, "min_investment"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.total_amount,
                      onChange: (e) => handleFilterChange(e, "total_amount"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.tenor,
                      onChange: (e) => handleFilterChange(e, "tenor"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.coupon,
                      onChange: (e) => handleFilterChange(e, "coupon"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.price,
                      onChange: (e) => handleFilterChange(e, "price"),
                    })}
                  </th>
                  <th className="py-2 px-1 border-b-0">
                    {filterInput({
                      "aria-label": "Filter Cari",
                      size: "sm",
                      placeholder: "Cari...",
                      value: filters.status,
                      onChange: (e) => handleFilterChange(e, "status"),
                    })}
                  </th>
                </tr>
              </thead>
              <tbody className="border-t border-neutral-200">
                {loading ? (
                  <tr>
                    <td colSpan="10" className="text-center py-5">
                      <span className="inline-block h-4 w-4 border-2 border-neutral-200 border-t-emerald-600 rounded-full animate-spin mr-2" role="status" aria-hidden="true" />
                      <span className="text-neutral-500 font-medium">Memuat katalog investasi...</span>
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center py-5 text-neutral-500">
                      <div className="flex flex-col items-center">
                        <div className="bg-neutral-100 rounded-full p-3 mb-3">
                          <SmileyMeh size={32} className="text-neutral-400" aria-hidden="true" />
                        </div>
                        <h6 className="font-semibold text-neutral-900">
                          Katalog Kosong
                        </h6>
                        <p className="mb-0 text-neutral-500 text-sm">
                          Belum ada penawaran produk investasi saat ini.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center py-5 text-neutral-500">
                      <div className="flex flex-col items-center">
                        <div className="bg-neutral-100 rounded-full p-3 mb-3">
                          <SmileyMeh size={32} className="text-neutral-400" aria-hidden="true" />
                        </div>
                        <h6 className="font-semibold text-neutral-900">
                          Data Tidak Ditemukan
                        </h6>
                        <p className="mb-0 text-neutral-500 text-sm">
                          Belum ada penawaran produk investasi yang sesuai pencarian.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredData.map((item) => (
                    <tr
                      key={item.issue_id}
                      className="border-b border-neutral-200 hover:bg-neutral-50 transition-colors"
                    >
                      <td className="text-center px-4">
                        <div className="flex gap-2 justify-center">
                          <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 shadow-sm p-1"
                            style={{ width: "32px", height: "32px" }}
                            title="Lihat Detail Sukuk"
                            aria-label="Lihat Detail Sukuk"
                            onClick={() => {
                              setSelectedSukuk(item);
                              setShowDetail(true);
                            }}
                          >
                            <Eye size={18} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-full bg-navy-50 border border-navy-200 hover:bg-navy-100 shadow-sm p-1"
                            style={{ width: "32px", height: "32px" }}
                            title="Lihat Anggota"
                            aria-label="Lihat Anggota"
                            onClick={() => {
                              setSelectedSukuk(item);
                              setShowInvestors(true);
                            }}
                          >
                            <Users size={18} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="text-neutral-500 text-nowrap">
                        {item.type}
                      </td>
                      <td className="font-bold text-neutral-900 text-nowrap">
                        {item.issue_name}
                      </td>
                      <td className="text-neutral-500 text-nowrap">
                        {item.issuer}
                      </td>
                      <td className="font-bold text-end text-neutral-900">
                        {formatCurrency(item.min_investment)}
                      </td>
                      <td className="font-bold text-end text-emerald-600">
                        {formatCurrency(item.total_amount)}
                      </td>
                      <td className="text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded border border-neutral-300 text-neutral-800 text-xs bg-neutral-100">
                          {item.tenor || "-"}
                        </span>
                      </td>
                      <td className="text-center font-bold text-emerald-600 text-nowrap">
                        {item.coupon}
                      </td>
                      <td className="font-bold text-end text-neutral-900">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="text-center">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusVariant(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DetailSukukModal
        show={showDetail}
        onHide={() => setShowDetail(false)}
        transaction={selectedSukuk}
      />
      <SukukInvestorsModal
        show={showInvestors}
        onHide={() => setShowInvestors(false)}
        transaction={selectedSukuk}
      />
    </>
  );
};

export default SukukCatalogTab;