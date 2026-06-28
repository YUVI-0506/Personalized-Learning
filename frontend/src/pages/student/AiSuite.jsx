import { useMemo, useState, useEffect } from "react";

import AiResultView from "../../components/AiResultView.jsx";
import FeatureGate from "../../components/FeatureGate.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import { AI_TOOL_CATEGORIES, ALL_AI_TOOLS, buildAiPayload } from "../../config/aiTools.js";
import { Panel } from "./shared.jsx";

export default function AiSuite({ runAiTool, department, data, user, onNavigate, initialTool }) {
  const [activeCategory, setActiveCategory] = useState("learning");
  const [activeToolId, setActiveToolId] = useState(null);
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Set initial tool if provided
  useEffect(() => {
    if (initialTool) {
      const tool = ALL_AI_TOOLS.find((t) => t.id === initialTool || t.endpoint === initialTool);
      if (tool) {
        setActiveToolId(tool.id);
        const category = AI_TOOL_CATEGORIES.find((cat) => cat.id === tool.category);
        if (category) {
          setActiveCategory(category.id);
        }
      }
    }
  }, [initialTool]);

  const studentProfile = useMemo(
    () => ({
      preferredLanguage: "English",
      learningStyle: data?.dashboard?.student?.learningStyle || "adaptive",
      subjects: data?.dashboard?.skillTrend?.map((skill) => ({ name: skill.name, mastery: skill.current })) || [],
      dailyStudyMinutes: data?.dashboard?.student?.dailyStudyMinutes || 90,
      career: { targetRole: data?.dashboard?.student?.targetRole || "Software Developer" },
    }),
    [data]
  );

  const category = AI_TOOL_CATEGORIES.find((item) => item.id === activeCategory) || AI_TOOL_CATEGORIES[0];
  const activeTool = ALL_AI_TOOLS.find((tool) => tool.id === activeToolId) || category.tools[0];

  async function runTool(tool = activeTool, customInput = input) {
    if (!tool) return;

    setErrorMessage("");
    setActiveToolId(tool.id);
    setLoading(true);
    setResult(null);
    const payload = buildAiPayload(tool, customInput || tool.sample, {
      department: department?.shortName || department?.name,
      targetRole: data?.dashboard?.student?.targetRole,
      name: data?.dashboard?.student?.name || data?.user?.name,
      studentProfile,
    });

    try {
      const response = await runAiTool(tool.endpoint, payload);
      setResult({ tool: tool.label, data: response });
    } catch (err) {
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }

    if (voiceEnabled && tool.voice && typeof window !== "undefined" && window.speechSynthesis && result?.data?.speechScript) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(result.data.speechScript).slice(0, 500));
      window.speechSynthesis.speak(utterance);
    }
  }

  return (
    <div className="grid gap-5">
      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {errorMessage}
        </div>
      )}

      <Panel title="AI Production Suite" eyebrow={`${department?.shortName || "Dept"} · ${ALL_AI_TOOLS.length} tools`}>
        <p className="mb-4 text-sm text-ink/60">
          Production-ready AI tools for tutoring, planning, career prep, coding, analytics, and exam readiness.
        </p>
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="AI categories">
          {AI_TOOL_CATEGORIES.map((item) => (
            <button
              key={item.id}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                activeCategory === item.id ? "bg-mint text-ink shadow-sm" : "border border-ink/10 bg-paper/80 text-ink/70"
              }`}
              onClick={() => {
                setActiveCategory(item.id);
                setActiveToolId(item.tools[0]?.id || null);
                setInput(item.tools[0]?.sample || "");
                setResult(null);
              }}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {category.tools.map((tool) => {
            const Icon = tool.icon;
            const isActive = activeToolId === tool.id;
            return (
              <FeatureGate key={tool.id} user={user} endpoint={tool.endpoint} onNavigate={onNavigate}>
                <button
                  className={`rounded-xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-mint/40 ${
                    isActive ? "border-mint bg-mint/10 shadow-md" : "border-ink/8 bg-paper/80 hover:border-lagoon/30"
                  }`}
                  disabled={loading}
                  onClick={() => {
                    setActiveToolId(tool.id);
                    setInput(tool.sample);
                    runTool(tool, tool.sample);
                  }}
                  type="button"
                  aria-pressed={isActive}
                >
                  <Icon className={isActive ? "text-mint" : "text-lagoon"} size={22} aria-hidden="true" />
                  <p className="mt-3 font-semibold text-ink">{tool.label}</p>
                  <p className="mt-1 text-sm text-ink/55">{tool.desc}</p>
                </button>
              </FeatureGate>
            );
          })}
        </div>
      </Panel>

      <Panel title={activeTool?.label || "Run AI Tool"} eyebrow="Custom prompt">
        <label className="grid gap-2 text-sm">
          <span className="font-medium text-ink/70">Your prompt or topic</span>
          <textarea
            className="min-h-[110px] w-full rounded-xl border border-ink/10 bg-paper/80 p-3 text-sm text-ink focus:border-mint focus:outline-none focus:ring-2 focus:ring-mint/20"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={activeTool?.sample}
            aria-label="AI prompt input"
          />
        </label>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            disabled={loading || !activeTool}
            onClick={() => runTool(activeTool, input)}
            type="button"
          >
            {loading ? "Running…" : "Run AI Tool"}
          </button>
          <label className="flex items-center gap-2 text-sm text-ink/70">
            <input checked={voiceEnabled} onChange={(event) => setVoiceEnabled(event.target.checked)} type="checkbox" />
            Enable voice playback for Voice Tutor
          </label>
        </div>
        {loading && (
          <div className="mt-4">
            <LoadingSpinner label="AI is generating a response…" />
          </div>
        )}
        {result && <AiResultView title={result.tool} result={result.data} />}
      </Panel>
    </div>
  );
}
