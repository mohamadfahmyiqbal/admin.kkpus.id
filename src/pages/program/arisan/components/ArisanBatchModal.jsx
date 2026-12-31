import TailwindModal from "../../../../components/ui/TailwindModal";

const ArisanBatchModal = ({
  show,
  onHide,
  formData,
  setFormData,
  onSave,
  isEditing,
}) => {
  return (
    <TailwindModal show={show} onHide={onHide} size="lg" className="shadow-2xl border-none">
      <div className="px-4 pt-4">
        <h5 className="font-bold text-blue-600 text-sm">
          {isEditing ? "Edit Batch Arisan" : "Buat Batch Arisan Baru"}
        </h5>
      </div>

      <div className="p-4 bg-neutral-50">
        {/* Informasi Program */}
        <div className="mb-4">
          <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4">
              <h6 className="font-bold text-neutral-500 mb-3 text-uppercase text-xs tracking-widest">
                Informasi Program
              </h6>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="col-span-1 md:col-span-2">
                  <div>
                    <label
                      htmlFor="program-name"
                      className="block text-xs font-medium text-neutral-700 mb-1.5"
                    >
                      Nama Program
                    </label>
                    <input
                      id="program-name"
                      type="text"
                      aria-label="Filter Contoh: Arisan Umrah Keluarga"
                      value={formData.program_name}
                      onChange={(e) =>
                        setFormData({ ...formData, program_name: e.target.value })
                      }
                      placeholder="Contoh: Arisan Umrah Keluarga"
                      className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <div>
                    <label
                      htmlFor="category"
                      className="block text-xs font-medium text-neutral-700 mb-1.5"
                    >
                      Kategori
                    </label>
                    <input
                      id="category"
                      type="text"
                      aria-label="Filter Contoh: Umrah"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      placeholder="Contoh: Umrah"
                      className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Nama Batch
                    </label>
                    <input
                      type="text"
                      aria-label="Filter Contoh: Batch 1 2026"
                      value={formData.batch_name}
                      onChange={(e) =>
                        setFormData({ ...formData, batch_name: e.target.value })
                      }
                      placeholder="Contoh: Batch 1 2026"
                      className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Target & Biaya */}
        <div className="mb-4">
          <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4">
              <h6 className="font-bold text-neutral-500 mb-3 text-uppercase text-xs tracking-widest">
                Target & Biaya
              </h6>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Kuota Peserta
                    </label>
                    <div className="flex items-end gap-2">
                      <input
                        type="number"
                        value={formData.participants_quota}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            participants_quota: e.target.value,
                          })
                        }
                        className="flex-1 block rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                      />
                      <span className="text-neutral-500 text-xs whitespace-nowrap">
                        Orang
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Jml. Keberangkatan
                    </label>
                    <div className="flex items-end gap-2">
                      <input
                        type="number"
                        value={formData.jumlah_keberangkatan}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            jumlah_keberangkatan: e.target.value,
                          })
                        }
                        className="flex-1 block rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                      />
                      <span className="text-neutral-500 text-xs whitespace-nowrap">
                        Orang
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Durasi Arisan
                    </label>
                    <div className="flex items-end gap-2">
                      <input
                        type="number"
                        value={formData.term_months}
                        onChange={(e) => {
                          const t = e.target.value;
                          const r = formData.target_amount;
                          if (t && r) {
                            const base = Math.floor(r / t);
                            const remainder = r % t;
                            setFormData({
                              ...formData,
                              term_months: t,
                              monthly_installment: base,
                              installment_last:
                                remainder > 0 ? base + remainder : base,
                            });
                          } else {
                            setFormData({
                              ...formData,
                              term_months: t,
                              monthly_installment: "",
                              installment_last: "",
                            });
                          }
                        }}
                        className="flex-1 block rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                      />
                      <span className="text-neutral-500 text-xs whitespace-nowrap">
                        Bulan
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Total Biaya Perjalanan <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm font-bold text-emerald-600"
                      value={formData.target_amount}
                      onChange={(vals) => {
                        const t = vals.target ? vals.target.value : vals.value;
                        const r = formData.term_months;
                        if (r && t) {
                          const base = Math.floor(t / r);
                          const remainder = t % r;
                          setFormData({
                            ...formData,
                            target_amount: t,
                            monthly_installment: base,
                            installment_last:
                              remainder > 0 ? base + remainder : base,
                          });
                        } else {
                          setFormData({
                            ...formData,
                            target_amount: t,
                            monthly_installment: "",
                            installment_last: "",
                          });
                        }
                      }}
                      placeholder="Rp 0"
                    />
                    <p className="text-neutral-500 text-xs mt-1">
                      Total dana yang dikumpulkan per peserta.
                    </p>
                  </div>
                </div>
                <div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Setoran Bulanan (Otomatis)
                    </label>
                    <input
                      type="text"
                      className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm font-bold border-0"
                      style={{ color: "#475569" }}
                      value={formData.monthly_installment}
                      readOnly
                      disabled
                    />
                    <p className="text-neutral-500 text-xs mt-1">
                      Dihitung otomatis (Biaya / Durasi).{" "}
                      {formData.installment_last &&
                        formData.installment_last !== formData.monthly_installment && (
                          <span className="text-amber-600">
                            Setoran terakhir: Rp {Number(formData.installment_last).toLocaleString("id-ID")}
                          </span>
                        )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pelaksanaan & Status */}
        <div className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4">
            <h6 className="font-bold text-neutral-500 mb-3 text-uppercase text-xs tracking-widest">
              Pelaksanaan & Status
            </h6>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Bulan Mulai
                  </label>
                  <select
                    value={formData.period_start_month}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        period_start_month: e.target.value,
                      })
                    }
                    className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm font-medium text-blue-600"
                  >
                    {[...Array(12)].map((_, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {new Date(0, idx).toLocaleString("id-ID", {
                          month: "long",
                        })}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Tahun Mulai
                  </label>
                  <input
                    type="number"
                    value={formData.period_start_year}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        period_start_year: e.target.value,
                      })
                    }
                    className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Status Batch
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="block w-full rounded-xl border-neutral-200 shadow-none bg-neutral-50 focus:ring-2 focus:ring-blue-500 p-2 text-sm font-medium text-blue-600"
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="OPEN">OPEN (Pendaftaran)</option>
                    <option value="ACTIVE">ACTIVE (Berjalan)</option>
                    <option value="COMPLETED">COMPLETED (Selesai)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 flex justify-end gap-2 border-t border-neutral-200 bg-neutral-50">
        <button
          type="button"
          onClick={onHide}
          className="px-4 py-2 rounded-full font-medium border border-neutral-300 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onSave}
          className="px-4 py-2 rounded-full font-medium shadow-sm bg-blue-600 text-white hover:bg-blue-700 transition-colors"
        >
          Simpan Perubahan
        </button>
      </div>
    </TailwindModal>
  );
};

export default ArisanBatchModal;
