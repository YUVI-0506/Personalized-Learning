export default function MiniChart({ data = [], valueKey = "value", labelKey = "label", color = "#227c9d", type = "line" }) {
  const width = 320;
  const height = 132;
  const padding = 22;
  const values = data.map((item) => Number(item[valueKey] || 0));
  const max = Math.max(100, ...values);
  const step = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;
  const points = data.map((item, index) => {
    const x = padding + index * step;
    const y = height - padding - (Number(item[valueKey] || 0) / max) * (height - padding * 2);
    return { x, y, item };
  });

  if (type === "bar") {
    const barWidth = Math.max(24, (width - padding * 2) / Math.max(data.length, 1) - 14);
    return (
      <svg className="h-[132px] w-full" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Bar chart">
        <line x1={padding} x2={width - padding} y1={height - padding} y2={height - padding} stroke="#17212b" strokeOpacity="0.12" />
        {data.map((item, index) => {
          const barHeight = (Number(item[valueKey] || 0) / max) * (height - padding * 2);
          const x = padding + index * ((width - padding * 2) / data.length) + 6;
          const y = height - padding - barHeight;
          return (
            <g key={`${item[labelKey]}-${index}`}>
              <rect x={x} y={y} width={barWidth} height={barHeight} rx="5" fill={color} opacity="0.86" />
              <text x={x + barWidth / 2} y={height - 5} textAnchor="middle" fontSize="10" fill="#17212b" opacity="0.58">
                {String(item[labelKey]).slice(0, 8)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  const path = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <svg className="h-[132px] w-full" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Trend chart">
      <line x1={padding} x2={width - padding} y1={height - padding} y2={height - padding} stroke="#17212b" strokeOpacity="0.12" />
      <polyline points={path} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((point, index) => (
        <g key={`${point.item[labelKey]}-${index}`}>
          <circle cx={point.x} cy={point.y} r="5" fill="#ffffff" stroke={color} strokeWidth="3" />
          <text x={point.x} y={height - 5} textAnchor="middle" fontSize="10" fill="#17212b" opacity="0.58">
            {point.item[labelKey]}
          </text>
        </g>
      ))}
    </svg>
  );
}
