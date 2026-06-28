export const ADMIN_DEPARTMENTS = [
  { id: "cse", shortName: "CSE", name: "Computer Science Engineering (CSE)" },
  { id: "aiml", shortName: "AI & ML", name: "Artificial Intelligence & Machine Learning (AI & ML)" },
  { id: "aids", shortName: "AIDS", name: "Artificial Intelligence & Data Science (AIDS)" },
  { id: "it", shortName: "IT", name: "Information Technology (IT)" },
  { id: "cyber", shortName: "Cyber Security", name: "Cyber Security" },
  { id: "ce", shortName: "Computer Engineering", name: "Computer Engineering" },
  { id: "mech", shortName: "Mechanical", name: "Mechanical Engineering" },
  { id: "civil", shortName: "Civil", name: "Civil Engineering" },
  { id: "ee", shortName: "Electrical", name: "Electrical Engineering" },
  { id: "entc", shortName: "ETC", name: "Electronics & Telecommunication" },
];

export const ADMIN_NAV = [
  { id: "admin-dashboard", label: "Dashboard", group: "Overview" },
  { id: "admin-people", label: "People & Roles", group: "Directory" },
  { id: "admin-academics", label: "Academics", group: "Directory" },
  { id: "admin-departments", label: "Department Management", group: "Directory" },
  { id: "admin-analytics", label: "Analytics Suite", group: "Intelligence" },
  { id: "admin-operations", label: "Operations", group: "Intelligence" },
  { id: "admin-system", label: "System Control", group: "Platform" },
  { id: "admin-support", label: "Support Desk", group: "Platform" },
  { id: "admin-market-validation", label: "Market Validation", group: "Intelligence" },
  { id: "admin-revenue", label: "Revenue Dashboard", group: "Intelligence" },
  { id: "admin-architecture", label: "System Architecture", group: "Platform" },
];

export const ADMIN_ROLES = [
  { role: "student", permissions: ["learn", "quiz", "submit"] },
  { role: "faculty", permissions: ["manage-dept", "grade", "upload"] },
  { role: "admin", permissions: ["full-access", "audit", "backup"] },
];

export function adminDefaultSection() {
  return "admin-dashboard";
}
