import MiniChart from "../../components/MiniChart.jsx";
import { FPanel, FStat, FTable, RiskBadge } from "./shared.jsx";

export default function FacultyDashboardHome({ faculty, department }) {
  const { summary, atRiskStudents, performanceTrend, departmentPerformance, insights } = faculty;

  return (
    <div className="grid gap-5">
      <div className="rounded-lg border border-amber-500/30 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 text-white">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-amber-400">Department Command Center</p>
        <h2 className="mt-2 text-2xl font-bold">{department.name}</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">{department.focus || "Manage students, courses, and assessments for your department only."}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <FStat label="Department Students" value={summary.students} delta="Your roster only" tone="indigo" />
        <FStat label="At-Risk Students" value={summary.atRisk} delta={`${summary.interventionsThisWeek} interventions`} tone="rose" />
        <FStat label="Avg Attendance" value={`${summary.avgAttendance}%`} delta="This semester" tone="emerald" />
        <FStat label="Quiz Accuracy" value={`${summary.avgQuizAccuracy}%`} delta="Department average" tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <FPanel title="Performance Prediction Trend" subtitle="Analytics">
          <MiniChart data={performanceTrend} labelKey="week" valueKey="avgScore" color="#f59e0b" type="bar" />
        </FPanel>
        <FPanel title="Department Benchmark" subtitle="Mastery score">
          <MiniChart data={departmentPerformance} labelKey="label" valueKey="score" color="#6366f1" type="bar" />
        </FPanel>
      </div>

      <FPanel title="Weak Student Detection" subtitle="Live risk signals">
        <FTable
          columns={[
            { key: "name", label: "Student" },
            { key: "risk", label: "Risk", render: (row) => <RiskBadge risk={row.risk} /> },
            { key: "reason", label: "Reason" },
            { key: "action", label: "Recommended Action" },
          ]}
          rows={atRiskStudents}
        />
      </FPanel>

      <FPanel title="Faculty Insights" subtitle="AI-assisted">
        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          {insights.map((item) => (
            <li key={item} className="rounded-md border border-slate-200 px-4 py-3 dark:border-slate-800">• {item}</li>
          ))}
        </ul>
      </FPanel>
    </div>
  );
}
