import { Moon, Sun } from "lucide-react";

import { FPanel } from "./shared.jsx";

export default function FacultyProfile({ user, department, darkMode, onToggleDarkMode }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <FPanel title="Faculty Profile" subtitle="Account">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-md bg-amber-500 text-xl font-black text-slate-950">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <p className="text-sm font-semibold text-amber-600">{department.name}</p>
          </div>
        </div>
      </FPanel>

      <FPanel title="Settings" subtitle="Preferences">
        <button
          className="flex w-full items-center justify-between rounded-md border border-slate-200 px-4 py-4 dark:border-slate-800"
          onClick={onToggleDarkMode}
          type="button"
        >
          <div className="flex items-center gap-3">
            {darkMode ? <Moon size={18} /> : <Sun size={18} />}
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Dark Mode</span>
          </div>
          <span className="text-xs font-bold text-amber-600">{darkMode ? "ON" : "OFF"}</span>
        </button>
        <p className="mt-4 text-sm text-slate-500">
          Student access is restricted to <strong>{department.shortName}</strong> department only.
        </p>
      </FPanel>
    </div>
  );
}
