import { Bell, CalendarDays, CheckCircle2 } from "lucide-react";

import { Panel } from "./shared.jsx";

export default function CalendarHub({ data, onNavigate }) {
  const events = [
    ...data.path.dailyTargets.map((t) => ({
      day: `Day ${t.day}`,
      title: t.topic,
      type: "Study",
      detail: t.target,
    })),
    { day: "Fri", title: "Coding Contest", type: "Contest", detail: "DSA weekly challenge" },
    { day: "Mon", title: "ML Quiz", type: "Assessment", detail: "Department assessment" },
    { day: "Wed", title: "Mock Interview", type: "Career", detail: "Technical round practice" },
  ];

  const notifications = [
    ...data.dashboard.recommendations.map((r) => ({ title: r.title, body: r.reason, type: "learning" })),
    { title: "Streak milestone", body: `${data.gamification.streakDays}-day learning streak active`, type: "reward" },
    { title: "New study materials", body: "AI notes ready for your department subjects", type: "academic" },
    { title: "Placement prep", body: "TCS digital shortlist probability updated", type: "career" },
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Panel title="Calendar" eyebrow="Study schedule">
        <div className="grid gap-3">
          {events.map((event) => (
            <div key={`${event.day}-${event.title}`} className="flex gap-4 rounded-xl border border-ink/8 bg-paper/80 p-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-lagoon/12 text-sm font-bold text-lagoon">
                {event.day}
              </div>
              <div>
                <p className="font-semibold text-ink">{event.title}</p>
                <p className="text-xs font-semibold uppercase text-mint">{event.type}</p>
                <p className="mt-1 text-sm text-ink/55">{event.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Notifications" eyebrow={`${notifications.length} updates`}>
        <div className="grid gap-3">
          {notifications.map((note) => (
            <button
              key={note.title}
              className="flex gap-3 rounded-xl border border-ink/8 bg-paper/80 p-4 text-left transition hover:border-mint/30"
              onClick={() => onNavigate(note.type === "career" ? "career" : note.type === "learning" ? "ai-tools" : "study")}
              type="button"
            >
              <Bell className="shrink-0 text-lagoon" size={18} />
              <div>
                <p className="font-semibold text-ink">{note.title}</p>
                <p className="mt-1 text-sm text-ink/55">{note.body}</p>
              </div>
              <CheckCircle2 className="ml-auto shrink-0 text-mint/50" size={16} />
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-ink/50">
          <CalendarDays size={16} />
          Synced with AI Study Planner
        </div>
      </Panel>
    </div>
  );
}
