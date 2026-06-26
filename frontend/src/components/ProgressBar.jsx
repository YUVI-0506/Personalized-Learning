const colorMap = {
  mint: "bg-mint",
  lagoon: "bg-lagoon",
  clay: "bg-clay",
  saffron: "bg-saffron",
  grape: "bg-grape",
};

export default function ProgressBar({ value = 0, tone = "mint", label, detail }) {
  const width = Math.max(0, Math.min(100, value));

  return (
    <div className="w-full">
      {(label || detail) && (
        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
          <span className="min-w-0 truncate font-medium text-ink">{label}</span>
          <span className="shrink-0 text-xs text-ink/60">{detail || `${width}%`}</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded bg-ink/10">
        <div className={`h-full rounded ${colorMap[tone] || colorMap.mint}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
