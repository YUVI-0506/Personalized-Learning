import MiniChart from "../../components/MiniChart.jsx";
import { FACULTY_DEPARTMENTS } from "../../config/faculty.js";
import { FPanel, FTable } from "./shared.jsx";

export default function FacultyAttendance({ faculty }) {
  return (
    <FPanel title="Attendance Management" subtitle="By subject">
      <MiniChart data={faculty.attendanceBySubject} labelKey="subject" valueKey="rate" color="#10b981" type="bar" />
      <div className="mt-5">
        <FTable
          columns={[
            { key: "subject", label: "Subject" },
            { key: "rate", label: "Attendance %", render: (r) => `${r.rate}%` },
            { key: "sessions", label: "Sessions" },
          ]}
          rows={faculty.attendanceBySubject}
        />
      </div>
    </FPanel>
  );
}

export function FacultyCourses({ faculty, department }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <FPanel title="Course Management" subtitle={department.shortName}>
        <FTable
          columns={[
            { key: "semester", label: "Semester" },
            { key: "name", label: "Subject" },
          ]}
          rows={faculty.courses}
        />
      </FPanel>
      <FPanel title="Department Management" subtitle="Faculty scope">
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">You manage resources only for <strong>{department.name}</strong>.</p>
        <div className="grid gap-2">
          {FACULTY_DEPARTMENTS.map((dept) => (
            <div
              key={dept.id}
              className={`rounded-md border px-4 py-3 text-sm ${
                dept.id === department.id
                  ? "border-amber-500 bg-amber-50 font-semibold text-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
                  : "border-slate-200 text-slate-500 dark:border-slate-800"
              }`}
            >
              {dept.shortName} — {dept.name}
            </div>
          ))}
        </div>
      </FPanel>
    </div>
  );
}
