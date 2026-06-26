export const DEPARTMENTS = [
  { id: "cse", name: "Computer Science Engineering (CSE)" },
  { id: "aiml", name: "Artificial Intelligence & Machine Learning (AI & ML)" },
  { id: "aids", name: "Artificial Intelligence & Data Science (AIDS)" },
  { id: "it", name: "Information Technology (IT)" },
  { id: "cyber", name: "Cyber Security" },
  { id: "ds", name: "Data Science" },
  { id: "ce", name: "Computer Engineering" },
  { id: "entc", name: "Electronics & Telecommunication" },
  { id: "mech", name: "Mechanical Engineering" },
  { id: "civil", name: "Civil Engineering" },
  { id: "ee", name: "Electrical Engineering" },
];

export const DEFAULT_USERS = {
  student: [
    { name: "Yuvraj Patekar", email: "yuvraj@learnova.ai", password: "student123" },
  ],
  faculty: [
    { name: "Nikita Mam", email: "nikita@learnova.ai", password: "faculty123", department: "Computer Science Engineering (CSE)" },
    { name: "Karan Sir", email: "karan@learnova.ai", password: "faculty123", department: "Artificial Intelligence & Machine Learning (AI & ML)" },
    { name: "Gayan Sir", email: "gayan@learnova.ai", password: "faculty123", department: "Information Technology (IT)" },
  ],
  admin: [
    { name: "Administrator", email: "admin@learnova.ai", password: "admin123" },
  ],
};

export const ROLE_LABELS = {
  student: "Student",
  faculty: "Faculty",
  admin: "Admin",
};

export function defaultDashboardSection(role) {
  if (role === "faculty") return "fac-dashboard";
  if (role === "admin") return "admin-dashboard";
  return "dashboard";
}
