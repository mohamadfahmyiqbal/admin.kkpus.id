# QA_Report_jualbelpinjamanarisan.md

## QA Review — Jual Beli, Pinjaman Lunak, Arisan

**Repo:** `admin.kkpus.id` (@admin)  
**Branch:** `rollback/2026-11-02`  
**Tanggal:** 2026-12-02  
**Scope:** `src/pages/jualBeli/`, `src/pages/program/pinjaman/`, `src/pages/program/arisan/`

---

## Metode

Audit manual terhadap semua file dalam scope:
- `src/pages/jualBeli/JualBeliDashboard.jsx` (377 lines)
- `src/pages/jualBeli/JualBeliReport.jsx` (213 lines)
- `src/pages/program/pinjaman/PinjamanList.jsx` (450 lines)
- `src/pages/program/pinjaman/PinjamanReport.jsx` (265 lines)
- `src/pages/program/arisan/ArisanBatchPage.jsx` (296 lines)
- `src/pages/program/arisan/ArisanReport.jsx` (244 lines)

Plus komponen terkait di folder `components/` dan `report/` tiap halaman.

---

## Temuan

### High

#### #1 — Silent catch pada `fetchTransactions` (JualBeliDashboard)

**Lokasi:** `src/pages/jualBeli/JualBeliDashboard.jsx:39-43`  
**Evidensi:**
```js
} catch (err) {
  /* console.error: "Failed to fetch transactions", err */
}
```
**Dampan:** Saat API gagal, data transaksi jual beli tidak ditampilkan dan pengguna tidak mendapatkan notifikasi apa pun. Error hilang tanpa jejak.  
**Perbaikan:** Tambah `Swal.error("Gagal memuat data transaksi", err.message)`.

#### #2 — Silent catch pada `handleExport` (JualBeliDashboard)

**Lokasi:** `src/pages/jualBeli/JualBeliDashboard.jsx:81-83`  
**Evidensi:**
```js
} catch (err) {
  /* console.error: "Failed to export data", err */
}
```
**Dampan:** Export Excel gagal diam-diam, pengguna klik tombol tanpa respons.  
**Perbaikan:** Tambah `Swal.error("Gagal export data", err.message)`.

#### #3 — Silent catch pada `fetchReport` (JualBeliReport)

**Lokasi:** `src/pages/jualBeli/JualBeliReport.jsx:25-26`  
**Evidensi:**
```js
} catch (err) {
  /* console.error: "Failed to fetch data", err */
}
```
**Dampan:** Laporan jual beli kosong tanpa pemberitahuan.  
**Perbaikan:** Tambah `Swal.error("Gagal memuat laporan", err.message)`.

#### #4 — Silent catch pada `fetchData` (PinjamanList)

**Lokasi:** `src/pages/program/pinjaman/PinjamanList.jsx:72-73`  
**Evidensi:**
```js
} catch (err) {
  /* console.error: "Gagal mengambil data pinjaman:", err */
}
```
**Dampan:** Data pinjaman dan pending approval gagal dimuat tanpa notifikasi.  
**Perbaikan:** Tambah `Swal.error("Gagal memuat data pinjaman", err.message)`.

#### #5 — Silent catch pada `fetchData` (PinjamanReport)

**Lokasi:** `src/pages/program/pinjaman/PinjamanReport.jsx:51-52`  
**Evidensi:**
```js
} catch (err) {
  /* console.error: "Failed to fetch report data", err */
}
```
**Dampan:** Laporan pinjaman (modal, hutang, jurnal, neraca) kosong tanpa notifikasi.  
**Perbaikan:** Tambah `Swal.error("Gagal memuat laporan pinjaman", err.message)`.

---

### Medium

#### #6 — Breadcrumb font 12px (JualBeliDashboard)

