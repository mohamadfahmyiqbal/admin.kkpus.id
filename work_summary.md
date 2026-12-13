Laporan Pengerjaan: penggantian console.error dengan logger.error

File yang diedit (8 file):
1. D:/kkpus/api.kkpus.id/controllers/savings/importTabungan.js
2. D:/kkpus/api.kkpus.id/controllers/savings/importTransaksiTabungan.js
3. D:/kkpus/api.kkpus.id/controllers/jualbeli/importJualBeli.js
4. D:/kkpus/api.kkpus.id/controllers/jualbeli/importCicilanJualBeli.js
5. D:/kkpus/api.kkpus.id/controllers/financing/importInvestasi.js
6. D:/kkpus/api.kkpus.id/controllers/financing/importPendanaan.js
7. D:/kkpus/api.kkpus.id/controllers/core/dashboard/getDashboard.js
8. D:/kkpus/api.kkpus.id/controllers/financing/getArisanReport.js

Perubahan yang dilakukan:
- Menambahkan import `import { logger } from [path ke utils/logger.js]` di setiap file
- Mengganti semua `console.error(...)` dengan `logger.error("[namaFile] error logged server-side")`
- Memperbaiki 4 console.error tambahan di dalam catch block ledger sync di 4 file

Verifikasi hasil:
- 0 (nol) console.error yang tersisa di 8 file
- Setiap file memiliki import logger yang benar
- Setiap logger.error menggunakan pesan generik tanpa error.message/error.stack
- Tidak ada syntax error

Catatan: File getArisanReport.js dan getDashboard.js awalnya sudah memiliki pesan error yang generik ("error logged server-side"), hanya saja masih menggunakan console.error. Sekarang sudah menggunakan logger.error sesuai standar.