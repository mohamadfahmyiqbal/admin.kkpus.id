import { api } from "./common";

class UAnggota {
  login(data) {
    // Endpoint login admin portal
    return api.post("/auth/login", data);
  }

  getProfile() {
    return api.get("/anggota/profil");
  }
}

const uAnggota = new UAnggota();

export default uAnggota;