import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Target, CheckCircle, AlertCircle, Loader2, Download, Copy, FileText, Calendar, TrendingUp, Lightbulb } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function ExamPreparation({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    exam: "",
    daysLeft: 14,
    subjects: "",
    weakTopics: "",
    hoursAvailable: 8,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedDay, setSelectedDay] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.exam || !formData.subjects) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        exam: formData.exam,
        daysLeft: parseInt(formData.daysLeft),
        subjects: formData.subjects.split(",").map(s => s.trim()).filter(s => s),
        weakTopics: formData.weakTopics.split(",").map(s => s.trim()).filter(s => s),
        hoursAvailable: parseInt(formData.hoursAvailable),
      };

      const response = await runAiTool("exam-prep", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate exam preparation plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Exam preparation plan copied to clipboard!");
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
    doc.text("EXAM PREPARATION PLAN", margin, y);
    y += 15;

    // Exam Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Exam: ${result.exam}`, margin, y);
    y += lineHeight;
    doc.text(`Days Left: ${result.daysLeft}`, margin, y);
    y += lineHeight;
    doc.text(`Available Hours: ${result.hoursAvailable}/day`, margin, y);
    y += 15;

    // Strategy
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("STRATEGY", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.strategy?.forEach((phase, index) => {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${phase.phase} (Days ${phase.days})`, margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.text(`Focus: ${phase.focus}`, margin, y);
      y += lineHeight;
      doc.text(`Activities: ${phase.activities?.join(", ") || "N/A"}`, margin, y);
      y += lineHeight + 3;
    });

    // Daily Plan
    if (result.dailyPlan?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("DAILY PLAN", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.dailyPlan.forEach((day, index) => {
        if (y + 20 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`${day.day} (${day.date})`, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        doc.text(`Topics: ${day.topics?.join(", ") || "N/A"}`, margin, y);
        y += lineHeight;
        doc.text(`Duration: ${day.hours} hours`, margin, y);
        y += lineHeight;
        doc.text(`Priority: ${day.priority}`, margin, y);
        y += lineHeight;
        day.tasks?.forEach(task => {
          if (y + lineHeight > pageHeight) {
            doc.addPage();
            y = margin;
          }
          doc.text(`  - ${task}`, margin + 5, y);
          y += lineHeight;
        });
        y += 3;
      });
    }

    // Important Topics
    if (result.importantTopics?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("IMPORTANT TOPICS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.importantTopics.forEach(topic => {
        if (y + 12 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${topic.topic} - Weightage: ${topic.weightage}, Difficulty: ${topic.difficulty}`, margin, y);
        y += lineHeight;
      });
    }

    // Revision Checklist
    if (result.revisionChecklist?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("REVISION CHECKLIST", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.revisionChecklist.forEach(item => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`- ${item}`, margin, y);
        y += lineHeight;
      });
    }

    // Exam Day Tips
    if (result.examDayTips?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("EXAM DAY TIPS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.examDayTips.forEach(tip => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`- ${tip}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`exam-prep-${formData.exam.replace(/\s+/g, "-")}.pdf`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "low": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Exam Preparation</p>
        <h1 className="mt-2 text-4xl font-bold">Exam Countdown Strategy</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Generate a comprehensive exam preparation plan with daily targets, mock tests, and revision schedule using AI.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Exam Plan</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Exam Name *
              </label>
              <input
                type="text"
                required
                value={formData.exam}
                onChange={(e) => setFormData({ ...formData, exam: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                placeholder="e.g., Semester Final Exam"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Days Left *
              </label>
              <input
                type="number"
                required
                min="1"
                max="90"
                value={formData.daysLeft}
                onChange={(e) => setFormData({ ...formData, daysLeft: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subjects * (comma-separated)
              </label>
              <input
                type="text"
                required
                value={formData.subjects}
                onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                placeholder="e.g., Data Structures, Algorithms, DBMS"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Available Hours Per Day *
              </label>
              <input
                type="number"
                required
                min="1"
                max="16"
                value={formData.hoursAvailable}
                onChange={(e) => setFormData({ ...formData, hoursAvailable: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Weak Topics (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.weakTopics}
              onChange={(e) => setFormData({ ...formData, weakTopics: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., Binary Trees, Dynamic Programming, SQL Joins"
            />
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
                Generating Exam Plan...
              </>
            ) : (
              <>
                <Target size={18} />
                Generate Exam Plan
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Exam Preparation Plan</h2>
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
                  <Calendar className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Exam</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.exam}</p>
              </div>
              <div className="rounded-xl border border-red-500/30 bg-red-50 p-4 dark:bg-red-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-red-600 dark:text-red-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Days Left</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.daysLeft}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="text-blue-600 dark:text-blue-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Hours/Day</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.hoursAvailable}</p>
              </div>
            </div>

            {result.strategy?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Preparation Strategy</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {result.strategy.map((phase, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="text-purple-600 dark:text-purple-400" size={16} />
                        <span className="font-semibold text-slate-900 dark:text-white">{phase.phase}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Days {phase.days}</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">{phase.focus}</p>
                      <div className="flex flex-wrap gap-1">
                        {phase.activities?.map((activity, i) => (
                          <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {activity}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.dailyPlan?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Daily Plan</h3>
                <div className="grid gap-3">
                  {result.dailyPlan.map((day, index) => (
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
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPriorityColor(day.priority)}`}>
                              {day.priority}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {day.topics?.map((topic, i) => (
                              <span key={i} className="rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Clock size={16} />
                          <span>{day.hours}h</span>
                        </div>
                      </div>
                      
                      {selectedDay === index && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800"
                        >
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tasks</p>
                          <ul className="space-y-1">
                            {day.tasks?.map((task, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                                {task}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {result.importantTopics?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Important Topics</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.importantTopics.map((topic, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{topic.topic}</span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                          {topic.weightage}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">Difficulty: {topic.difficulty}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.mockTests?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Mock Tests</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {result.mockTests.map((test, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="text-purple-600 dark:text-purple-400" size={16} />
                        <span className="font-semibold text-slate-900 dark:text-white">{test.name}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{test.duration}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{test.questions} questions</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.revisionChecklist?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Revision Checklist</h3>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <ul className="space-y-2">
                      {result.revisionChecklist.map((item, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                          <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={16} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {result.examDayTips?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Exam Day Tips</h3>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <ul className="space-y-2">
                      {result.examDayTips.map((tip, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                          <Lightbulb className="mt-0.5 text-amber-600 dark:text-amber-400" size={16} />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
