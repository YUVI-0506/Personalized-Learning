import { LogOut } from "lucide-react";

import { ADMIN_NAV } from "../config/admin.js";

export default function AdminShell({ user, active, onChange, onLogout, children }) {
  const groups = [...new Set(ADMIN_NAV.map((item) => item.group))];

  return (
    <div className="admin-app min-h-screen bg-slate-50 dark:bg-[#0a0f1a]">
      <div className="flex min-h-screen flex-col xl:flex-row">
        <aside className="admin-sidebar flex w-full shrink-0 flex-col border-r border-indigo-950/80 bg-gradient-to-b from-[#0f172a] via-[#111827] to-[#0b1220] text-slate-200 xl:w-72">
          <div className="border-b border-indigo-500/20 px-5 py-6">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-black text-white shadow-lg shadow-indigo-500/30">
                A
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide text-white">ADMIN CONSOLE</p>
                <p className="text-[11px] uppercase tracking-widest text-cyan-400/90">Learnova Enterprise</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
            {groups.map((group) => (
              <div key={group} className="mb-5">
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{group}</p>
                <div className="space-y-1">
                  {ADMIN_NAV.filter((item) => item.group === group).map((item) => {
                    const isActive = active === item.id;
                    return (
                      <button
                        key={item.id}
                        className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                          isActive
                            ? "bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/40"
                            : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-100"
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

          <div className="border-t border-indigo-500/20 p-4">
            <div className="mb-3 rounded-lg bg-slate-900/80 px-3 py-3 ring-1 ring-indigo-500/10">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="truncate text-xs text-cyan-400/90">Platform Administrator</p>
            </div>
            <button
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 py-2 text-sm font-medium text-slate-300 hover:bg-slate-900"
              onClick={onLogout}
              type="button"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Enterprise Control Plane</p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {ADMIN_NAV.find((item) => item.id === active)?.label || "Dashboard"}
            </h1>
          </header>
          <main className="admin-main px-4 py-5 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
