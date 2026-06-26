import { useState } from "react";

import { APanel, ATable, ExportButtons, StatusBadge, TabBar, exportToCsv, exportToPrintPdf } from "./shared.jsx";

const TABS = [
  { id: "notifications", label: "Notifications" },
  { id: "reports", label: "Reports" },
  { id: "audit", label: "Audit Logs" },
  { id: "security", label: "Security Logs" },
];

export default function AdminOperations({ admin }) {
  const [tab, setTab] = useState("notifications");

  const auditColumns = [
    { key: "time", label: "Time" },
    { key: "action", label: "Action" },
    { key: "actor", label: "Actor" },
    { key: "resource", label: "Resource" },
    { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === "notifications" && (
        <APanel title="Notification Center" subtitle="System alerts">
          <ul className="space-y-3">
            {(admin.notifications || []).map((item) => (
              <li key={item.title} className="rounded-lg border border-slate-200 px-4 py-3 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="text-sm text-slate-500">{item.body}</p>
                  </div>
                  <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {item.type}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </APanel>
      )}

      {tab === "reports" && (
        <APanel
          title="Reports & Exports"
          subtitle="PDF and Excel"
          action={
            <ExportButtons
              label="Audit"
              onExcel={() => exportToCsv("audit-logs.csv", admin.auditLogs, auditColumns)}
              onPdf={() => exportToPrintPdf("Audit Report", "admin-audit-table")}
            />
          }
        >
          <ATable
            columns={[
              { key: "name", label: "Report" },
              { key: "format", label: "Format" },
              { key: "lastRun", label: "Last Run" },
              {
                key: "actions",
                label: "Export",
                render: (row) => (
                  <ExportButtons
                    label={row.format}
                    onExcel={() => exportToCsv(`${row.name.toLowerCase().replace(/\s+/g, "-")}.csv`, admin.students, [
                      { key: "name", label: "Name" },
                      { key: "department", label: "Department" },
                    ])}
                    onPdf={() => exportToPrintPdf(row.name, "admin-reports-export")}
                  />
                ),
              },
            ]}
            rows={admin.reports}
          />
          <div id="admin-reports-export" className="sr-only">
            <ATable columns={auditColumns} rows={admin.auditLogs} />
          </div>
        </APanel>
      )}

      {tab === "audit" && (
        <APanel
          title="Audit Logs"
          subtitle="Administrative actions"
          action={
            <ExportButtons
              label="Audit"
              onExcel={() => exportToCsv("audit-logs.csv", admin.auditLogs, auditColumns)}
              onPdf={() => exportToPrintPdf("Audit Report", "admin-audit-table")}
            />
          }
        >
          <div id="admin-audit-table">
            <ATable columns={auditColumns} rows={admin.auditLogs} />
          </div>
        </APanel>
      )}

      {tab === "security" && (
        <APanel title="Security Logs" subtitle="Access and threat monitoring">
          <ATable
            columns={[
              { key: "time", label: "Time" },
              { key: "event", label: "Event" },
              { key: "ip", label: "IP" },
              { key: "severity", label: "Severity", render: (row) => <StatusBadge status={row.severity === "Low" ? "watch" : "healthy"} /> },
            ]}
            rows={admin.securityLogs}
          />
        </APanel>
      )}
    </div>
  );
}
