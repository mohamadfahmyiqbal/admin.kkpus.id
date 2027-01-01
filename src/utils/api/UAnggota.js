import api from "./common";

class UAnggota {
  login(data, password, remember, config) {
    // Endpoint login admin portal
    const payload = { ...data };
    if (password) payload.password = password;
    if (remember !== undefined) payload.remember = remember;
    return api.post("/auth/login", payload, config);
  }

  getProfile() {
    return api.get("/anggota/profil");
  }
}

const uAnggota = new UAnggota();

export default uAnggota;