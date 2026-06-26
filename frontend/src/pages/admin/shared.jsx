export function APanel({ title, subtitle, children, action }) {
  return (
    <section className="rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
      {(title || subtitle) && (
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {subtitle && <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">{subtitle}</p>}
            {title && <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function AStat({ label, value, delta, tone = "indigo" }) {
  const tones = {
    indigo: "text-indigo-600 dark:text-indigo-400",
    cyan: "text-cyan-600 dark:text-cyan-400",
    violet: "text-violet-600 dark:text-violet-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    rose: "text-rose-600 dark:text-rose-400",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${tones[tone]}`}>{value}</p>
      {delta && <p className="mt-1 text-xs text-slate-500">{delta}</p>}
    </div>
  );
}

export function ATable({ columns, rows }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
      <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {rows.map((row, index) => (
            <tr key={row.id || row.name || index} className="hover:bg-indigo-50/40 dark:hover:bg-slate-950/50">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TabBar({ tabs, active, onChange }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
            active === tab.id
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
              : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          }`}
          onClick={() => onChange(tab.id)}
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    healthy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    watch: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    degraded: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    ready: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    planned: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    Success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    Open: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    Resolved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    "In Progress": "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  };
  return <span className={`rounded px-2 py-0.5 text-xs font-bold ${styles[status] || styles.planned}`}>{status}</span>;
}

export function exportToCsv(filename, rows, columns) {
  const header = columns.map((col) => col.label).join(",");
  const body = rows
    .map((row) =>
      columns
        .map((col) => {
          const value = col.render ? col.render(row) : row[col.key];
          const text = String(value ?? "").replace(/"/g, '""');
          return `"${text}"`;
        })
        .join(",")
    )
    .join("\n");
  const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function exportToPrintPdf(title, elementId) {
  const node = document.getElementById(elementId);
  if (!node) return;
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  printWindow.document.write(`
    <!DOCTYPE html>
    <html><head><title>${title}</title>
    <style>
      body { font-family: system-ui, sans-serif; padding: 24px; color: #111; }
      h1 { font-size: 20px; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #f3f4f6; }
    </style></head><body>
    <h1>${title}</h1>
    ${node.innerHTML}
    </body></html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

export function ExportButtons({ onExcel, onPdf, label = "Export" }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700" onClick={onExcel} type="button">
        Excel ({label})
      </button>
      <button className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700" onClick={onPdf} type="button">
        PDF ({label})
      </button>
    </div>
  );
}
