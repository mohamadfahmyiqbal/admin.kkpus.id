import api from "./common";

class LandingService {
  // Services
  getServices() {
    return api.get("/landing/services");
  }

  createService(data) {
    return api.post("/landing/services", data);
  }

  updateService(id, data) {
    return api.put(`/landing/services/${id}`, data);
  }

  deleteService(id) {
    return api.delete(`/landing/services/${id}`);
  }

  // Stats
  getStats() {
    return api.get("/landing/stats");
  }

  updateStats(data) {
    return api.put("/landing/stats", data);
  }

  // About
  getAbout() {
    return api.get("/landing/about");
  }

  updateAbout(data) {
    return api.put("/landing/about", data);
  }

  // Contact
  getContact() {
    return api.get("/landing/contact");
  }

  updateContact(data) {
    return api.put("/landing/contact", data);
  }

  // Articles
  getArticles() {
    return api.get("/content/articles");
  }

  createArticle(data) {
    return api.post("/content/articles", data);
  }

  updateArticle(id, data) {
    return api.put(`/content/articles/${id}`, data);
  }

  deleteArticle(id) {
    return api.delete(`/content/articles/${id}`);
  }

  // Hero, How It Works, CTA, Footer (combined as landing content)
  getLandingContent() {
    return api.get("/landing/content");
  }

  updateLandingContent(data) {
    return api.put("/landing/content", data);
  }
}

const landingService = new LandingService();
export default landingService;
export { landingService as t };