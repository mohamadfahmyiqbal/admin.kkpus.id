import { useState, useEffect } from "react";
import { FaSave, FaEdit } from "react-icons/fa";
import Swal from "sweetalert2";
import landingService from "../../utils/api/ULanding";

const LandingContentPage = () => {
  const [content, setContent] = useState({
    hero: { badge: "", title: "", subtitle: "", features: [], buttons: [] },
    howItWorks: { badge: "", title: "", subtitle: "", steps: [] },
    cta: { heading: "", subheading: "", buttons: [] },
    footer: { description: "", links: [], contact: {}, copyright: "" },
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await landingService.getContent();
        setContent(c => res.data || c);
      } catch (err) {
        setError("Gagal mengambil data. Pastikan server berjalan.");
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  const handleChange = (section, field, value) => {
    setContent((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  const handleArrayChange = (section, arrayField, index, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [arrayField]: prev[section][arrayField].map((item, i) => (i === index ? { ...item, [field]: value } : item)) },
    }));
  };

  const addArrayItem = (section, arrayField, newItem) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [arrayField]: [...prev[section][arrayField], newItem] },
    }));
  };

  const removeArrayItem = (section, arrayField, index) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...prev[section], [arrayField]: prev[section][arrayField].filter((_, i) => i !== index) },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await landingService.saveContent(content);
      Swal.fire("Berhasil", "Konten landing page tersimpan", "success");
    } catch (err) {
      Swal.fire("Gagal", err?.response?.data?.message || "Terjadi kesalahan", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-10"><svg className="animate-spin h-8 w-8 text-primary mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg></div>;
  }

  return (
    <div className="container max-w-full py-8">
      <h2 className="mb-6 font-bold text-gray-800">Konten Landing Page</h2>
      {error && <div className="rounded-md bg-red-100 p-3 mb-6 flex items-start gap-2"><svg className="flex-shrink-0 w-5 h-5 text-red-800" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 6l1.07-1.07a1.998 1.998 0 012.83 0L8.9 4.1a1.998 1.998 0 012.83 0l1.07 1.07L10 8.4l-2.83 2.83a1.998 1.998 0 010 2.83l-1.07.93a1.998 1.998 0 01-2.83 0l-1.07-1.07a1.998 1.998 0 010-2.83l2.16-2.16L2.93 6zM8 10a2 2 0 11-4 0 2 2 0 014 0zm7.06-4.94a1.996 1.996 0 012.83 0l1.07 1.07a2 2 0 11-2.83 2.83l-1.07-1.07a1.996 1.996 0 010-2.83l1.07-1.07zM2 4.99a2 2 0 012.02 0L10 15.01l6.98-7.02a2 2 0 010 2.83L14.02 22 2 4.99z"/></svg><span className="text-sm text-red-700">{error}</span></div>}
      <button
        type="button"
        className="px-4 py-2 bg-primary text-white rounded-md shadow-sm hover:bg-primary/90 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={handleSave} disabled={saving}
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
        {saving ? "Menyimpan..." : "Simpan Perubahan"}
      </button>

      <div className="mt-6 space-y-4">
        {/* Hero */}
        <div>
          <div className="flex items-center gap-2 mb-3 cursor-pointer select-none">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M15 18H9l-1.5-1.5L10 11l-2.29-2.29 1.06-1.06L10 9.88l4.29-4.29 1.06 1.06L10 11.94l1.5 1.5L15 18z"/></svg>
            <span className="font-semibold">Hero Section</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Badge
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={content.hero.badge}
                  onChange={(e) => handleChange("hero", "badge", e.target.value)}
                  placeholder="Koperasi & Layanan Pembiayaan Usaha Syariah"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={2}
                  value={content.hero.title}
                  onChange={(e) => handleChange("hero", "title", e.target.value)}
                  placeholder="Paguyuban Usaha Sukses<br />Kekal & Berkah"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subtitle
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={2}
                  value={content.hero.subtitle}
                  onChange={(e) => handleChange("hero", "subtitle", e.target.value)}
                  placeholder="Jadikan transaksi usaha Anda sesuai syariat Islam..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fitur (3 item)</label>
                {content.hero.features.map((feat, i) => (
                  <div key={i} className="flex gap-2 mb-2 items-end">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                      value={feat.label || ""}
                      onChange={(e) => handleArrayChange("hero", "features", i, "label", e.target.value)}
                      placeholder={`Label fitur ${i + 1}`}
                    />
                    <button
                      type="button"
                      className="px-3 py-2 border border-red-500 rounded-md text-red-500 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      onClick={() => removeArrayItem("hero", "features", i)}
                      disabled={content.hero.features.length <= 1}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="px-3 py-2 border border-primary rounded-md text-primary hover:bg-primary/10 transition-colors"
                  onClick={() => addArrayItem("hero", "features", { label: "" })}
                >
                  Tambah Fitur
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div>
          <div className="flex items-center gap-2 mb-3 cursor-pointer select-none">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M15 18H9l-1.5-1.5L10 11l-2.29-2.29 1.06-1.06L10 9.88l4.29-4.29 1.06 1.06L10 11.94l1.5 1.5L15 18z"/></svg>
            <span className="font-semibold">How It Works</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Badge
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={content.howItWorks.badge}
                  onChange={(e) => handleChange("howItWorks", "badge", e.target.value)}
                  placeholder="Langkah Mudah"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={content.howItWorks.title}
                  onChange={(e) => handleChange("howItWorks", "title", e.target.value)}
                  placeholder="Cara Kerja Kami"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subtitle
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={2}
                  value={content.howItWorks.subtitle}
                  onChange={(e) => handleChange("howItWorks", "subtitle", e.target.value)}
                  placeholder="Proses yang transparan dan cepat..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Langkah (4 item)</label>
                {content.howItWorks.steps.map((step, i) => (
                  <div key={i} className="p-3 border border-gray-200 rounded-lg mb-2">
                    <div className="flex gap-2 mb-2 items-end">
                      <input
                        type="text"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                        value={step.label || ""}
                        onChange={(e) => handleArrayChange("howItWorks", "steps", i, "label", e.target.value)}
                        placeholder={`Label langkah ${i + 1}`}
                      />
                      <button
                        type="button"
                        className="px-3 py-2 border border-red-500 rounded-md text-red-500 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        onClick={() => removeArrayItem("howItWorks", "steps", i)}
                        disabled={content.howItWorks.steps.length <= 1}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="px-3 py-2 border border-primary rounded-md text-primary hover:bg-primary/10 transition-colors"
                  onClick={() => addArrayItem("howItWorks", "steps", { label: "" })}
                >
                  Tambah Langkah
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div>
          <div className="flex items-center gap-2 mb-3 cursor-pointer select-none">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M15 18H9l-1.5-1.5L10 11l-2.29-2.29 1.06-1.06L10 9.88l4.29-4.29 1.06 1.06L10 11.94l1.5 1.5L15 18z"/></svg>
            <span className="font-semibold">Call to Action</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Heading
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={content.cta.heading}
                  onChange={(e) => handleChange("cta", "heading", e.target.value)}
                  placeholder="Mulai Usaha Anda Sekarang"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subheading
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={2}
                  value={content.cta.subheading}
                  onChange={(e) => handleChange("cta", "subheading", e.target.value)}
                  placeholder="Dapatkan solusi pembiayaan syariah terpercaya"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tombol CTA</label>
                {content.cta.buttons.map((btn, i) => (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2 items-end">
                    <div className="col-span-2 md:col-span-2">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                        value={btn.label || ""}
                        onChange={(e) => handleArrayChange("cta", "buttons", i, "label", e.target.value)}
                        placeholder={`Label tombol ${i + 1}`}
                      />
                    </div>
                    <div className="col-span-2 md:col-span-2">
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                        value={btn.url || ""}
                        onChange={(e) => handleArrayChange("cta", "buttons", i, "url", e.target.value)}
                        placeholder="https://..."
                      />
                    </div>
                    <div className="col-span-2 md:col-span-2">
                      <button
                        type="button"
                        className="w-full px-3 py-2 border border-red-500 rounded-md text-red-500 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        onClick={() => removeArrayItem("cta", "buttons", i)}
                        disabled={content.cta.buttons.length <= 1}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  className="px-3 py-2 border border-primary rounded-md text-primary hover:bg-primary/10 transition-colors"
                  onClick={() => addArrayItem("cta", "buttons", { label: "", url: "" })}
                >
                  Tambah Tombol
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div>
          <div className="flex items-center gap-2 mb-3 cursor-pointer select-none">
            <svg className="h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 24 24"><path d="M15 18H9l-1.5-1.5L10 11l-2.29-2.29 1.06-1.06L10 9.88l4.29-4.29 1.06 1.06L10 11.94l1.5 1.5L15 18z"/></svg>
            <span className="font-semibold">Footer</span>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-none"
                  rows={3}
                  value={content.footer.description}
                  onChange={(e) => handleChange("footer", "description", e.target.value)}
                  placeholder="Tentang koperasi Anda..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Copyright
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                  value={content.footer.copyright}
                  onChange={(e) => handleChange("footer", "copyright", e.target.value)}
                  placeholder="© 2026 Koperasi Syariah"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingContentPage;