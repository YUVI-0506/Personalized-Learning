import { Moon, Sun, Crown, Sparkles, Building2, ArrowRight } from "lucide-react";

import { Panel } from "./shared.jsx";

export default function ProfileHub({ user, data, department, darkMode, onToggleDarkMode, onNavigate }) {
  const subscription = user?.subscription || {};
  const isPremium = subscription.isPremium;
  const planName = subscription.planName || "Free";
  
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

      <Panel title="Subscription" eyebrow={`Current: ${planName}`}>
        <div className={`rounded-xl border p-4 shadow-sm ${
          isPremium 
            ? "border-indigo-200 bg-gradient-to-br from-indigo-50 to-white"
            : "border-slate-200 bg-gradient-to-br from-slate-50 to-white"
        }`}>
          <div className="flex items-center gap-3">
            <div className={`grid h-10 w-10 place-items-center rounded-xl text-white shadow-md ${
              isPremium
                ? "bg-gradient-to-r from-indigo-600 to-purple-600"
                : "bg-gradient-to-r from-slate-500 to-slate-600"
            }`}>
              {isPremium ? <Crown size={20} /> : <Sparkles size={20} />}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Plan</p>
              <p className="text-lg font-bold text-slate-900">{planName}</p>
            </div>
          </div>
          
          {subscription.plan === "free" && (
            <>
              <div className="mt-3 flex items-center justify-between rounded-lg bg-white/50 p-3">
                <div>
                  <p className="text-xs font-semibold text-slate-600">AI Chat Usage Today</p>
                  <p className="text-sm text-slate-900">
                    {subscription.aiChatUsedToday || 0} / {subscription.aiChatDailyLimit || 5}
                  </p>
                </div>
                <div className="h-2 w-24 rounded-full bg-slate-200">
                  <div 
                    className="h-2 rounded-full bg-indigo-600"
                    style={{ width: `${((subscription.aiChatUsedToday || 0) / (subscription.aiChatDailyLimit || 5)) * 100}%` }}
                  />
                </div>
              </div>
              <button
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-sm font-semibold text-white hover:from-indigo-700 hover:to-purple-700 transition"
                onClick={() => onNavigate("pricing")}
                type="button"
              >
                <Crown size={16} />
                Upgrade to Premium
                <ArrowRight size={16} />
              </button>
            </>
          )}
          
          {isPremium && (
            <div className="mt-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Premium Active</p>
              <p>Started: {subscription.startedAt || "—"}</p>
              {subscription.expiresAt && <p>Expires: {subscription.expiresAt}</p>}
            </div>
          )}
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
