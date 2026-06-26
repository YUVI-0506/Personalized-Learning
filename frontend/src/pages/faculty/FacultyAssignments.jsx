import { useState } from "react";

import { FPanel, FTable } from "./shared.jsx";

export default function FacultyAssignments({ faculty }) {
  const [evaluations, setEvaluations] = useState({});

  return (
    <div className="grid gap-5">
      <FPanel title="Assignments" subtitle="Department submissions">
        <FTable
          columns={[
            { key: "studentName", label: "Student" },
            { key: "title", label: "Assignment" },
            { key: "subject", label: "Subject" },
            { key: "score", label: "Score", render: (r) => `${r.score}%` },
            { key: "submittedAt", label: "Submitted" },
          ]}
          rows={faculty.assignments}
        />
      </FPanel>

      <FPanel title="Assignment Evaluation" subtitle="Grade & feedback">
        <div className="grid gap-3">
          {faculty.assignments.map((item) => (
            <div key={item.id} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                  <p className="text-sm text-slate-500">{item.studentName} · {item.subject}</p>
                </div>
                <input
                  className="w-24 rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-950"
                  placeholder={`${item.score}`}
                  type="number"
                  value={evaluations[item.id] ?? ""}
                  onChange={(e) => setEvaluations((c) => ({ ...c, [item.id]: e.target.value }))}
                />
              </div>
              <textarea
                className="mt-3 min-h-[60px] w-full rounded border border-slate-200 p-2 text-sm dark:border-slate-800 dark:bg-slate-950"
                placeholder="Faculty feedback..."
              />
            </div>
          ))}
        </div>
      </FPanel>
    </div>
  );
}
