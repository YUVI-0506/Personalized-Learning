import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageSquareHeart, Send, Star } from "lucide-react";

import { submitFeedback } from "../../api/client.js";
import { FEATURE_OPTIONS, saveLocalFeedbackEntry } from "../../data/fallbackMarketFeedback.js";

const INITIAL_FORM = {
  name: "",
  role: "Student",
  rating: 0,
  mostLikedFeature: "",
  improvementSuggestion: "",
  wouldRecommend: "",
};

function StarRating({ value, onChange, error }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            className={`rounded-lg p-1 transition hover:scale-110 ${
              star <= value ? "text-amber-500" : "text-slate-300 dark:text-slate-600"
            }`}
            onClick={() => onChange(star)}
            type="button"
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
          >
            <Star size={28} fill={star <= value ? "currentColor" : "none"} />
          </button>
        ))}
        {value > 0 && <span className="ml-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{value}/5</span>}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export default function FeedbackPage({ user, theme = "student" }) {
  const defaultRole = user?.role === "faculty" ? "Faculty" : "Student";
  const [form, setForm] = useState({ ...INITIAL_FORM, name: user?.name || "", role: defaultRole });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isFacultyTheme = theme === "faculty";

  const cardClass = isFacultyTheme
    ? "rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    : "rounded-2xl border border-ink/8 bg-white/90 shadow-soft backdrop-blur-sm";

  const labelClass = isFacultyTheme
    ? "text-xs font-bold uppercase tracking-wider text-slate-500"
    : "text-xs font-semibold uppercase tracking-wide text-ink/55";

  const inputClass = isFacultyTheme
    ? "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
    : "mt-1.5 w-full rounded-xl border border-ink/12 bg-white px-3 py-2.5 text-sm text-ink outline-none transition focus:border-mint focus:ring-2 focus:ring-mint/20";

  const submitClass = isFacultyTheme
    ? "inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
    : "inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-60";

  const featureOptions = useMemo(() => {
    if (defaultRole === "Faculty") {
      return FEATURE_OPTIONS;
    }
    return FEATURE_OPTIONS.filter((item) => !["Analytics & Reports", "Content Studio"].includes(item));
  }, [defaultRole]);

  function validate() {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    }
    if (!form.rating || form.rating < 1 || form.rating > 5) {
      nextErrors.rating = "Please select a rating from 1 to 5.";
    }
    if (!form.mostLikedFeature) {
      nextErrors.mostLikedFeature = "Select your most liked feature.";
    }
    if (!form.improvementSuggestion.trim() || form.improvementSuggestion.trim().length < 10) {
      nextErrors.improvementSuggestion = "Please share at least 10 characters of feedback.";
    }
    if (!form.wouldRecommend) {
      nextErrors.wouldRecommend = "Please indicate if you would recommend Learnova AI.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("");
    if (!validate()) return;

    setLoading(true);
    const payload = {
      name: form.name.trim(),
      role: form.role,
      rating: form.rating,
      mostLikedFeature: form.mostLikedFeature,
      improvementSuggestion: form.improvementSuggestion.trim(),
      wouldRecommend: form.wouldRecommend === "yes",
    };

    try {
      await submitFeedback(payload);
      setSubmitted(true);
      setStatus("Thank you! Your feedback helps us improve Learnova AI.");
      setForm({ ...INITIAL_FORM, name: user?.name || "", role: defaultRole });
      setErrors({});
    } catch {
      const localEntry = {
        id: Date.now(),
        ...payload,
        wouldRecommend: payload.wouldRecommend,
        createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      };
      saveLocalFeedbackEntry(localEntry);
      setSubmitted(true);
      setStatus("Feedback saved locally (demo mode). It will appear in the admin dashboard.");
      setForm({ ...INITIAL_FORM, name: user?.name || "", role: defaultRole });
      setErrors({});
    } finally {
      setLoading(false);
    }
  }

  if (submitted && status) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl">
        <div className={`${cardClass} p-8 text-center`}>
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Feedback Submitted</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">{status}</p>
          <button
            className={`${submitClass} mt-6`}
            onClick={() => {
              setSubmitted(false);
              setStatus("");
            }}
            type="button"
          >
            Submit Another Response
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`${cardClass} overflow-hidden`}>
        <div
          className={`px-6 py-8 ${
            isFacultyTheme
              ? "bg-gradient-to-r from-slate-900 to-slate-800 text-white"
              : "bg-gradient-to-r from-ink to-ink/90 text-white"
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${
                isFacultyTheme ? "bg-amber-500 text-slate-950" : "bg-mint text-ink"
              }`}
            >
              <MessageSquareHeart size={24} />
            </div>
            <div>
              <p className={`text-xs font-bold uppercase tracking-widest ${isFacultyTheme ? "text-amber-300" : "text-mint"}`}>
                Market Validation
              </p>
              <h1 className="mt-1 text-2xl font-bold">Share Your Experience</h1>
              <p className="mt-2 max-w-xl text-sm text-white/80">
                Help us validate product-market fit. Your feedback shapes the Learnova AI roadmap.
              </p>
            </div>
          </div>
        </div>

        <form className="space-y-5 p-6" onSubmit={handleSubmit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="feedback-name">
                Name
              </label>
              <input
                className={`${inputClass} ${errors.name ? "border-rose-400 ring-rose-400/20" : ""}`}
                id="feedback-name"
                maxLength={120}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Your full name"
                required
                type="text"
                value={form.name}
              />
              {errors.name && <p className="mt-1 text-xs font-medium text-rose-600">{errors.name}</p>}
            </div>

            <div>
              <label className={labelClass} htmlFor="feedback-role">
                Role
              </label>
              <select
                className={inputClass}
                disabled
                id="feedback-role"
                value={form.role}
              >
                <option value="Student">Student</option>
                <option value="Faculty">Faculty</option>
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Rating (1–5)</label>
            <StarRating
              error={errors.rating}
              onChange={(rating) => setForm((current) => ({ ...current, rating }))}
              value={form.rating}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="feedback-feature">
              Most Liked Feature
            </label>
            <select
              className={`${inputClass} ${errors.mostLikedFeature ? "border-rose-400" : ""}`}
              id="feedback-feature"
              onChange={(event) => setForm((current) => ({ ...current, mostLikedFeature: event.target.value }))}
              value={form.mostLikedFeature}
            >
              <option value="">Select a feature</option>
              {featureOptions.map((feature) => (
                <option key={feature} value={feature}>
                  {feature}
                </option>
              ))}
            </select>
            {errors.mostLikedFeature && <p className="mt-1 text-xs font-medium text-rose-600">{errors.mostLikedFeature}</p>}
          </div>

          <div>
            <label className={labelClass} htmlFor="feedback-suggestion">
              Improvement Suggestion
            </label>
            <textarea
              className={`${inputClass} min-h-[120px] resize-y ${errors.improvementSuggestion ? "border-rose-400" : ""}`}
              id="feedback-suggestion"
              maxLength={2000}
              onChange={(event) => setForm((current) => ({ ...current, improvementSuggestion: event.target.value }))}
              placeholder="What would make Learnova AI better for you?"
              value={form.improvementSuggestion}
            />
            <div className="mt-1 flex justify-between text-xs text-slate-500">
              {errors.improvementSuggestion ? (
                <p className="font-medium text-rose-600">{errors.improvementSuggestion}</p>
              ) : (
                <span>Minimum 10 characters</span>
              )}
              <span>{form.improvementSuggestion.length}/2000</span>
            </div>
          </div>

          <div>
            <label className={labelClass}>Would Recommend?</label>
            <div className="mt-2 flex flex-wrap gap-3">
              {[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    form.wouldRecommend === option.value
                      ? isFacultyTheme
                        ? "border-amber-400 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                        : "border-mint bg-mint/10 text-ink"
                      : "border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  <input
                    checked={form.wouldRecommend === option.value}
                    className="sr-only"
                    name="wouldRecommend"
                    onChange={() => setForm((current) => ({ ...current, wouldRecommend: option.value }))}
                    type="radio"
                    value={option.value}
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {errors.wouldRecommend && <p className="mt-1 text-xs font-medium text-rose-600">{errors.wouldRecommend}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <p className="text-xs text-slate-500">Your response is stored securely for market validation analysis.</p>
            <button className={submitClass} disabled={loading} type="submit">
              <Send size={16} />
              {loading ? "Submitting…" : "Submit Feedback"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
