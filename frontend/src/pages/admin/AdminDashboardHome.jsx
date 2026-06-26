import MiniChart from "../../components/MiniChart.jsx";
import { APanel, AStat } from "./shared.jsx";

export default function AdminDashboardHome({ admin }) {
  const { summary, enrollmentTrend, departmentEnrollment, learningTrends, moduleUsage, notifications } = admin;

  return (
    <div className="grid gap-5">
      <div className="rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950 via-violet-900 to-slate-900 p-6 text-white shadow-xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-cyan-400">Platform Command Center</p>
        <h2 className="mt-2 text-2xl font-bold">Learnova Admin Dashboard</h2>
        <p className="mt-2 max-w-3xl text-sm text-indigo-100/90">
          Monitor students, faculty, departments, analytics, system health, and revenue-ready architecture from one enterprise console.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6">
        <AStat label="Students" value={summary.students} delta="Active enrollments" tone="cyan" />
        <AStat label="Faculty" value={summary.faculty} delta="Across all departments" tone="indigo" />
        <AStat label="Departments" value={summary.departments} delta="Engineering branches" tone="violet" />
        <AStat label="Subjects" value={summary.subjects} delta="Catalog entries" tone="emerald" />
        <AStat label="AI Interactions" value={summary.aiInteractions} delta="Platform-wide" tone="indigo" />
        <AStat label="Revenue Ready" value={`${summary.revenueReadyScore}%`} delta="Billing architecture" tone="cyan" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <APanel title="Enrollment Trend" subtitle="Growth">
          <MiniChart data={enrollmentTrend} labelKey="month" valueKey="students" color="#6366f1" />
        </APanel>
        <APanel title="Department Distribution" subtitle="Students by branch">
          <MiniChart data={departmentEnrollment} labelKey="label" valueKey="value" color="#06b6d4" type="bar" />
        </APanel>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <APanel title="Learning Trends" subtitle="Subject categories">
          <MiniChart data={learningTrends} labelKey="label" valueKey="value" color="#8b5cf6" type="bar" />
        </APanel>
        <APanel title="AI Module Usage" subtitle="Tool adoption">
          <MiniChart data={moduleUsage} labelKey="label" valueKey="value" color="#14b8a6" type="bar" />
        </APanel>
      </div>

      <APanel title="Recent Notifications" subtitle="Operations feed">
        <ul className="space-y-3">
          {(notifications || []).map((item) => (
            <li key={item.title} className="flex items-start justify-between rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-800">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="text-sm text-slate-500">{item.body}</p>
              </div>
              <span className="text-xs text-slate-400">{item.time}</span>
            </li>
          ))}
        </ul>
      </APanel>
    </div>
  );
}
