export const FACULTY_DEPARTMENTS = [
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

export const FACULTY_NAV = [
  { id: "fac-dashboard", label: "Dashboard", group: "Overview" },
  { id: "fac-students", label: "Student Management", group: "Overview" },
  { id: "fac-attendance", label: "Attendance", group: "Academics" },
  { id: "fac-courses", label: "Course Management", group: "Academics" },
  { id: "fac-content", label: "Content Studio", group: "Academics" },
  { id: "fac-study-materials", label: "Study Materials", group: "Academics" },
  { id: "fac-assignments", label: "Assignments", group: "Assessment" },
  { id: "fac-quizzes", label: "Quizzes & Q-Bank", group: "Assessment" },
  { id: "fac-analytics", label: "Analytics & Reports", group: "Insights" },
  { id: "fac-calendar", label: "Calendar", group: "Tools" },
  { id: "fac-profile", label: "Profile & Settings", group: "Tools" },
  { id: "fac-feedback", label: "Feedback", group: "Tools" },
  { id: "fac-pricing", label: "Pricing", group: "Tools" },
];

export function facultyDefaultSection() {
  return "fac-dashboard";
}

export function matchFacultyDepartment(userDepartment) {
  if (!userDepartment) return FACULTY_DEPARTMENTS[0];
  const needle = userDepartment.toLowerCase();
  return (
    FACULTY_DEPARTMENTS.find(
      (dept) =>
        needle.includes(dept.id) ||
        needle.includes(dept.shortName.toLowerCase()) ||
        needle.includes(dept.name.toLowerCase()) ||
        dept.name.toLowerCase().includes(needle.split("(")[0].trim())
    ) || FACULTY_DEPARTMENTS[0]
  );
}
