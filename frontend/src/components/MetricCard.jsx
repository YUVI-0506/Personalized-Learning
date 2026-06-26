import { motion } from "framer-motion";
import ProgressBar from "./ProgressBar.jsx";

export default function MetricCard({ icon: Icon, label, value, tone = "mint", caption }) {
  const toneClasses = {
    mint: "bg-mint/12 text-mint",
    lagoon: "bg-lagoon/12 text-lagoon",
    clay: "bg-clay/12 text-clay",
    saffron: "bg-saffron/15 text-amber-700",
    grape: "bg-grape/12 text-grape",
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-[150px] rounded-lg border border-ink/10 bg-white p-4 shadow-soft"
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ${toneClasses[tone] || toneClasses.mint}`}>
          <Icon size={20} strokeWidth={2.2} />
        </div>
        <span className="text-3xl font-semibold text-ink">{value}</span>
      </div>
      <h3 className="text-sm font-semibold text-ink">{label}</h3>
      <p className="mt-1 min-h-[36px] text-sm leading-5 text-ink/62">{caption}</p>
      <div className="mt-4">
        <ProgressBar value={value} tone={tone} />
      </div>
    </motion.article>
  );
}
