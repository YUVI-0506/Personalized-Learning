export default function AiResultView({ title, result }) {
  if (!result) return null;

  const sections = [
    { key: "answer", label: "Answer" },
    { key: "speechScript", label: "Voice Script" },
    { key: "title", label: "Title" },
    { key: "nextBestAction", label: "Next Action" },
    { key: "atsScore", label: "ATS Score", format: (v) => `${v}%` },
    { key: "predictedExamScore", label: "Predicted Exam Score", format: (v) => `${v}%` },
    { key: "placementProbability", label: "Placement Probability", format: (v) => `${v}%` },
  ];

  return (
    <div className="mt-4 rounded-xl border border-mint/25 bg-mint/8 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
      <p className="text-xs font-semibold uppercase text-mint">{title || "AI Result"}</p>
      <div className="mt-3 space-y-3 text-sm text-ink dark:text-slate-200">
        {sections.map(({ key, label, format }) =>
          result[key] != null ? (
            <div key={key}>
              <p className="text-xs font-bold uppercase tracking-wide text-ink/45">{label}</p>
              <p className="mt-1 leading-6">{format ? format(result[key]) : String(result[key])}</p>
            </div>
          ) : null
        )}

        {result.steps?.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ink/45">Steps</p>
            <ol className="mt-1 list-decimal space-y-1 pl-5">
              {result.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {result.summary?.length > 0 && (
          <ul className="list-disc space-y-1 pl-5">
            {result.summary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        {result.weakTopics?.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {result.weakTopics.map((topic) => (
              <div key={topic.topic} className="rounded-lg border border-ink/8 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-semibold">{topic.topic}</p>
                <p className="text-xs text-ink/55">Mastery {topic.mastery}% · {topic.priority}</p>
              </div>
            ))}
          </div>
        )}

        {result.matches?.length > 0 && (
          <div className="grid gap-2">
            {result.matches.map((match) => (
              <div key={`${match.company}-${match.role}`} className="rounded-lg border border-ink/8 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">{match.company}</p>
                    <p className="text-xs text-ink/55">{match.role}</p>
                  </div>
                  <span className="text-sm font-bold text-mint">{match.match}%</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {result.sections && (
          <div className="rounded-lg border border-ink/8 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900">
            <p className="font-semibold">{result.targetRole || "Resume Draft"}</p>
            <p className="mt-2 text-ink/70">{result.sections.summary}</p>
            <p className="mt-2 text-xs text-ink/55">Skills: {(result.sections.skills || []).join(", ")}</p>
          </div>
        )}

        {result.charts?.masteryBySubject?.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {result.charts.masteryBySubject.map((item) => (
              <div key={item.label} className="rounded-lg border border-ink/8 bg-white/80 p-3 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-semibold">{item.label}</p>
                <p className="text-sm text-mint">{item.value}% mastery</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
