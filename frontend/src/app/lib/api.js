import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Auth
export const login = (email, password) =>
  api.post("/auth/login", { email, password }).then((r) => r.data);

export const register = (email, password, role = "NORMAL_USER") =>
  api.post("/auth/register", { email, password, role }).then((r) => r.data);

export const logout = () => api.post("/auth/logout").then((r) => r.data);

export const getMe = () => api.get("/auth/me").then((r) => r.data);

// Dashboard
export const getDashboardSummary = (projectName) =>
  api
    .get("/dashboard/summary", { params: projectName ? { project_name: projectName } : {} })
    .then((r) => r.data);

// Poles
export const getPoles = () => api.get("/poles").then((r) => r.data);

export const createPole = (data) => api.post("/poles", data).then((r) => r.data);

// Materials
export const getMaterials = () => api.get("/materials").then((r) => r.data);

export const createMaterial = (data) => api.post("/materials", data).then((r) => r.data);

// Inventory
export const getInventory = (projectName) =>
  api
    .get("/inventory", { params: projectName ? { project_name: projectName } : {} })
    .then((r) => r.data);

export const getInventoryById = (id) => api.get(`/inventory/${id}`).then((r) => r.data);

export const createInventory = (data) => api.post("/inventory", data).then((r) => r.data);

export const updateInventory = (id, data) => api.put(`/inventory/${id}`, data).then((r) => r.data);

export const deleteInventory = (id) => api.delete(`/inventory/${id}`);

// Movement (GPS)
export const getMovementHistory = (inventoryId) =>
  api.get(`/inventory/${inventoryId}/movement`).then((r) => r.data);

export const addMovement = (inventoryId, data) =>
  api.post(`/inventory/${inventoryId}/movement`, data).then((r) => r.data);

// Verification
export const verifyInventory = (inventoryId, data = {}) =>
  api.post(`/inventory/${inventoryId}/verify`, data).then((r) => r.data);
