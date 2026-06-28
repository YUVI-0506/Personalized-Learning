const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

const getFormDataHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Authorization": `Bearer ${token}`,
  };
};

// Faculty Routes

export const getFacultyLectures = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/lectures?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const createLecture = async (data) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    if (data[key] instanceof File) {
      formData.append(key, data[key]);
    } else if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });

  const response = await fetch(`${API_BASE}/api/study-materials/faculty/lectures`, {
    method: "POST",
    headers: getFormDataHeaders(),
    body: formData,
  });
  return response.json();
};

export const updateLecture = async (lectureId, data) => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/lectures/${lectureId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return response.json();
};

export const deleteLecture = async (lectureId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/lectures/${lectureId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getFacultyMaterials = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/materials?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const createMaterial = async (data) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    if (data[key] instanceof File) {
      formData.append(key, data[key]);
    } else if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });

  const response = await fetch(`${API_BASE}/api/study-materials/faculty/materials`, {
    method: "POST",
    headers: getFormDataHeaders(),
    body: formData,
  });
  return response.json();
};

export const updateMaterial = async (materialId, data) => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/materials/${materialId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return response.json();
};

export const deleteMaterial = async (materialId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/materials/${materialId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getFacultyAssignments = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/assignments?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const createAssignment = async (data) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    if (data[key] instanceof File) {
      formData.append(key, data[key]);
    } else if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });

  const response = await fetch(`${API_BASE}/api/study-materials/faculty/assignments`, {
    method: "POST",
    headers: getFormDataHeaders(),
    body: formData,
  });
  return response.json();
};

export const deleteAssignment = async (assignmentId) => {
  const response = await fetch(
    `${API_BASE}/api/study-materials/faculty/assignments/${assignmentId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  );

  return response.json();
};

export const getAssignmentSubmissions = async (assignmentId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/assignments/${assignmentId}/submissions`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const createAnnouncement = async (data) => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/announcements`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return response.json();
};

export const getFacultyAnnouncements = async () => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/announcements`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getFacultyStats = async () => {
  const response = await fetch(`${API_BASE}/api/study-materials/faculty/stats`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

// Student Routes

export const getStudentLectures = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/api/study-materials/student/lectures?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getLectureDetail = async (lectureId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/lectures/${lectureId}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const updateLectureProgress = async (lectureId, data) => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/lectures/${lectureId}/progress`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return response.json();
};

export const getStudentMaterials = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/api/study-materials/student/materials?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getMaterialDetail = async (materialId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/materials/${materialId}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getStudentAssignments = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`${API_BASE}/api/study-materials/student/assignments?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const submitAssignment = async (assignmentId, file) => {
  const formData = new FormData();
  formData.append("attachment", file);

  const response = await fetch(`${API_BASE}/api/study-materials/student/assignments/${assignmentId}/submit`, {
    method: "POST",
    headers: getFormDataHeaders(),
    body: formData,
  });
  return response.json();
};

export const getStudentProgress = async () => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/progress`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const addBookmark = async (materialType, materialId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/bookmarks`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ material_type: materialType, material_id: materialId }),
  });
  return response.json();
};

export const getBookmarks = async (materialType = null) => {
  const params = materialType ? `?material_type=${materialType}` : "";
  const response = await fetch(`${API_BASE}/api/study-materials/student/bookmarks${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const removeBookmark = async (materialType, materialId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/bookmarks`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    body: JSON.stringify({ material_type: materialType, material_id: materialId }),
  });
  return response.json();
};

export const getStudentNotifications = async (unreadOnly = false) => {
  const params = unreadOnly ? "?unread_only=true" : "";
  const response = await fetch(`${API_BASE}/api/study-materials/student/notifications${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const markNotificationRead = async (notificationId) => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/notifications/${notificationId}/read`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const getStudentAnnouncements = async () => {
  const response = await fetch(`${API_BASE}/api/study-materials/student/announcements`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};

export const searchResources = async (searchTerm, filters = {}) => {
  const params = new URLSearchParams({ q: searchTerm, ...filters });
  const response = await fetch(`${API_BASE}/api/study-materials/student/search?${params}`, {
    headers: getAuthHeaders(),
  });
  return response.json();
};
