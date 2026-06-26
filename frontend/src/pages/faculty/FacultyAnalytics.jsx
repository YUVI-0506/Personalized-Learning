import MiniChart from "../../components/MiniChart.jsx";
import { FPanel, FStat } from "./shared.jsx";

export default function FacultyAnalytics({ faculty }) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <FStat label="Students Tracked" value={faculty.summary.students} tone="indigo" />
        <FStat label="Avg Quiz Score" value={`${faculty.summary.avgQuizAccuracy}%`} tone="amber" />
        <FStat label="At-Risk Count" value={faculty.summary.atRisk} tone="rose" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <FPanel title="Student Analytics" subtitle="Performance trend">
          <MiniChart data={faculty.performanceTrend} labelKey="week" valueKey="avgScore" color="#f59e0b" />
        </FPanel>
        <FPanel title="Department Comparison" subtitle="Benchmark">
          <MiniChart data={faculty.departmentPerformance} labelKey="label" valueKey="score" color="#6366f1" type="bar" />
        </FPanel>
      </div>

      <FPanel title="Reports" subtitle="Export-ready summaries">
        <div className="grid gap-3 md:grid-cols-2">
          {[
            "Weekly Attendance Report",
            "Quiz Performance Summary",
            "Assignment Evaluation Log",
            "At-Risk Student Report",
          ].map((report) => (
            <button
              key={report}
              className="rounded-md border border-slate-200 px-4 py-4 text-left text-sm font-semibold text-slate-800 transition hover:border-amber-500 dark:border-slate-800 dark:text-slate-200"
              type="button"
            >
              {report}
              <p className="mt-1 text-xs font-normal text-slate-500">PDF · Department scoped</p>
            </button>
          ))}
        </div>
      </FPanel>
    </div>
  );
}
