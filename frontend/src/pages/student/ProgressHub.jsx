import { useState } from "react";
import { Award, Flame, Medal, TrendingUp, Trophy } from "lucide-react";

import AiResultView from "../../components/AiResultView.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import MiniChart from "../../components/MiniChart.jsx";
import MetricCard from "../../components/MetricCard.jsx";
import { Panel, StatCard } from "./shared.jsx";

export default function ProgressHub({ data, runAiTool, user }) {
  const { gamification, learningAnalytics, dashboard } = data;
  const [loading, setLoading] = useState("");
  const [weakTopics, setWeakTopics] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [performance, setPerformance] = useState(null);

  const earnedBadges = (gamification?.badges || []).filter((badge) => badge.earned);
  const rankLabel = gamification?.leaderboard?.find((entry) => entry.name === user?.name)?.rank
    ? `#${gamification.leaderboard.find((entry) => entry.name === user?.name).rank}`
    : gamification?.rank || "—";

  const studentProfile = {
    preferredLanguage: "English",
    learningStyle: dashboard?.student?.learningStyle || "adaptive",
    subjects: (dashboard?.skillTrend || []).map((skill) => ({ name: skill.name, mastery: skill.current })),
    dailyStudyMinutes: dashboard?.student?.dailyStudyMinutes || 90,
    career: { targetRole: dashboard?.student?.targetRole || "Software Developer" },
  };

  async function runTool(tool, setter) {
    setLoading(tool);
    const result = await runAiTool(tool, { studentProfile, message: "Analyze my learning progress" });
    setter(result);
    setLoading("");
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Flame} label="Learning Streak" value={`${gamification?.streakDays ?? 0} days`} sub="Keep it going!" tone="saffron" />
        <StatCard icon={Trophy} label="Total XP" value={(gamification?.xp ?? 0).toLocaleString()} sub={gamification?.rank || "Learner"} tone="mint" />
        <StatCard icon={Medal} label="Badges Earned" value={earnedBadges.length} sub={`${gamification?.badges?.length ?? 0} total`} tone="lagoon" />
        <StatCard icon={Award} label="Achievements" value={earnedBadges.length} sub="Verified progress" tone="grape" />
      </div>

      <Panel title="AI Performance Dashboard" eyebrow="Analytics">
        <div className="flex flex-wrap gap-2">
          <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={!!loading} onClick={() => runTool("performance-dashboard", setPerformance)} type="button">
            Load Performance Dashboard
          </button>
          <button className="rounded-xl border border-ink/10 bg-paper px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60" disabled={!!loading} onClick={() => runTool("progress-prediction", setPrediction)} type="button">
            Predict Progress
          </button>
          <button className="rounded-xl border border-ink/10 bg-paper px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60" disabled={!!loading} onClick={() => runTool("weak-topics", setWeakTopics)} type="button">
            Detect Weak Topics
          </button>
        </div>
        {loading && <div className="mt-4"><LoadingSpinner label="Analyzing your learning data…" /></div>}
        {performance && <AiResultView title="Performance Dashboard" result={performance} />}
        {prediction && <AiResultView title="Progress Prediction" result={prediction} />}
        {weakTopics && <AiResultView title="Weak Topic Detection" result={weakTopics} />}
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Weekly Progress" eyebrow="Learning & coding">
          <MiniChart data={learningAnalytics?.weeklyProgress || []} labelKey="week" valueKey="learning" color="#2fa87c" />
        </Panel>
        <Panel title="Monthly Analytics" eyebrow="Long-term trends">
          <MiniChart data={learningAnalytics?.monthlyProgress || []} labelKey="month" valueKey="learning" color="#227c9d" />
        </Panel>
      </div>

      <Panel title="Skill Analytics" eyebrow="Completion by skill">
        <MiniChart data={dashboard?.skillTrend || []} labelKey="name" valueKey="current" color="#6d5bd0" type="bar" />
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Badges" eyebrow="Achievement system">
          <div className="grid gap-3 sm:grid-cols-2">
            {(gamification?.badges || []).map((badge) => (
              <div
                key={badge.name}
                className={`rounded-xl border p-4 ${badge.earned ? "border-mint/30 bg-mint/8" : "border-ink/8 bg-paper/60 opacity-70"}`}
              >
                <Medal className={badge.earned ? "text-mint" : "text-ink/30"} size={24} />
                <p className="mt-3 font-semibold text-ink">{badge.name}</p>
                <p className="text-sm text-ink/55">{badge.level}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Leaderboard" eyebrow="Peer motivation">
          <div className="grid gap-3">
            {(gamification?.leaderboard || []).slice(0, 5).map((entry) => (
              <div key={entry.name} className="flex items-center justify-between rounded-xl border border-ink/8 bg-paper/80 p-4">
                <div>
                  <p className="font-semibold text-ink">{entry.name}</p>
                  <p className="text-sm text-ink/55">Rank #{entry.rank}</p>
                </div>
                <span className="text-sm font-bold text-mint">{entry.xp?.toLocaleString?.() ?? entry.xp} XP</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <MetricCard icon={TrendingUp} label={`${user?.name || "Student"} Leaderboard Rank`} value={rankLabel} tone="clay" caption="Live gamification rank from the API." />
    </div>
  );
}
