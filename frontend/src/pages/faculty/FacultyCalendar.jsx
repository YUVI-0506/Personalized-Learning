import { FPanel } from "./shared.jsx";

export default function FacultyCalendar({ faculty }) {
  const events = faculty?.calendarEvents || [];
  const notifications = faculty?.notifications || [];

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <FPanel title="Calendar" subtitle="Faculty schedule">
        <div className="space-y-3">
          {events.length === 0 && <p className="text-sm text-slate-500">No scheduled events yet.</p>}
          {events.map((event) => (
            <div key={`${event.title}-${event.date}`} className="flex gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div className="grid h-12 w-12 place-items-center rounded-md bg-slate-900 text-sm font-bold text-amber-400">{event.date}</div>
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{event.title}</p>
                <p className="text-xs uppercase tracking-wide text-amber-600">{event.type}</p>
              </div>
            </div>
          ))}
        </div>
      </FPanel>

      <FPanel title="Notifications" subtitle="Action items">
        <div className="space-y-3">
          {notifications.length === 0 && <p className="text-sm text-slate-500">No notifications.</p>}
          {notifications.map((note) => (
            <div key={`${note.title}-${note.type}`} className="rounded-md border border-slate-200 px-4 py-3 dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white">{note.title}</p>
              <p className="mt-1 text-sm text-slate-500">{note.body}</p>
            </div>
          ))}
        </div>
      </FPanel>
    </div>
  );
}
