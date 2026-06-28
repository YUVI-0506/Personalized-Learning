import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, CheckCircle, AlertCircle, Loader2, Download, Copy, Calendar, BookOpen, TrendingUp, Lightbulb, RefreshCw } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function RevisionPlanner({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    topics: "",
    difficulty: "Medium",
    daysAvailable: 7,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedDay, setSelectedDay] = useState(null);

  const difficultyLevels = ["Easy", "Medium", "Hard"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.topics) {
      setError("Please enter topics to revise.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        topics: formData.topics.split(",").map(s => s.trim()).filter(s => s),
        difficulty: formData.difficulty,
        daysAvailable: parseInt(formData.daysAvailable),
      };

      const response = await runAiTool("revision-planner", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate revision planner. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Revision planner copied to clipboard!");
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    
    const doc = new jsPDF();
    let y = 20;
    const lineHeight = 7;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;

    // Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("SMART REVISION PLANNER", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Topics: ${result.topics?.join(", ") || "N/A"}`, margin, y);
    y += lineHeight;
    doc.text(`Difficulty: ${result.difficulty}`, margin, y);
    y += lineHeight;
    doc.text(`Days Available: ${result.daysAvailable}`, margin, y);
    y += 15;

    // Schedule
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("REVISION SCHEDULE", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.schedule?.forEach((day, index) => {
      if (y + 30 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${day.day} (${day.date})`, margin, y);
      y += lineHeight;
      day.slots?.forEach(slot => {
        doc.setFont("helvetica", "normal");
        doc.text(`  ${slot.slot} (${slot.time}) - ${slot.topic}`, margin, y);
        y += lineHeight;
        doc.text(`    Method: ${slot.method}`, margin, y);
        y += lineHeight;
        slot.activities?.forEach(activity => {
          doc.text(`    - ${activity}`, margin + 5, y);
          y += lineHeight;
        });
      });
      y += 5;
    });

    // Spaced Repetition
    if (result.spacedRepetition?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("SPACED REPETITION", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.spacedRepetition.forEach(rev => {
        if (y + 12 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${rev.topic}: ${rev.reviewIntervals?.join(", ")}`, margin, y);
        y += lineHeight;
        doc.text(`Method: ${rev.method}`, margin, y);
        y += lineHeight + 2;
      });
    }

    // Revision Techniques
    if (result.revisionTechniques?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("REVISION TECHNIQUES", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.revisionTechniques.forEach(tech => {
        if (y + 15 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(tech.technique, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        doc.text(tech.description, margin, y);
        y += lineHeight;
        doc.text(`Best for: ${tech.bestFor}`, margin, y);
        y += lineHeight + 3;
      });
    }

    doc.save(`revision-planner.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Smart Revision Planner</p>
        <h1 className="mt-2 text-4xl font-bold">Spaced Repetition Strategy</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Generate a smart revision planner with spaced repetition, daily schedules, and effective revision techniques using AI.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Revision Plan</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Topics to Revise * (comma-separated)
            </label>
            <input
              type="text"
              required
              value={formData.topics}
              onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., Data Structures, Algorithms, DBMS"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Difficulty Level
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {difficultyLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Days Available *
              </label>
              <input
                type="number"
                required
                min="1"
                max="30"
                value={formData.daysAvailable}
                onChange={(e) => setFormData({ ...formData, daysAvailable: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-900/20 dark:text-red-400">
              <AlertCircle className="inline mr-2" size={16} />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-6 py-3 text-sm font-medium text-white hover:from-purple-500 hover:to-violet-500 transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Generating Revision Plan...
              </>
            ) : (
              <>
                <RefreshCw size={18} />
                Generate Revision Plan
              </>
            )}
          </button>
        </form>
      </motion.div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Revision Plan</h2>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-2"
                  type="button"
                >
                  <Copy size={16} />
                  Copy
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-2"
                  type="button"
                >
                  <Download size={16} />
                  Download
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 mb-6">
              <div className="rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Topics</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.topics?.length || 0}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="text-blue-600 dark:text-blue-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Difficulty</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.difficulty}</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="text-green-600 dark:text-green-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Days</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.daysAvailable}</p>
              </div>
            </div>

            {result.schedule?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Daily Schedule</h3>
                <div className="grid gap-3">
                  {result.schedule.map((day, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`rounded-xl border p-4 cursor-pointer transition ${
                        selectedDay === index
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30"
                          : "border-slate-200 bg-white hover:border-purple-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-700"
                      }`}
                      onClick={() => setSelectedDay(selectedDay === index ? null : index)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Calendar className="text-purple-600 dark:text-purple-400" size={16} />
                            <span className="font-semibold text-slate-900 dark:text-white">{day.day}</span>
                            <span className="text-sm text-slate-600 dark:text-slate-400">({day.date})</span>
                          </div>
                        </div>
                      </div>
                      
                      {selectedDay === index && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
                        >
                          {day.slots?.map((slot, slotIndex) => (
                            <div key={slotIndex} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-semibold text-slate-900 dark:text-white">{slot.slot}</span>
                                <span className="text-sm text-slate-600 dark:text-slate-400">{slot.time}</span>
                              </div>
                              <p className="text-sm text-slate-700 dark:text-slate-300 mb-1">
                                <span className="font-medium">Topic:</span> {slot.topic}
                              </p>
                              <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                                <span className="font-medium">Method:</span> {slot.method}
                              </p>
                              <div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Activities:</p>
                                <ul className="space-y-1">
                                  {slot.activities?.map((activity, actIndex) => (
                                    <li key={actIndex} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                      <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                                      {activity}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.spacedRepetition?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Spaced Repetition</h3>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <ul className="space-y-3">
                      {result.spacedRepetition.map((rev, index) => (
                        <li key={index} className="border-b border-slate-200 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                          <p className="font-semibold text-slate-900 dark:text-white">{rev.topic}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                            Review: {rev.reviewIntervals?.join(", ")}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Method: {rev.method}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {result.revisionTechniques?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Revision Techniques</h3>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <ul className="space-y-3">
                      {result.revisionTechniques.map((tech, index) => (
                        <li key={index} className="border-b border-slate-200 dark:border-slate-800 pb-3 last:border-0 last:pb-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Lightbulb className="text-amber-600 dark:text-amber-400" size={16} />
                            <span className="font-semibold text-slate-900 dark:text-white">{tech.technique}</span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{tech.description}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-500">Best for: {tech.bestFor}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {result.dailyChecklist?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Daily Checklist</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <ul className="space-y-2">
                    {result.dailyChecklist.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
