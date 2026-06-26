export function resolveDepartment(academics, user) {
  const departments = academics?.departments || [];
  if (!departments.length) return null;
  if (!user?.department) return departments[0];

  const needle = user.department.toLowerCase();
  return (
    departments.find(
      (department) =>
        department.id === user.department ||
        department.name === user.department ||
        (department.shortName && needle.includes(department.shortName.toLowerCase())) ||
        needle.includes(department.name.toLowerCase()) ||
        department.name.toLowerCase().includes(needle.split("(")[0].trim())
    ) || departments[0]
  );
}

export function getDepartmentSubjects(department) {
  if (!department?.semesters) return [];
  return Object.entries(department.semesters).flatMap(([semester, subjects]) =>
    subjects.map((name) => ({ name, semester }))
  );
}

export function filterMaterialsByDepartment(materials, department) {
  const subjectNames = new Set(getDepartmentSubjects(department).map((s) => s.name.toLowerCase()));
  if (!subjectNames.size) return materials || [];
  return (materials || []).filter((pack) => subjectNames.has((pack.subject || "").toLowerCase()));
}
