import { useMemo, useState } from "react";

import { ADMIN_DEPARTMENTS } from "../../config/admin.js";
import { APanel, AStat, ATable } from "./shared.jsx";

const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"];
const ACADEMIC_YEARS = ["2024-25", "2025-26", "2026-27"];

export default function AdminDepartments({ admin }) {
  const [selectedDept, setSelectedDept] = useState("cse");
  const [assignment, setAssignment] = useState({
    faculty: "",
    subject: "",
    course: "",
    student: "",
    semester: "5",
    academicYear: "2025-26",
  });
  const [saved, setSaved] = useState(null);

  const departments = admin.departments?.length ? admin.departments : ADMIN_DEPARTMENTS;
  const dept = useMemo(
    () => departments.find((item) => item.id === selectedDept) || departments[0],
    [departments, selectedDept]
  );

  const facultyOptions = admin.faculty || [];
  const subjectOptions = admin.subjects || [];
  const studentOptions = admin.students || [];
  const courseOptions = admin.courses?.filter((c) => !dept?.shortName || c.department === dept.shortName) || [];

  function handleAssign(event) {
    event.preventDefault();
    setSaved({
      department: dept?.name || selectedDept,
      ...assignment,
      savedAt: new Date().toLocaleString(),
    });
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AStat label="Departments" value={departments.length} delta="Engineering branches" tone="indigo" />
        <AStat label="Faculty Assigned" value={dept?.facultyCount ?? dept?.faculty?.length ?? 0} delta={dept?.shortName} tone="cyan" />
        <AStat label="Subjects" value={dept?.subjectCount ?? 0} delta="In catalog" tone="violet" />
        <AStat label="Students" value={dept?.studentCount ?? 0} delta="Enrolled" tone="emerald" />
      </div>

      <APanel title="Department Selector" subtitle="Manage all departments">
        <div className="flex flex-wrap gap-2">
          {ADMIN_DEPARTMENTS.map((item) => (
            <button
              key={item.id}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                selectedDept === item.id
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900"
              }`}
              onClick={() => setSelectedDept(item.id)}
              type="button"
            >
              {item.shortName}
            </button>
          ))}
        </div>
      </APanel>

      <div className="grid gap-5 xl:grid-cols-2">
        <APanel title={`${dept?.shortName || "Dept"} Overview`} subtitle="Department profile">
          <dl className="grid gap-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 py-2 dark:border-slate-800">
              <dt className="text-slate-500">Full name</dt>
              <dd className="font-semibold text-slate-900 dark:text-white">{dept?.name}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2 dark:border-slate-800">
              <dt className="text-slate-500">Semesters configured</dt>
              <dd className="font-semibold">{dept?.semesterCount ?? Object.keys(dept?.semesters || {}).length}</dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-2 dark:border-slate-800">
              <dt className="text-slate-500">Faculty members</dt>
              <dd className="font-semibold">{dept?.facultyCount ?? dept?.faculty?.length ?? 0}</dd>
            </div>
          </dl>
          {(dept?.faculty || []).length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Assigned Faculty</p>
              <ATable
                columns={[
                  { key: "name", label: "Name" },
                  { key: "email", label: "Email" },
                ]}
                rows={dept.faculty}
              />
            </div>
          )}
        </APanel>

        <APanel title="Assign Resources" subtitle="Faculty · Subjects · Courses · Students">
          <form className="grid gap-3" onSubmit={handleAssign}>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-600 dark:text-slate-400">Faculty</span>
              <select
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={assignment.faculty}
                onChange={(e) => setAssignment((a) => ({ ...a, faculty: e.target.value }))}
              >
                <option value="">Select faculty</option>
                {facultyOptions.map((f) => (
                  <option key={f.email} value={f.email}>{f.name} — {f.department}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-600 dark:text-slate-400">Subject</span>
              <select
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={assignment.subject}
                onChange={(e) => setAssignment((a) => ({ ...a, subject: e.target.value }))}
              >
                <option value="">Select subject</option>
                {subjectOptions.map((s) => (
                  <option key={s.id || s.name} value={s.name}>{s.name}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-600 dark:text-slate-400">Course</span>
              <select
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={assignment.course}
                onChange={(e) => setAssignment((a) => ({ ...a, course: e.target.value }))}
              >
                <option value="">Select course</option>
                {courseOptions.map((c, i) => (
                  <option key={`${c.course}-${i}`} value={c.course}>Sem {c.semester}: {c.course}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium text-slate-600 dark:text-slate-400">Student</span>
              <select
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                value={assignment.student}
                onChange={(e) => setAssignment((a) => ({ ...a, student: e.target.value }))}
              >
                <option value="">Select student</option>
                {studentOptions.map((s) => (
                  <option key={s.id || s.email} value={s.email}>{s.name}</option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-400">Semester</span>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={assignment.semester}
                  onChange={(e) => setAssignment((a) => ({ ...a, semester: e.target.value }))}
                >
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-400">Academic Year</span>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={assignment.academicYear}
                  onChange={(e) => setAssignment((a) => ({ ...a, academicYear: e.target.value }))}
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </label>
            </div>
            <button className="mt-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700" type="submit">
              Save Assignment
            </button>
          </form>
          {saved && (
            <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
              Saved assignment for {saved.department} — {saved.faculty || "faculty"}, {saved.subject || "subject"}, Sem {saved.semester}, AY {saved.academicYear}.
            </p>
          )}
        </APanel>
      </div>

      <APanel title="All Departments" subtitle="Cross-department summary">
        <ATable
          columns={[
            { key: "shortName", label: "Code" },
            { key: "name", label: "Department" },
            { key: "facultyCount", label: "Faculty", render: (row) => row.facultyCount ?? row.faculty?.length ?? 0 },
            { key: "subjectCount", label: "Subjects" },
            { key: "studentCount", label: "Students" },
          ]}
          rows={departments}
        />
      </APanel>
    </div>
  );
}
