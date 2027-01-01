Login 400 Error Fix
===================

Problem: POST /api/auth/login returned 400 "Email/Nomor Handphone dan Password wajib diisi."

Root Cause: UAnggota.login() in admin.kkpus.id/src/utils/api/UAnggota.js only accepted a single `data` parameter. LoginForm.jsx called it with additional arguments (password, remember, config) but they were silently ignored. The API never received the password, triggering the validation check `if (!emailHp || password.length === 0)` and returning the 400 error.

Fix: Updated UAnggota.login(data, password, remember, config) to:
1. Spread data into payload: { emailHp: "pengawas@kkpus.id" }
2. Conditionally add password if provided: payload.password = password
3. Conditionally add remember if defined: payload.remember = remember  
4. Forward config (abort signal) to api.post()

Changed file: admin.kkpus.id/src/utils/api/UAnggota.js

Before:
  login(data) {
    return api.post("/auth/login", data);
  }

After:
  login(data, password, remember, config) {
    const payload = { ...data };
    if (password) payload.password = password;
    if (remember !== undefined) payload.remember = remember;
    return api.post("/auth/login", payload, config);
  }