import { motion } from "framer-motion";
import { Check, Sparkles, Zap } from "lucide-react";

export default function PricingPage({ user, theme = "student", onNavigate }) {
  const isFacultyTheme = theme === "faculty";

  const heroClass = isFacultyTheme
    ? "bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950"
    : "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900";

  return (
    <div className="space-y-10">
      <section className={`overflow-hidden rounded-3xl ${heroClass} px-6 py-16 text-white sm:px-10`}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-200">
            <Sparkles size={14} />
            All Features Unlocked
          </div>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold sm:text-5xl">
            Free AI Learning Platform
          </h1>
          <p className="mt-4 max-w-xl text-lg text-indigo-100 sm:text-xl">
            All AI features are now completely free. Access unlimited tutoring, career tools, analytics, and more.
          </p>
        </motion.div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 dark:border-slate-800 dark:bg-slate-900/50">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Available Features</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "AI Tutor (Unlimited)",
            "AI Chat (Unlimited)",
            "Quiz Generator",
            "Flashcards",
            "Study Planner",
            "Personalized Roadmap",
            "Revision Planner",
            "Exam Preparation",
            "Question Paper Generator",
            "Career Mentor",
            "Resume Analyzer",
            "Resume Builder",
            "ATS Score",
            "Internship Finder",
            "Interview Coach",
            "Coding Assistant",
            "Weak Topic Detection",
            "Learning Recommendations",
            "Progress Prediction",
            "Performance Dashboard",
          ].map((feature) => (
            <div key={feature} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <Check className="text-emerald-500" size={16} />
              {feature}
            </div>
          ))}
        </div>
        {onNavigate && (
          <button
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
            onClick={() => onNavigate("ai-tools")}
            type="button"
          >
            <Zap size={16} />
            Explore AI tools
          </button>
        )}
      </section>
    </div>
  );
}
