export function FPanel({ title, subtitle, children, action }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {(title || subtitle) && (
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {subtitle && <p className="text-[11px] font-bold uppercase tracking-widest text-amber-600">{subtitle}</p>}
            {title && <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function FStat({ label, value, delta, tone = "amber" }) {
  const tones = {
    amber: "text-amber-600",
    emerald: "text-emerald-600",
    rose: "text-rose-600",
    indigo: "text-indigo-600",
  };
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${tones[tone]}`}>{value}</p>
      {delta && <p className="mt-1 text-xs text-slate-500">{delta}</p>}
    </div>
  );
}

export function FTable({ columns, rows }) {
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
            <tr key={row.id || row.name || index} className="hover:bg-slate-50 dark:hover:bg-slate-950/50">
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

export function RiskBadge({ risk }) {
  const styles = {
    High: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    Medium: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    Low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  };
  return <span className={`rounded px-2 py-0.5 text-xs font-bold ${styles[risk] || styles.Low}`}>{risk}</span>;
}

export function UploadZone({ label, accept, onUpload, items, disabled = false }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-4 dark:border-slate-700">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</p>
      <label className={`mt-3 flex flex-col items-center rounded-md bg-slate-50 px-4 py-6 dark:bg-slate-950 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
        <span className="text-xs font-medium text-amber-600">Click to upload {accept}</span>
        <input
          accept={accept}
          className="hidden"
          disabled={disabled}
          type="file"
          onChange={(e) => onUpload(e.target.files?.[0], label)}
        />
      </label>
      <ul className="mt-3 space-y-1 text-xs text-slate-500">
        {(items || []).slice(0, 4).map((item) => (
          <li key={item.title}>{item.subject} — {item.title}</li>
        ))}
      </ul>
    </div>
  );
}
