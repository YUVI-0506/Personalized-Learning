import { LogOut } from "lucide-react";

import { FACULTY_NAV } from "../config/faculty.js";

export default function FacultyShell({ user, active, onChange, onLogout, children }) {
  const groups = [...new Set(FACULTY_NAV.map((item) => item.group))];

  return (
    <div className="faculty-app min-h-screen bg-slate-100 dark:bg-slate-950">
      <div className="flex min-h-screen flex-col xl:flex-row">
        <aside className="faculty-sidebar flex w-full shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-slate-200 xl:w-64">
          <div className="border-b border-slate-800 px-5 py-6">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-amber-500 text-sm font-black text-slate-950">F</div>
              <div>
                <p className="text-sm font-bold tracking-wide text-white">FACULTY PORTAL</p>
                <p className="text-[11px] uppercase tracking-widest text-amber-400/80">Learnova Console</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Faculty navigation">
            {groups.map((group) => (
              <div key={group} className="mb-5">
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{group}</p>
                <div className="space-y-1">
                  {FACULTY_NAV.filter((item) => item.group === group).map((item) => {
                    const isActive = active === item.id;
                    return (
                      <button
                        key={item.id}
                        className={`w-full rounded-md px-3 py-2.5 text-left text-sm font-medium transition ${
                          isActive
                            ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/40"
                            : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                        }`}
                        onClick={() => onChange(item.id)}
                        type="button"
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-slate-800 p-4">
            <div className="mb-3 rounded-md bg-slate-900 px-3 py-3">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-xs text-amber-400/90">{user?.department}</p>
            </div>
            <button
              className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-700 py-2 text-sm font-medium text-slate-300 hover:bg-slate-900"
              onClick={onLogout}
              type="button"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Faculty Workspace</p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {FACULTY_NAV.find((item) => item.id === active)?.label || "Dashboard"}
            </h1>
          </header>
          <main className="px-4 py-5 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
