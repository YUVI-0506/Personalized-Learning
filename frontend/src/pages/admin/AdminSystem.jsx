import { useState } from "react";

import MiniChart from "../../components/MiniChart.jsx";
import { APanel, AStat, ATable, StatusBadge, TabBar } from "./shared.jsx";

const TABS = [
  { id: "health", label: "System Health" },
  { id: "database", label: "Database" },
  { id: "api", label: "API Monitoring" },
  { id: "storage", label: "Storage" },
  { id: "settings", label: "Settings" },
  { id: "backup", label: "Backup & Restore" },
];

export default function AdminSystem({ admin }) {
  const [tab, setTab] = useState("health");
  const [restoreId, setRestoreId] = useState("");
  const [restoreMsg, setRestoreMsg] = useState("");

  const { systemHealth, databaseHealth, apiMonitoring, storageUsage, settings, backups } = admin;
  const storagePct = Math.round((storageUsage.usedGb / storageUsage.totalGb) * 100);

  function handleRestore(event) {
    event.preventDefault();
    const backup = backups.find((b) => b.id === restoreId);
    setRestoreMsg(backup ? `Restore initiated for ${backup.id} (${backup.createdAt}).` : "Select a valid backup snapshot.");
  }

  return (
    <div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === "health" && (
        <div className="grid gap-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AStat label="Status" value={systemHealth.status} tone="emerald" />
            <AStat label="Uptime" value={systemHealth.uptime} tone="cyan" />
            <AStat label="CPU" value={`${systemHealth.cpu}%`} tone="indigo" />
            <AStat label="Memory" value={`${systemHealth.memory}%`} tone="violet" />
          </div>
          <APanel title="Latency" subtitle={`${systemHealth.latencyMs} ms average`}>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${Math.min(100, systemHealth.latencyMs)}%` }} />
            </div>
          </APanel>
        </div>
      )}

      {tab === "database" && (
        <APanel title="Database Health" subtitle={databaseHealth.mode}>
          <div className="flex items-center gap-4">
            <StatusBadge status={databaseHealth.connected ? "healthy" : "degraded"} />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {databaseHealth.connected ? "MySQL connection active and responding." : databaseHealth.detail || "Database unavailable."}
            </p>
          </div>
        </APanel>
      )}

      {tab === "api" && (
        <APanel title="API Monitoring" subtitle="Endpoint performance">
          <ATable
            columns={[
              { key: "endpoint", label: "Endpoint" },
              { key: "calls", label: "Calls" },
              { key: "avgMs", label: "Avg ms" },
              { key: "errors", label: "Errors" },
              { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            rows={apiMonitoring}
          />
        </APanel>
      )}

      {tab === "storage" && (
        <APanel title="Storage Usage" subtitle={`${storageUsage.usedGb} GB / ${storageUsage.totalGb} GB (${storagePct}%)`}>
          <MiniChart data={storageUsage.breakdown} labelKey="label" valueKey="value" color="#6366f1" type="bar" />
        </APanel>
      )}

      {tab === "settings" && (
        <APanel title="Platform Settings" subtitle="Institution configuration">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <dt className="text-slate-500">Institution</dt>
              <dd className="mt-1 font-semibold">{settings.institution}</dd>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <dt className="text-slate-500">Academic Year</dt>
              <dd className="mt-1 font-semibold">{settings.academicYear}</dd>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <dt className="text-slate-500">Timezone</dt>
              <dd className="mt-1 font-semibold">{settings.timezone}</dd>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <dt className="text-slate-500">Maintenance Mode</dt>
              <dd className="mt-1 font-semibold">{settings.maintenanceMode ? "Enabled" : "Disabled"}</dd>
            </div>
          </dl>
        </APanel>
      )}

      {tab === "backup" && (
        <div className="grid gap-5 xl:grid-cols-2">
          <APanel title="Backup Snapshots" subtitle="Automated daily backups">
            <ATable
              columns={[
                { key: "id", label: "Backup ID" },
                { key: "createdAt", label: "Created" },
                { key: "sizeGb", label: "Size (GB)" },
                { key: "status", label: "Status", render: (row) => <StatusBadge status="Success" /> },
              ]}
              rows={backups}
            />
          </APanel>
          <APanel title="Restore" subtitle="Point-in-time recovery">
            <form className="grid gap-3" onSubmit={handleRestore}>
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-slate-600">Select backup</span>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-950"
                  value={restoreId}
                  onChange={(e) => setRestoreId(e.target.value)}
                >
                  <option value="">Choose snapshot</option>
                  {backups.map((b) => (
                    <option key={b.id} value={b.id}>{b.id} — {b.createdAt}</option>
                  ))}
                </select>
              </label>
              <button className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700" type="submit">
                Initiate Restore
              </button>
            </form>
            {restoreMsg && <p className="mt-4 text-sm text-indigo-600 dark:text-indigo-400">{restoreMsg}</p>}
          </APanel>
        </div>
      )}
    </div>
  );
}
