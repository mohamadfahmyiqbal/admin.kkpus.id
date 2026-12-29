import api from "./common";

class RegionService {
  getProvinces() {
    return api.get("/region/provinces");
  }
  getRegencies(provinceId) {
    return api.get(`/region/regencies/${provinceId}`);
  }
}

const regionService = new RegionService();
export default regionService;