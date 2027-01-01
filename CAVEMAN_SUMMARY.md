Login 400 fix - caveman style

Problem: POST /api/auth/login → 400 "Email/Nomor Handphone dan Password wajib diisi."

Cause: UAnggota.login(data) only accepted one arg. LoginForm called it with 4 args (data, password, remember, config) but they were ignored. API never got password → validation failed.

Fix: Changed UAnggota.login(data, password, remember, config) to merge password/remember into payload and forward config (abort signal).

File: admin.kkpus.id/src/utils/api/UAnggota.js lines 6-13

Before → after: single param → four params, payload construction with conditional password/remember forwarding.