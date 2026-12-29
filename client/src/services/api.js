import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Auth
export const signup = (data) => api.post("/auth/signup", data);
export const login = (data) => api.post("/auth/login", data);
export const demoLogin = () => api.post("/auth/demo");
export const logout = () => api.post("/auth/logout");

// Profile
export const getProfile = () => api.get("/profile/view");
export const updateProfile = (data) => api.patch("/profile/update", data);
export const uploadPhoto = (formData) =>
  api.patch("/profile/photo", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const changePassword = (data) =>
  api.patch("/profile/changePassword", data);

// Feed
export const getFeed = (page = 1, limit = 10) =>
  api.get(`/feed?page=${page}&limit=${limit}`);

// Connections
export const sendConnection = (status, userId) =>
  api.post(`/connection/send/${status}/${userId}`);
export const respondConnection = (status, requestId) =>
  api.post(`/connection/respond/${status}/${requestId}`);
export const getReceivedRequests = () => api.get("/user/requests/received");
export const getSentRequests = () => api.get("/user/requests/sent");
export const getConnections = () => api.get("/user/connections");

// Chat
export const getConversations = () => api.get("/chat/conversations");
export const getChatHistory = (userId, page = 1) =>
  api.get(`/chat/history/${userId}?page=${page}&limit=50`);
export const markChatRead = (userId) => api.patch(`/chat/read/${userId}`);

// Notifications
export const getNotifications = (page = 1) =>
  api.get(`/notifications?page=${page}`);
export const getUnreadCount = () => api.get("/notifications/unread-count");
export const markAllRead = () => api.patch("/notifications/read-all");
export const markOneRead = (id) => api.patch(`/notifications/${id}/read`);

// AI Features
export const aiMatch = () => api.post("/ai/match");
export const aiBio = (tone) => api.post("/ai/bio", { tone });
export const aiChatAssist = (message, context) =>
  api.post("/ai/chat-assist", { message, context });
export const aiResumeReview = () => api.post("/ai/resume-review");
export const aiProjectIdeas = (focus) =>
  api.post("/ai/project-ideas", { focus });

export default api;