**Lokasi:** `src/pages/jualBeli/JualBeliDashboard.jsx:218`  
**Evidensi:** `<Breadcrumb className="mb-0" style={{ fontSize: "12px" }}>`  
**Dampan:** WCAG 1.4.4 (Resize text) — teks terlalu kecil, sulit dibaca pengguna gangguan penglihatan.  
**Perbaikan:** Hapus inline `style={{ fontSize: "12px" }}`.

#### #7 — Dua `Breadcrumb.Item active` berturut-turut (PinjamanList)

**Lokasi:** `src/pages/program/pinjaman/PinjamanList.jsx:273-278`  
**Evidensi:**
```jsx
<Breadcrumb.Item active>Pinjaman Lunak</Breadcrumb.Item>
<Breadcrumb.Item active>List</Breadcrumb.Item>
```
**Dampan:** Breadcrumb tidak hierarkis; dua item aktif sekaligus menyesuskan pembaca layar.  
**Perbaikan:** Item pertama ("Pinjaman Lunak") bukan `active`, hanya yang terakhir (`List`) yang `active` + `aria-current="page"`.

#### #8 — Tab pills tanpa ARIA role (PinjamanList)

**Lokasi:** `src/pages/program/pinjaman/PinjamanList.jsx:295-317`  
**Evidensi:** `<Nav variant="pills">` tanpa `role="tablist"`; `Nav.Link` tanpa `role="tab"` / `aria-selected` / `aria-controls`.  
**Dampan:** Screen reader tidak mengenal navigasi sebagai tab; status tab aktif tidak diumumkan.  
**Perbaikan:** Tambah `role="tablist"` pada `Nav`, `role="tab"` + `aria-selected` pada `Nav.Link`.

---

### Low

#### #9 — Breadcrumb standar tidak konsisten (ArisanBatchPage)

**Lokasi:** `src/pages/program/arisan/ArisanBatchPage.jsx:215-222`  
**Evidensi:** `<Breadcrumb className="small mb-1>` tanpa `aria-label`, dua item `active`, `onClick` pada item non-aktif tanpa `style={{ cursor: "pointer" }}`.  
**Dampan:** Konsistensi navigasi rendah; keyboard accessibility kurang optimal.  
**Perbaikan:** Standarkan seperti halaman lain (`aria-label`, satu `active`, `cursor: pointer` pada item navigasi).

#### #10 — Export button native tanpa `aria-label` (PinjamanReport)

**Lokasi:** `src/pages/program/pinjaman/PinjamanReport.jsx:145-151`  
**Evidensi:** `<button className="btn btn-success ...>` tanpa `aria-label`.  
**Dampan:** Screen reader tidak tahu tombol itu untuk export.  
**Perbaikan:** Ganti ke `<Button variant="success">` dengan `aria-label="Export laporan pinjaman ke Excel"`.

#### #11 — Tab pills tanpa `aria-current` (PinjamanReport & ArisanReport)

**Lokasi:** `src/pages/program/pinjaman/PinjamanReport.jsx:163-207`, `src/pages/program/arisan/ArisanReport.jsx:105-112`  
**Evidensi:** Tab pills menggunakan `effectiveActiveTab` tapi `Nav.Link` tidak ada `aria-selected` / `aria-current`.  
**Dampan:** Tab aktif tidak diumumkan ke screen reader.  
**Perbaikan:** Tambah `aria-selected={activeTab === eventKey}` pada setiap `Nav.Link`.

---

## Ringkasan per Severity

| Severity | Jumlah | File terlibat |
|---|---|---|
| Critical | 0 | — |
| High | 5 | JualBeliDashboard (2), JualBeliReport (1), PinjamanList (1), PinjamanReport (1) |
| Medium | 3 | JualBeliDashboard (1), PinjamanList (2) |
| Low | 3 | ArisanBatchPage (1), PinjamanReport (1), ArisanReport (1) |
| **Total** | **11** | **6 file** |

---

## Status setelah perbaikan

Semua temuan di atas akan diperbaiki dalam satu commit. Verifikasi:
- `npx eslint` pada file yang diubah: 0 error
- `npm run build`: success
- CI: akan dijalankan setelah push
