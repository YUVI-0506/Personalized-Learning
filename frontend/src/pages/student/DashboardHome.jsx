import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Flame,
  GraduationCap,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";

import MetricCard from "../../components/MetricCard.jsx";
import MiniChart from "../../components/MiniChart.jsx";
import ProgressBar from "../../components/ProgressBar.jsx";
import { getDepartmentSubjects } from "../../utils/department.js";
import { Panel, StatCard } from "./shared.jsx";

export default function DashboardHome({ data, user, department, onNavigate }) {
  const { dashboard, path, gamification, learningAnalytics } = data;
  const subjects = getDepartmentSubjects(department);
  const completionPct = Math.round(
    subjects.length
      ? dashboard.skillTrend.slice(0, subjects.length).reduce((sum, s) => sum + s.current, 0) /
          (subjects.length * 100) *
          100
      : dashboard.scores.learningScore
  );

  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-ink/8 bg-gradient-to-br from-ink via-ink/95 to-lagoon/80 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-mint">Personalized Dashboard</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Welcome back, {user?.name?.split(" ")[0]}</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
              {department?.name || user?.department} · Semester {dashboard.student.semester} ·{" "}
              {subjects.length} department subjects tracked
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-center backdrop-blur">
              <Flame className="mx-auto text-saffron" size={22} />
              <p className="mt-2 text-2xl font-bold">{gamification.streakDays}</p>
              <p className="text-xs text-white/60">Day streak</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-center backdrop-blur">
              <Trophy className="mx-auto text-mint" size={22} />
              <p className="mt-2 text-2xl font-bold">{completionPct}%</p>
              <p className="text-xs text-white/60">Completion</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-center backdrop-blur">
              <Target className="mx-auto text-saffron" size={22} />
              <p className="mt-2 text-2xl font-bold">{path.dailyTargets.length}</p>
              <p className="text-xs text-white/60">Daily goals</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="Learning Score" value={dashboard.scores.learningScore} sub="Quiz & assignments" tone="mint" />
        <StatCard icon={TrendingUp} label="Weekly Progress" value={`${learningAnalytics.weeklyProgress.at(-1)?.learning || 0}%`} sub="This week" tone="lagoon" />
        <StatCard icon={CheckCircle2} label="Attendance" value={`${dashboard.attendanceTrend.at(-1)?.value || 0}%`} sub="This month" tone="saffron" />
        <StatCard icon={Trophy} label="XP Points" value={gamification.xp.toLocaleString()} sub={gamification.rank} tone="grape" />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title="Weekly Progress" eyebrow="Learning velocity">
          <MiniChart data={learningAnalytics.weeklyProgress} labelKey="week" valueKey="learning" color="#2fa87c" />
        </Panel>
        <Panel title="Monthly Analytics" eyebrow="Attendance trend">
          <MiniChart data={learningAnalytics.monthlyProgress} labelKey="month" valueKey="learning" color="#227c9d" />
        </Panel>
        <Panel title="Quiz Performance" eyebrow="Accuracy trend">
          <MiniChart data={dashboard.quizTrend} labelKey="week" valueKey="accuracy" color="#d96f5d" type="bar" />
        </Panel>
      </div>

      <Panel
        title="AI Study Planner"
        eyebrow={`${path.focusMinutes} focus minutes today`}
        action={
          <button className="rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-ink" onClick={() => onNavigate("ai-tools")} type="button">
            Open AI Planner
          </button>
        }
      >
        <div className="grid gap-3 lg:grid-cols-3">
          {path.dailyTargets.map((target) => (
            <article key={`${target.day}-${target.topic}`} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-lagoon/12 px-2.5 py-1 text-xs font-semibold text-lagoon">Day {target.day}</span>
                <BookOpen size={16} className="text-ink/40" />
              </div>
              <h3 className="mt-3 font-semibold text-ink">{target.topic}</h3>
              <p className="mt-1 text-sm text-ink/58">{target.target}</p>
              <div className="mt-3 space-y-1">
                {target.tasks.slice(0, 3).map((task) => (
                  <p key={task} className="text-xs text-ink/62">• {task}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <Panel title="Daily Learning Goals" eyebrow="Department subjects">
        <div className="grid gap-3 md:grid-cols-2">
          {dashboard.weakTopics.map((topic) => (
            <div key={topic.name} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
              <ProgressBar value={topic.mastery} label={topic.name} detail={`${topic.mastery}% · ${topic.status}`} tone={topic.trend >= 0 ? "mint" : "clay"} />
            </div>
          ))}
          {subjects.slice(0, 4).map((subject, index) => {
            const skill = dashboard.skillTrend[index % dashboard.skillTrend.length];
            return (
              <div key={subject.name} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-semibold text-ink">{subject.name}</span>
                  <span className="text-ink/50">Sem {subject.semester}</span>
                </div>
                <ProgressBar value={skill?.current || 65} detail={`Target ${skill?.target || 85}%`} tone="lagoon" />
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <MetricCard icon={CalendarDays} label="Student Health" value={dashboard.scores.studentHealthScore} tone="mint" caption="Attendance, wellness, and focus combined." />
        <MetricCard icon={Target} label="Placement Readiness" value={dashboard.scores.placementReadinessScore} tone="clay" caption="Coding, interviews, and portfolio signals." />
      </div>
    </div>
  );
}
