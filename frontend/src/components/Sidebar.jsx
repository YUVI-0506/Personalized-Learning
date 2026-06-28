import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Brain,
  BriefcaseBusiness,
  CalendarDays,
  LogOut,
  Medal,
  UserRound,
  CalendarClock,
  Map,
  Target,
  RefreshCw,
  FileText,
  User,
  ScanSearch,
  FileEdit,
  BarChart3,
  Search,
  Mic,
  Code2,
  Sparkles,
  LayoutDashboard,
  TrendingUp,
  Trophy,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Layers,
} from "lucide-react";

import NotificationsPanel from "./NotificationsPanel.jsx";

const navigationGroups = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Brain,
    standalone: true,
  },
  {
    id: "study-hub",
    label: "Study Hub",
    icon: BookOpen,
    items: [
      { id: "study-planner", label: "Study Planner", icon: CalendarClock },
      { id: "roadmap", label: "Roadmap", icon: Map },
      { id: "exam-prep", label: "Exam Prep", icon: Target },
      { id: "revision-planner", label: "Revision Planner", icon: RefreshCw },
      { id: "question-paper", label: "Question Paper", icon: FileText },
    ],
  },
  {
    id: "ai-suite",
    label: "AI Suite",
    icon: Sparkles,
    items: [
      { id: "ai-tutor", label: "AI Tutor", icon: MessageSquare },
      { id: "ai-chat", label: "AI Chat", icon: MessageSquare },
      { id: "ai-quiz", label: "AI Quiz", icon: Layers },
      { id: "flashcards", label: "Flashcards", icon: Layers },
      { id: "coding-assistant", label: "Coding Assistant", icon: Code2 },
    ],
  },
  {
    id: "career",
    label: "Career",
    icon: BriefcaseBusiness,
    items: [
      { id: "career-mentor", label: "Career Mentor", icon: User },
      { id: "resume-analyzer", label: "Resume Analyzer", icon: ScanSearch },
      { id: "resume-builder", label: "Resume Builder", icon: FileEdit },
      { id: "ats-score", label: "ATS Score", icon: BarChart3 },
      { id: "internship-finder", label: "Internship Finder", icon: Search },
      { id: "interview-coach", label: "Interview Coach", icon: Mic },
      { id: "placement-prediction", label: "Placement Prediction", icon: TrendingUp },
    ],
  },
  {
    id: "progress",
    label: "Progress",
    icon: Medal,
    items: [
      { id: "analytics", label: "Analytics", icon: BarChart3 },
      { id: "performance", label: "Performance", icon: LayoutDashboard },
      { id: "leaderboard", label: "Leaderboard", icon: Trophy },
      { id: "achievements", label: "Achievements", icon: Medal },
    ],
  },
  {
    id: "calendar",
    label: "Calendar",
    icon: CalendarDays,
    standalone: true,
  },
  {
    id: "pricing",
    label: "Pricing",
    icon: Sparkles,
    standalone: true,
  },
  {
    id: "profile",
    label: "Profile",
    icon: UserRound,
    standalone: true,
  },
];

export default function Sidebar({ active, onChange, user, onLogout, darkMode }) {
  const [expandedGroups, setExpandedGroups] = useState({});

  // Auto-expand group when active route changes
  useEffect(() => {
    const groupForActive = navigationGroups.find((group) => {
      if (group.standalone) return group.id === active;
      if (group.items) return group.items.some((item) => item.id === active);
      return false;
    });
    
    if (groupForActive && !groupForActive.standalone) {
      setExpandedGroups((prev) => ({
        ...prev,
        [groupForActive.id]: true,
      }));
    }
  }, [active]);

  const toggleGroup = (groupId) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const isGroupActive = (group) => {
    if (group.standalone) return active === group.id;
    if (group.items) {
      return group.items.some((item) => item.id === active) || expandedGroups[group.id];
    }
    return false;
  };

  const isItemActive = (itemId) => active === itemId;

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-ink/10 bg-white/82 p-3 backdrop-blur xl:sticky xl:top-0 xl:h-screen xl:w-72 xl:border-b-0 xl:border-r">
      <div className="flex items-center justify-between gap-3 rounded-lg bg-ink p-3 text-white">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-mint text-lg font-black text-ink">L</div>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold">Learnova AI</p>
            <p className="truncate text-xs text-white/66">Personalized Learning</p>
          </div>
        </div>
        <NotificationsPanel user={user} darkMode={darkMode} />
      </div>

      <nav className="scrollbar-soft mt-3 flex gap-2 overflow-x-auto xl:mt-6 xl:flex-col xl:overflow-visible" aria-label="Student navigation">
        {navigationGroups.map((group) => {
          const Icon = group.icon;
          const isActive = isGroupActive(group);
          const isExpanded = expandedGroups[group.id];

          if (group.standalone) {
            return (
              <button
                key={group.id}
                className={`flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition ${
                  isActive ? "bg-mint text-ink" : "text-ink/66 hover:bg-ink/5 hover:text-ink"
                }`}
                onClick={() => onChange(group.id)}
                title={group.label}
                type="button"
              >
                <Icon size={18} />
                <span>{group.label}</span>
              </button>
            );
          }

          return (
            <div key={group.id} className="w-full">
              <button
                className={`flex h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm font-semibold transition ${
                  isActive ? "bg-mint text-ink" : "text-ink/66 hover:bg-ink/5 hover:text-ink"
                }`}
                onClick={() => toggleGroup(group.id)}
                type="button"
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{group.label}</span>
                </div>
                <motion.div
                  animate={{ rotate: isExpanded ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronRight size={16} />
                </motion.div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-1 ml-6 flex flex-col gap-1 border-l border-ink/10 pl-3">
                      {group.items.map((item) => {
                        const ItemIcon = item.icon;
                        const itemActive = isItemActive(item.id);
                        return (
                          <button
                            key={item.id}
                            className={`flex h-9 items-center gap-2 rounded-lg px-2 text-left text-xs font-medium transition ${
                              itemActive ? "bg-mint/50 text-ink" : "text-ink/55 hover:bg-ink/5 hover:text-ink"
                            }`}
                            onClick={() => onChange(item.id)}
                            type="button"
                          >
                            <ItemIcon size={14} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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
