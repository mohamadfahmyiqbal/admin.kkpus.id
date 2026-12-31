import { useState, useEffect } from "react";
import { FaSave, FaSyncAlt, FaPlus, FaTrash, FaEdit } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";

const ServiceRow = ({ svc, index, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(svc);

  const handleSave = () => onUpdate(index, { ...svc, ...form });

  if (editing) {
    return (
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-2 font-medium">{svc.id || index + 1}</td>
        <td className="px-4 py-2">
          <input
            className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Judul"
          />
        </td>
        <td className="px-4 py-2">
          <textarea
            className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm resize-none"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Deskripsi"
          />
        </td>
        <td className="px-4 py-2">
          <input
            className="w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-sm"
            value={form.icon}
            onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            placeholder="bi-briefcase"
          />
        </td>
        <td className="px-4 py-2">
          <div className="flex gap-1">
            <button
              type="button"
              className="w-7 h-7 rounded-md border border-emerald-500 text-emerald-600 flex items-center justify-center hover:bg-emerald-50 transition-colors text-xs"
              onClick={handleSave}
            >
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            </button>
            <button
              type="button"
              className="w-7 h-7 rounded-md border border-gray-300 text-gray-600 flex items-center justify-center hover:bg-gray-100 transition-colors text-xs"
              onClick={() => setEditing(false)}
            >
              Batal
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-2 font-medium">{svc.id || index + 1}</td>
      <td className="px-4 py-2">{svc.title || "-"}</td>
      <td className="px-4 py-2">{svc.description || "-"}</td>
      <td className="px-4 py-2">{svc.icon || "-"}</td>
      <td className="px-4 py-2">
        <div className="flex gap-1">
          <button
            type="button"
            className="w-7 h-7 rounded-md border border-primary text-primary flex items-center justify-center hover:bg-primary/10 transition-colors text-xs"
            onClick={() => setEditing(true)}
          >
            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
          </button>
          <button
            type="button"
            className="w-7 h-7 rounded-md border border-red-500 text-red-500 flex items-center justify-center hover:bg-red-50 transition-colors text-xs"
            onClick={() => onDelete(svc.id)}
          >
            <svg className="h-3 w-3 fill-current text-red-500" viewBox="0 0 20 20"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </td>
    </tr>
  );
};

const LandingDataPage = () => {
  const [data, setData] = useState({
    stats: { active_members: 0, financed_businesses: 0, satisfaction_rate: 0, cities: 0 },
    about: { title: "", description: "", vision: "", mission: "" },
    contact: { phone: "", email: "", address: "" },
    servicesTitle: "",
    servicesSubtitle: "",
    services: [],
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await landingService.getContent();
      if (res.data) setData(res.data);
    } catch (err) {
      setError("Gagal mengambil data. Pastikan server berjalan.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSave = async (section, payload) => {
    setSaving(true);
    try {
      await landingService.saveSection(section, payload);
      Swal.fire("Berhasil", `${section} tersimpan`, "success");
      fetchAll();
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id) => {
    const { isConfirmed } = await Swal.fire({
      title: "Hapus Layanan?",
      text: "Tindakan ini tidak bisa dibatalkan",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
    });
    if (!isConfirmed) return;
    setSaving(true);
    try {
      await landingService.deleteService(id);
      Swal.fire("Berhasil", "Layanan dihapus", "success");
      fetchAll();
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateService = (index, updated) => {
    setData((d) => {
      const services = [...d.services];
      services[index] = updated;
      return { ...d, services };
    });
  };

  if (loading) {
    return <div className="text-center py-10"><svg className="animate-spin h-8 w-8 text-primary mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg></div>;
  }

  return (
    <div className="container max-w-full py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="mb-0 font-bold text-gray-800">Data Landing Page</h2>
        </div>
        <button
          type="button"
          className="px-4 py-2 border border-primary rounded-md shadow-sm text-primary hover:bg-primary hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          onClick={fetchAll} disabled={loading}
        >
          <svg className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path className="stroke-2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          Refresh
        </button>
      </div>
      {error && <div className="rounded-md bg-red-100 p-3 mb-6 flex items-start gap-2"><svg className="flex-shrink-0 w-5 h-5 text-red-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 6l1.07-1.07a1.998 1.998 0 012.83 0L8.9 4.1a1.998 1.998 0 012.83 0l1.07 1.07L10 8.4l-2.83 2.83a1.998 1.998 0 010 2.83l-1.07.93a1.998 1.998 0 01-2.83 0l-1.07-1.07a1.998 1.998 0 010-2.83l2.16-2.16L2.93 6zM8 10a2 2 0 11-4 0 2 2 0 014 0zm7.06-4.94a1.996 1.996 0 012.83 0l1.07 1.07a2 2 0 11-2.83 2.83l-1.07-1.07a1.996 1.996 0 010-2.83l1.07-1.07zM2 4.99a2 2 0 012.02 0L10 15.01l6.98-7.02a2 2 0 010 2.83L14.02 22 2 4.99z"/></svg><span className="text-sm text-red-700">{error}</span></div>}

      <div className="space-y-6">
        {/* Statistik */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
            <span className="font-semibold">Statistik (Stats)</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Anggota Aktif
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    value={data.stats.active_members}
                    onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, active_members: Number(e.target.value) || 0 } }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Usaha Dibiayai
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    value={data.stats.financed_businesses}
                    onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, financed_businesses: Number(e.target.value) || 0 } }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tingkat Kepuasan (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    value={data.stats.satisfaction_rate}
                    onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, satisfaction_rate: Number(e.target.value) || 0 } }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kota
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    value={data.stats.cities}
                    onChange={(e) => setData((d) => ({ ...d, stats: { ...d.stats, cities: Number(e.target.value) || 0 } }))}
                  />
                </div>
              </div>
              <button
                type="button"
                className="mt-4 px-4 py-2 bg-primary text-white rounded-md shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                onClick={() => handleSave("stats", data.stats)} disabled={saving}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
                Simpan Statistik
              </button>
            </form>
          </div>
        </div>

        {/* Tentang Kami */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
            <span className="font-semibold">Tentang Kami (About)</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <form>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={data.about.title}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, title: e.target.value } }))}
                  placeholder="Membangun Ekonomi Umat"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={3}
                  value={data.about.description}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, description: e.target.value } }))}
                  placeholder="Paguyuban Usaha Sukses hadir sebagai wadah koperasi modern..."
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Visi
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={2}
                  value={data.about.vision}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, vision: e.target.value } }))}
                  placeholder="Menjadi koperasi syariah terpercaya..."
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Misi
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={2}
                  value={data.about.mission}
                  onChange={(e) => setData((d) => ({ ...d, about: { ...d.about, mission: e.target.value } }))}
                  placeholder="Memberikan layanan pembiayaan syariah yang adil..."
                />
              </div>
              <button
                type="button"
                className="mt-4 px-4 py-2 bg-primary text-white rounded-md shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                onClick={() => handleSave("about", data.about)} disabled={saving}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
                Simpan About
              </button>
            </form>
          </div>
        </div>

        {/* Kontak */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
            <span className="font-semibold">Kontak (Contact)</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telepon
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    value={data.contact.phone}
                    onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, phone: e.target.value } }))}
                    placeholder="0812-3456-7890"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                    value={data.contact.email}
                    onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, email: e.target.value } }))}
                    placeholder="info@pbs.co.id"
                  />
                </div>
                <div className="col-span-full md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alamat
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                    rows={2}
                    value={data.contact.address}
                    onChange={(e) => setData((d) => ({ ...d, contact: { ...d.contact, address: e.target.value } }))}
                    placeholder="Jl. Contoh No. 123, Kota"
                  />
                </div>
              </div>
              <button
                type="button"
                className="mt-4 px-4 py-2 bg-primary text-white rounded-md shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                onClick={() => handleSave("contact", data.contact)} disabled={saving}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
                Simpan Kontak
              </button>
            </form>
          </div>
        </div>

        {/* Layanan */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M19 14c0 1-1 2-2 2H7l-5 5V7a2 2 0 012-2h4c1 0 2 1 2 2z"/></svg>
            <span className="font-semibold">Layanan (Services)</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <form>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul Layanan
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={data.servicesTitle || ""}
                  onChange={(e) => setData((d) => ({ ...d, servicesTitle: e.target.value }))}
                  placeholder="Layanan Kami"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subjudul Layanan
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={data.servicesSubtitle || ""}
                  onChange={(e) => setData((d) => ({ ...d, servicesSubtitle: e.target.value }))}
                  placeholder="Solusi pembiayaan syariah terpercaya"
                />
              </div>
              <button
                type="button"
                className="mt-4 px-3 py-2 border border-primary rounded-md text-primary hover:bg-primary/10 transition-colors flex items-center gap-1"
                onClick={() => setData((d) => ({ ...d, services: [...d.services, { title: "", description: "", icon: "" }] }))}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
                Tambah Layanan
              </button>
            </form>

            <div className="overflow-x-auto mt-4">
              <table className="w-full text-left text-sm caption-bottom">
                <caption className="sr-only text-sm text-gray-500 mb-4">Tabel data layanan landing page — nomor, judul, deskripsi, ikon, dan aksi</caption>
                <thead className="bg-gray-100 uppercase border-b border-gray-200">
                  <tr>
                    <th className="w-10 px-4 py-2 font-medium text-gray-500">#</th>
                    <th className="px-4 py-2 font-medium text-gray-500">Judul</th>
                    <th className="px-4 py-2 font-medium text-gray-500">Deskripsi</th>
                    <th className="px-4 py-2 font-medium text-gray-500">Ikon</th>
                    <th className="px-4 py-2 font-medium text-gray-500 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {data.services.map((svc, i) => (
                    <ServiceRow key={svc.id || i} svc={svc} index={i} onUpdate={handleUpdateService} onDelete={handleDeleteService} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingDataPage;