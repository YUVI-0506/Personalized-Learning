import { useState } from "react";

import MiniChart from "../../components/MiniChart.jsx";
import { APanel, AStat, ATable, StatusBadge, TabBar } from "./shared.jsx";

const TABS = [
  { id: "ai", label: "AI Analytics" },
  { id: "user", label: "User Analytics" },
  { id: "platform", label: "Platform Analytics" },
  { id: "revenue", label: "Revenue Architecture" },
];

export default function AdminAnalytics({ admin }) {
  const [tab, setTab] = useState("ai");
  const { aiAnalytics, userAnalytics, platformAnalytics, revenueArchitecture } = admin;

  return (
    <div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === "ai" && (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <AStat label="AI Interactions" value={aiAnalytics.interactions} tone="indigo" />
            <AStat label="Tools Active" value={aiAnalytics.toolsUsed} tone="violet" />
            <AStat label="Satisfaction" value={`${aiAnalytics.satisfaction}%`} tone="cyan" />
          </div>
          <APanel title="AI Tool Usage" subtitle="Module breakdown">
            <MiniChart data={aiAnalytics.trend} labelKey="label" valueKey="value" color="#6366f1" type="bar" />
          </APanel>
        </div>
      )}

      {tab === "user" && (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <AStat label="Daily Active Users" value={userAnalytics.dailyActive} tone="cyan" />
            <AStat label="Weekly Retention" value={`${userAnalytics.weeklyRetention}%`} tone="emerald" />
            <AStat label="Avg Session" value={`${userAnalytics.sessionMinutes} min`} tone="indigo" />
          </div>
          <APanel title="User Growth Trend" subtitle="Weekly active students">
            <MiniChart data={userAnalytics.trend} labelKey="week" valueKey="users" color="#06b6d4" />
          </APanel>
        </div>
      )}

      {tab === "platform" && (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <AStat label="Active Modules" value={platformAnalytics.modulesActive} tone="violet" />
            <AStat label="API Success Rate" value={`${platformAnalytics.apiSuccessRate}%`} tone="emerald" />
            <AStat label="Avg Response" value={`${platformAnalytics.avgResponseMs} ms`} tone="indigo" />
          </div>
          <APanel title="Platform Sessions" subtitle="Weekly volume">
            <MiniChart data={platformAnalytics.trend} labelKey="week" valueKey="sessions" color="#8b5cf6" type="bar" />
          </APanel>
        </div>
      )}

      {tab === "revenue" && (
        <div className="grid gap-5">
          <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-indigo-950 to-slate-900 p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">Revenue Ready Architecture</p>
            <p className="mt-2 text-4xl font-bold">{revenueArchitecture.readinessScore}%</p>
            <p className="mt-2 text-sm text-indigo-100">Billing, metering, and institution plans are scaffolded for production rollout.</p>
          </div>
          <APanel title="Billing Modules" subtitle="Readiness checklist">
            <ATable
              columns={[
                { key: "name", label: "Module" },
                { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status === "ready" ? "ready" : "planned"} /> },
                { key: "note", label: "Notes" },
              ]}
              rows={revenueArchitecture.modules}
            />
          </APanel>
        </div>
      )}
    </div>
  );
}
