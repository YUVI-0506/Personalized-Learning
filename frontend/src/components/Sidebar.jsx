import {
  BookOpen,
  Braces,
  Brain,
  BriefcaseBusiness,
  CalendarDays,
  LogOut,
  Medal,
  Sparkles,
  UserRound,
} from "lucide-react";

const studentNav = [
  { id: "dashboard", label: "Dashboard", icon: Brain },
  { id: "study", label: "Study Hub", icon: BookOpen },
  { id: "ai-tools", label: "AI Suite", icon: Sparkles },
  { id: "career", label: "Career", icon: BriefcaseBusiness },
  { id: "coding", label: "Coding", icon: Braces },
  { id: "progress", label: "Progress", icon: Medal },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "profile", label: "Profile", icon: UserRound },
];

export default function Sidebar({ active, onChange, user, onLogout }) {
  const navItems = studentNav;

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-ink/10 bg-white/82 p-3 backdrop-blur xl:sticky xl:top-0 xl:h-screen xl:w-72 xl:border-b-0 xl:border-r">
      <div className="flex items-center gap-3 rounded-lg bg-ink p-3 text-white">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-mint text-lg font-black text-ink">L</div>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">Learnova AI</p>
          <p className="truncate text-xs text-white/66">Personalized Learning</p>
        </div>
      </div>

      <nav className="scrollbar-soft mt-3 flex gap-2 overflow-x-auto xl:mt-6 xl:flex-col xl:overflow-visible" aria-label="Student navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              className={`flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition ${
                isActive ? "bg-mint text-ink" : "text-ink/66 hover:bg-ink/5 hover:text-ink"
              }`}
              onClick={() => onChange(item.id)}
              title={item.label}
              type="button"
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-3 grid gap-2 rounded-lg border border-ink/10 bg-paper p-3 xl:mt-auto">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-clay/14 text-sm font-bold text-clay">
            {user?.name?.slice(0, 2).toUpperCase() || "U"}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
            <p className="truncate text-xs capitalize text-ink/58">{user?.role}</p>
          </div>
        </div>
        <button
          className="mt-1 flex h-10 items-center justify-center gap-2 rounded-lg border border-ink/10 bg-white text-sm font-semibold text-ink hover:bg-ink hover:text-white"
          onClick={onLogout}
          type="button"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
