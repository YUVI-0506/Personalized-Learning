import { useState } from "react";
import { Medal, Trophy } from "lucide-react";

import ProgressBar from "../../components/ProgressBar.jsx";
import MiniChart from "../../components/MiniChart.jsx";
import { Panel } from "./shared.jsx";

export default function CodingSection({ data, runAiTool }) {
  const [language, setLanguage] = useState("Python");
  const [code, setCode] = useState("def solve(nums):\n    return sum(nums)");
  const [output, setOutput] = useState("Run code to see output.");
  const [reviewing, setReviewing] = useState(false);

  async function reviewCode() {
    setReviewing(true);
    const result = await runAiTool("coding-assistant", { language, code });
    setOutput(`${result.complexity || "O(n)"}\n${(result.optimizationSuggestions || []).join("\n")}`);
    setReviewing(false);
  }

  return (
    <div className="grid gap-5">
      <Panel title="Coding Practice" eyebrow="Multi-language hub">
        <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
          <div className="grid gap-3">
            {data.coding.tracks.map((track) => (
              <div key={track.id} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
                <div className="flex justify-between gap-2">
                  <p className="font-semibold text-ink">{track.title}</p>
                  <span className="text-xs font-semibold text-ink/50">{track.language}</span>
                </div>
                <p className="mt-1 text-sm text-ink/55">{track.problems} problems · {track.difficulty}</p>
                <div className="mt-3">
                  <ProgressBar value={track.completion} detail={`${track.completion}% complete`} tone="mint" />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-ink/8 bg-ink p-4 text-white">
            <div className="mb-3 flex flex-wrap gap-2">
              {data.coding.languages.map((lang) => (
                <button
                  key={lang}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${language === lang ? "bg-mint text-ink" : "bg-white/10 text-white/70"}`}
                  onClick={() => setLanguage(lang)}
                  type="button"
                >
                  {lang}
                </button>
              ))}
            </div>
            <textarea
              className="min-h-[200px] w-full resize-none rounded-xl border border-white/10 bg-black/30 p-3 font-mono text-sm text-white"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-ink" onClick={() => setOutput("All sample tests passed. Runtime: 38 ms.")} type="button">
                Run Code
              </button>
              <button className="rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-ink" disabled={reviewing} onClick={reviewCode} type="button">
                {reviewing ? "Reviewing…" : "AI Review"}
              </button>
            </div>
            <pre className="mt-3 rounded-xl bg-white/8 p-3 text-xs text-white/75">{output}</pre>
          </div>
        </div>
      </Panel>

      <Panel title="Coding Contest" eyebrow="Weekly challenges">
        <div className="grid gap-3 md:grid-cols-3">
          {data.coding.challenges.map((challenge) => (
            <article key={challenge.id} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
              <span className="rounded-full bg-lagoon/12 px-2 py-1 text-xs font-semibold text-lagoon">{challenge.difficulty}</span>
              <h3 className="mt-2 font-semibold text-ink">{challenge.title}</h3>
              <p className="mt-1 text-sm text-ink/55">{challenge.tags.join(" · ")}</p>
            </article>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Coding Performance" eyebrow="Score trend">
          <MiniChart data={data.dashboard.codingTrend} labelKey="week" valueKey="score" color="#d96f5d" type="bar" />
        </Panel>
        <Panel title="Leaderboard" eyebrow="Campus ranking">
          <div className="grid gap-2">
            {data.gamification.leaderboard.map((student) => (
              <div key={student.name} className="flex items-center justify-between rounded-xl border border-ink/8 bg-paper/80 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Trophy className={student.rank === 1 ? "text-saffron" : "text-ink/30"} size={18} />
                  <div>
                    <p className="font-semibold text-ink">#{student.rank} {student.name}</p>
                    <p className="text-xs text-ink/50">{student.xp.toLocaleString()} XP</p>
                  </div>
                </div>
                <Medal size={18} className="text-lagoon" />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
