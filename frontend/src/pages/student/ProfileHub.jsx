import { GraduationCap, Moon, Settings, Sun, UserRound } from "lucide-react";

import { Panel } from "./shared.jsx";

export default function ProfileHub({ user, data, department, darkMode, onToggleDarkMode }) {
  return (
    <div className="grid gap-5">
      <Panel title="Profile" eyebrow="Student account">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-mint to-lagoon text-2xl font-bold text-white">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="grid gap-1">
            <h3 className="text-xl font-bold text-ink">{user?.name}</h3>
            <p className="text-sm text-ink/55">{user?.email}</p>
            <p className="text-sm font-semibold text-lagoon">{department?.name || user?.department}</p>
            <p className="text-sm text-ink/55">Semester {data.dashboard?.student?.semester ?? "—"} · Target: {data.dashboard?.student?.targetRole ?? "Not set"}</p>
          </div>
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

          <div className="flex items-center justify-between rounded-xl border border-ink/8 bg-paper/80 px-4 py-4">
            <div className="flex items-center gap-3">
              <GraduationCap size={20} className="text-lagoon" />
              <div>
                <p className="font-semibold text-ink">Department</p>
                <p className="text-sm text-ink/55">Subjects filtered to your branch</p>
              </div>
            </div>
            <span className="text-sm font-semibold text-ink">{department?.shortName || "CSE"}</span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-ink/8 bg-paper/80 px-4 py-4">
            <div className="flex items-center gap-3">
              <UserRound size={20} className="text-lagoon" />
              <div>
                <p className="font-semibold text-ink">Learning Style</p>
                <p className="text-sm text-ink/55">{data.twin?.student?.learningStyle || data.twin?.learningStyle || "Adaptive"}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-ink/8 bg-paper/80 px-4 py-4">
            <div className="flex items-center gap-3">
              <Settings size={20} className="text-ink/50" />
              <div>
                <p className="font-semibold text-ink">Language</p>
                <p className="text-sm text-ink/55">{data.twin?.student?.preferredLanguage || data.twin?.preferredLanguage || "English"}</p>
              </div>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
