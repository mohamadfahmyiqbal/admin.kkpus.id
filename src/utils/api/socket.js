import io from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.PROD ? "https://api.kkpus.id" : "https://localhost:3445");

let socket = null;

/**
 * Initialize socket connection using HttpOnly cookie only
 * No localStorage fallback to prevent XSS token theft
 */
export const initSocket = () => {
  if (socket && socket.connected) {
    return socket;
  }

  // Token via HttpOnly cookie — browser otomatis kirim via withCredentials
  // Tidak ada fallback localStorage (XSS risk)
  socket = io(SOCKET_URL, {
    transports: ["websocket", "polling"],
    timeout: 20000,
    withCredentials: true,
  });

  socket.on("connect", () => {
    /* console.log: "🔌 [Socket Admin] Terhubung ke server socket:", socket.id */
    try {
      const stored = localStorage.getItem("userData");
      if (stored) {
        const user = JSON.parse(stored);
        const memberId = user?.member_id || user?.id || user?.userId;
        if (memberId) {
          socket.emit("register", memberId);
          /* console.log: "👤 [Socket Admin] Register user ke socket:", memberId */
        }
      }
    } catch (e) {
      // Ignore JSON parse errors for invalid stored data
    }
  });

  socket.on("disconnect", (_reason) => {
    /* console.log: "🔌 [Socket Admin] Terputus:", reason */
  });

  socket.on("connect_error", (_err) => {
    /* console.error: "❌ Error koneksi socket:", err.message */
  });

  return socket;
};

export const getSocket = () => {
  if (!socket || !socket.connected) {
    // Token di HttpOnly cookie (browser otomatis kirim)
    // Tidak ada fallback localStorage
    return initSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default {
  initSocket,
  getSocket,
  disconnectSocket,
};