import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, Download, BookOpen, Target, CheckCircle, AlertCircle, Loader2, FileText, Share2, Copy } from "lucide-react";
import jsPDF from "jspdf";
import AiResultView from "../../components/AiResultView.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function StudyPlanner({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    exam: "",
    examDate: "",
    semester: "Semester 5",
    subjects: "",
    hoursAvailable: 4,
    weakTopics: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedDay, setSelectedDay] = useState(null);

  const semesters = ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.exam || !formData.examDate || !formData.subjects) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        exam: formData.exam,
        examDate: formData.examDate,
        semester: formData.semester,
        subjects: formData.subjects.split(",").map(s => s.trim()).filter(s => s),
        hoursAvailable: parseInt(formData.hoursAvailable),
        weakTopics: formData.weakTopics.split(",").map(s => s.trim()).filter(s => s),
      };

      const response = await runAiTool("study-plan", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate study plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Study plan copied to clipboard!");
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
    doc.text("AI STUDY PLAN", margin, y);
    y += 15;

    // Exam Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Exam: ${result.exam}`, margin, y);
    y += lineHeight;
    doc.text(`Exam Date: ${result.examDate}`, margin, y);
    y += lineHeight;
    doc.text(`Semester: ${result.semester}`, margin, y);
    y += lineHeight;
    doc.text(`Subjects: ${result.subjects?.join(", ") || "N/A"}`, margin, y);
    y += lineHeight;
    doc.text(`Weak Topics: ${result.weakTopics?.join(", ") || "None"}`, margin, y);
    y += lineHeight;
    doc.text(`Predicted Hours Needed: ${result.predictedHoursNeeded}`, margin, y);
    y += lineHeight;
    doc.text(`Available Hours: ${result.availableHours}`, margin, y);
    y += 15;

    // Daily Plan
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("DAILY PLAN", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.plan?.forEach((day, index) => {
      if (y + 30 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFont("helvetica", "bold");
      doc.text(`${day.day} (${day.date})`, margin, y);
      y += lineHeight;
      
      doc.setFont("helvetica", "normal");
      doc.text(`Focus: ${day.focus}`, margin, y);
      y += lineHeight;
      doc.text(`Subjects: ${day.subjects?.join(", ") || "N/A"}`, margin, y);
      y += lineHeight;
      doc.text(`Duration: ${day.minutes} minutes`, margin, y);
      y += lineHeight;
      doc.text(`Priority: ${day.priority}`, margin, y);
      y += lineHeight;
      
      doc.text("Tasks:", margin, y);
      y += lineHeight;
      day.tasks?.forEach(task => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`  - ${task}`, margin + 5, y);
        y += lineHeight;
      });
      y += 5;
    });

    // Weekly Goals
    if (result.weeklyGoals?.length) {
      if (y + 20 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("WEEKLY GOALS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.weeklyGoals.forEach(goal => {
        if (y + 15 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`Week ${goal.week}: ${goal.goal}`, margin, y);
        y += lineHeight;
        doc.text(`Topics: ${goal.topics?.join(", ") || "N/A"}`, margin, y);
        y += lineHeight;
      });
    }

    // Revision Schedule
    if (result.revisionSchedule?.length) {
      if (y + 20 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("REVISION SCHEDULE", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.revisionSchedule.forEach(rev => {
        if (y + 12 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`Topic: ${rev.topic}`, margin, y);
        y += lineHeight;
        doc.text(`Date: ${rev.revisionDate}`, margin, y);
        y += lineHeight;
        doc.text(`Method: ${rev.method}`, margin, y);
        y += lineHeight;
      });
    }

    // Study Tips
    if (result.tips?.length) {
      if (y + 20 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("STUDY TIPS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.tips.forEach(tip => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`- ${tip}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`study-plan-${formData.exam.replace(/\s+/g, "-")}.pdf`);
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
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Study Planner</p>
        <h1 className="mt-2 text-4xl font-bold">Personalized Study Schedule</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Generate a comprehensive study plan tailored to your exam, subjects, and available time using AI.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Your Study Plan</h2>
        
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
                Exam Date *
              </label>
              <input
                type="date"
                required
                value={formData.examDate}
                onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Semester
              </label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {semesters.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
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
              Subjects * (comma-separated)
            </label>
            <input
              type="text"
              required
              value={formData.subjects}
              onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., Data Structures, Algorithms, Database Systems"
            />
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
                Generating Study Plan...
              </>
            ) : (
              <>
                <Calendar size={18} />
                Generate Study Plan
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Study Plan</h2>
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

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
              <div className="rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Exam</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.exam}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{result.examDate}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-blue-600 dark:text-blue-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Hours Needed</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.predictedHoursNeeded}h</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{result.availableHours}h available/day</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="text-green-600 dark:text-green-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Subjects</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.subjects?.length || 0}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{result.semester}</p>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="text-amber-600 dark:text-amber-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Weak Topics</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.weakTopics?.length || 0}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Focus areas</p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Daily Schedule</h3>
              <div className="grid gap-3">
                {result.plan?.map((day, index) => (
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
                        <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">{day.focus}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Clock size={16} />
                        <span>{day.minutes} min</span>
                      </div>
                    </div>
                    
                    {selectedDay === index && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800"
                      >
                        <div className="mb-3">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Subjects</p>
                          <div className="flex flex-wrap gap-1">
                            {day.subjects?.map((subject, i) => (
                              <span key={i} className="rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                {subject}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tasks</p>
                          <ul className="space-y-1">
                            {day.tasks?.map((task, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                                {task}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            {result.weeklyGoals?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Weekly Goals</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.weeklyGoals.map((goal, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="text-purple-600 dark:text-purple-400" size={16} />
                        <span className="font-semibold text-slate-900 dark:text-white">Week {goal.week}</span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">{goal.goal}</p>
                      <div className="flex flex-wrap gap-1">
                        {goal.topics?.map((topic, i) => (
                          <span key={i} className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.revisionSchedule?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Revision Schedule</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {result.revisionSchedule.map((rev, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="text-green-600 dark:text-green-400" size={16} />
                        <span className="font-semibold text-slate-900 dark:text-white">{rev.topic}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{rev.revisionDate}</p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{rev.method}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.tips?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Study Tips</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <ul className="space-y-2">
                    {result.tips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={16} />
                        {tip}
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
