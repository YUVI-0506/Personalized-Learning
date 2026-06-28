import { Moon, Sun } from "lucide-react";

import { Panel } from "./shared.jsx";

export default function ProfileHub({ user, data, department, darkMode, onToggleDarkMode, onNavigate }) {
  return (
    <div className="grid gap-5">
      <Panel title="Profile" eyebrow="Student account">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-2xl font-bold text-white shadow-lg">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="grid gap-1">
            <h3 className="text-xl font-bold text-ink">{user?.name}</h3>
            <p className="text-sm text-ink/55">{user?.email}</p>
            <p className="text-sm font-semibold text-indigo-600">{department?.name || user?.department}</p>
            <p className="text-sm text-ink/55">
              Semester {data.dashboard?.student?.semester ?? "—"} · Target: {data.dashboard?.student?.targetRole ?? "Not set"}
            </p>
          </div>
        </div>
      </Panel>

      <Panel title="AI Features" eyebrow="All features unlocked">
        <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md">
              <span className="text-lg">✨</span>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Status</p>
              <p className="text-lg font-bold text-slate-900">All AI Features Unlocked</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-600">
            Access all AI tools including tutoring, career prep, analytics, and more.
          </p>
        </div>
      </Panel>

      <Panel title="Settings" eyebrow="Preferences">
        <div className="grid gap-3">
          <button
            className="flex items-center justify-between rounded-xl border border-ink/8 bg-paper/80 px-4 py-4 text-left"
            onClick={onToggleDarkMode}
            type="button"
          >
            <div className="flex items-center gap-3">
              {darkMode ? <Moon size={20} className="text-lagoon" /> : <Sun size={20} className="text-saffron" />}
              <div>
                <p className="font-semibold text-ink">Dark Mode</p>
                <p className="text-sm text-ink/55">{darkMode ? "Switch to light theme" : "Switch to dark theme"}</p>
              </div>
            </div>
            <span className="rounded-full bg-mint/12 px-3 py-1 text-xs font-semibold text-mint">{darkMode ? "On" : "Off"}</span>
          </button>
        </div>
      </Panel>
    </div>
  );
}
