import { useState } from "react";

import { FPanel, FTable, RiskBadge } from "./shared.jsx";

export default function FacultyStudents({ faculty }) {
  const [marks, setMarks] = useState({});
  const students = faculty.students || [];

  function updateMark(id, value) {
    setMarks((current) => ({ ...current, [id]: value }));
  }

  return (
    <div className="grid gap-5">
      <FPanel title="Student Management" subtitle="Department roster">
        <FTable
          columns={[
            { key: "name", label: "Name" },
            { key: "branch", label: "Branch" },
            { key: "attendance", label: "Attendance", render: (r) => `${r.attendance}%` },
            { key: "quizAccuracy", label: "Quiz %", render: (r) => `${r.quizAccuracy}%` },
            { key: "predictedScore", label: "Predicted", render: (r) => `${r.predictedScore}%` },
            { key: "risk", label: "Risk", render: (r) => <RiskBadge risk={r.risk} /> },
          ]}
          rows={students}
        />
      </FPanel>

      <FPanel title="Marks Entry" subtitle="Internal assessment">
        <div className="grid gap-3 md:grid-cols-2">
          {students.map((student) => (
            <div key={student.id} className="flex items-center justify-between rounded-md border border-slate-200 px-4 py-3 dark:border-slate-800">
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{student.name}</span>
              <input
                className="w-20 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
                max="100"
                min="0"
                placeholder={String(student.assignmentScore || 0)}
                type="number"
                value={marks[student.id] ?? ""}
                onChange={(e) => updateMark(student.id, e.target.value)}
              />
            </div>
          ))}
        </div>
      </FPanel>

      <FPanel title="Performance Prediction" subtitle="Model output">
        <FTable
          columns={[
            { key: "name", label: "Student" },
            { key: "assignmentScore", label: "Current", render: (r) => `${r.assignmentScore}%` },
            { key: "predictedScore", label: "Predicted Final", render: (r) => `${r.predictedScore}%` },
            {
              key: "risk",
              label: "Intervention",
              render: (r) => (r.risk === "High" ? "Schedule mentor session" : r.risk === "Medium" ? "Assign practice set" : "On track"),
            },
          ]}
          rows={students}
        />
      </FPanel>
    </div>
  );
}
