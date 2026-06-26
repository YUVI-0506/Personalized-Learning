import { motion } from "framer-motion";

export function Panel({ title, eyebrow, children, action, className = "" }) {
  return (
    <section className={`rounded-2xl border border-ink/8 bg-white/90 p-5 shadow-soft backdrop-blur-sm ${className}`}>
      {(title || eyebrow) && (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-lagoon">{eyebrow}</p>}
            {title && <h2 className="text-xl font-semibold text-ink">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = "mint" }) {
  const tones = {
    mint: "from-mint/20 to-mint/5 text-mint",
    lagoon: "from-lagoon/20 to-lagoon/5 text-lagoon",
    clay: "from-clay/20 to-clay/5 text-clay",
    saffron: "from-saffron/25 to-saffron/5 text-amber-700",
    grape: "from-grape/20 to-grape/5 text-grape",
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-ink/8 bg-white/90 p-4 shadow-soft"
    >
      <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${tones[tone]}`}>
        {Icon && <Icon size={20} />}
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-1 text-sm text-ink/55">{sub}</p>}
    </motion.article>
  );
}

export function CompletionRing({ value, label, size = 88 }) {
  const pct = Math.max(0, Math.min(100, value));
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(23,33,43,0.1)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#2fa87c"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: size, height: size }}>
        <span className="text-lg font-bold text-ink">{pct}%</span>
      </div>
      {label && <span className="text-xs font-semibold text-ink/55">{label}</span>}
    </div>
  );
}
