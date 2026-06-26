import { useState } from "react";

import MiniChart from "../../components/MiniChart.jsx";
import { APanel, ATable, TabBar } from "./shared.jsx";

const TABS = [
  { id: "subjects", label: "Subjects" },
  { id: "courses", label: "Courses" },
  { id: "attendance", label: "Attendance" },
  { id: "assignments", label: "Assignments" },
  { id: "quizzes", label: "Quizzes" },
];

export default function AdminAcademics({ admin }) {
  const [tab, setTab] = useState("subjects");

  return (
    <div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === "subjects" && (
        <APanel title="Subject Catalog" subtitle="Academic subjects">
          <ATable
            columns={[
              { key: "name", label: "Subject" },
              { key: "category", label: "Category" },
            ]}
            rows={admin.subjects}
          />
        </APanel>
      )}

      {tab === "courses" && (
        <APanel title="Course Registry" subtitle="Department × semester mapping">
          <ATable
            columns={[
              { key: "department", label: "Department" },
              { key: "semester", label: "Semester" },
              { key: "course", label: "Course" },
            ]}
            rows={admin.courses}
          />
        </APanel>
      )}

      {tab === "attendance" && (
        <APanel title="Attendance Overview" subtitle="Platform-wide">
          <MiniChart data={admin.attendance} labelKey="subject" valueKey="rate" color="#10b981" type="bar" />
          <div className="mt-4">
            <ATable
              columns={[
                { key: "subject", label: "Subject" },
                { key: "rate", label: "Rate %", render: (row) => `${row.rate}%` },
                { key: "sessions", label: "Sessions" },
              ]}
              rows={admin.attendance}
            />
          </div>
        </APanel>
      )}

      {tab === "assignments" && (
        <APanel title="Assignment Submissions" subtitle="Recent activity">
          <ATable
            columns={[
              { key: "title", label: "Assignment" },
              { key: "subject", label: "Subject" },
              { key: "studentName", label: "Student" },
              { key: "score", label: "Score" },
              { key: "submittedAt", label: "Submitted" },
            ]}
            rows={admin.assignments}
          />
        </APanel>
      )}

      {tab === "quizzes" && (
        <APanel title="Quiz Analytics" subtitle="Attempts by topic">
          <MiniChart data={admin.quizzes} labelKey="topic" valueKey="avgScore" color="#8b5cf6" type="bar" />
          <div className="mt-4">
            <ATable
              columns={[
                { key: "topic", label: "Topic" },
                { key: "attempts", label: "Attempts" },
                { key: "avgScore", label: "Avg Score", render: (row) => `${row.avgScore}%` },
              ]}
              rows={admin.quizzes}
            />
          </div>
        </APanel>
      )}
    </div>
  );
}
