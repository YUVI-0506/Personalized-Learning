const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export function saveAuthSession(response) {
  localStorage.setItem("learnova_token", response.token);
  if (response.refreshToken) localStorage.setItem("learnova_refresh", response.refreshToken);
  if (response.csrfToken) localStorage.setItem("learnova_csrf", response.csrfToken);
  localStorage.setItem("learnova_user", JSON.stringify(response.user));
}

export function clearAuthSession() {
  localStorage.removeItem("learnova_token");
  localStorage.removeItem("learnova_refresh");
  localStorage.removeItem("learnova_csrf");
  localStorage.removeItem("learnova_user");
}

async function request(path, options = {}) {
  const token = localStorage.getItem("learnova_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const csrf = localStorage.getItem("learnova_csrf");
  const method = (options.method || "GET").toUpperCase();
  if (csrf && method !== "GET" && method !== "HEAD") {
    headers["X-CSRF-Token"] = csrf;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    clearAuthSession();
    throw new Error(data.message || "Session expired. Please sign in again.");
  }
  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export async function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function register(payload) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMe() {
  return request("/auth/me");
}

export async function logout() {
  const refreshToken = localStorage.getItem("learnova_refresh");
  try {
    await request("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    // Clear local session even if server logout fails
  }
  clearAuthSession();
}

export function getDashboard() {
  return request("/students/me/dashboard");
}

export function getTwin() {
  return request("/students/me/twin");
}

export function getRecommendations() {
  return request("/students/me/recommendations");
}

export function getLearningPath() {
  return request("/students/me/learning-path");
}

export function getLearningAnalytics() {
  return request("/analytics/learning");
}

export function getFacultyDashboard() {
  return request("/faculty/dashboard");
}

export function getAdminDashboard() {
  return request("/admin/dashboard");
}

export function submitFeedback(payload) {
  return request("/feedback", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMarketFeedbackDashboard() {
  return request("/feedback/dashboard");
}

export function getBillingPlans() {
  return request("/billing/plans");
}

export function getSubscription() {
  return request("/billing/subscription");
}

export function subscribeToPlan(plan) {
  return request("/billing/subscribe", {
    method: "POST",
    body: JSON.stringify({ plan }),
  });
}

export function getRevenueDashboard() {
  return request("/billing/revenue");
}

export function runAiTool(tool, payload) {
  return request(`/ai/${tool}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getAcademics(departmentId) {
  const query = departmentId ? `?department_id=${encodeURIComponent(departmentId)}` : "";
  return request(`/academics/overview${query}`);
}

export function getCodingHub() {
  return request("/coding/hub");
}

export function getPlacementPrep() {
  return request("/placement/prep");
}

export function getGamification() {
  return request("/gamification/profile");
}

export async function uploadFacultyNote(formData) {
  const token = localStorage.getItem("learnova_token");
  const csrf = localStorage.getItem("learnova_csrf");
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (csrf) headers["X-CSRF-Token"] = csrf;

  const response = await fetch(`${API_BASE}/faculty/notes`, {
    method: "POST",
    headers,
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    clearAuthSession();
    throw new Error(data.message || "Session expired. Please sign in again.");
  }
  if (!response.ok) {
    throw new Error(data.message || "Upload failed");
  }
  return data;
}

export function getFacultyNotes() {
  return request("/faculty/notes");
}

export function getStudentNotes(params = {}) {
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ""))
  ).toString();
  return request(`/students/me/notes${query ? `?${query}` : ""}`);
}

export function buildNoteFileUrl(filePath, { download = false } = {}) {
  const suffix = download ? "?download=1" : "";
  return `${API_BASE}${filePath}${suffix}`;
}

export async function fetchAuthenticatedFile(filePath, { download = false } = {}) {
  const token = localStorage.getItem("learnova_token");
  const response = await fetch(buildNoteFileUrl(filePath, { download }), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (response.status === 401) {
    clearAuthSession();
    throw new Error("Session expired. Please sign in again.");
  }
  if (!response.ok) {
    throw new Error("Unable to open file");
  }
  return response.blob();
}
