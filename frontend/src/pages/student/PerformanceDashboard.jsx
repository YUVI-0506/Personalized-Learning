import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Download, Copy, CheckCircle, AlertCircle, Loader2, TrendingUp, Award, Clock, BookOpen, Target, Flame } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function PerformanceDashboard({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    subjects: "",
    quizScores: "",
    attendance: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    setLoading(true);
    try {
      const subjects = formData.subjects.split(",").map(s => {
        const [name, mastery] = s.trim().split(":");
        return { name: name?.trim(), mastery: parseInt(mastery?.trim()) || 50 };
      }).filter(s => s.name);

      const quizScores = formData.quizScores.split(",").map(s => {
        const [topic, score] = s.trim().split(":");
        return { topic: topic?.trim(), score: parseInt(score?.trim()) || 0 };
      }).filter(s => s.topic);

      const payload = {
        subjects: subjects.length > 0 ? subjects : undefined,
        quizScores: quizScores.length > 0 ? quizScores : undefined,
        attendance: formData.attendance ? parseFloat(formData.attendance) : undefined,
      };

      const response = await runAiTool("performance-dashboard", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate dashboard. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Performance dashboard copied to clipboard!");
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
    doc.text("PERFORMANCE DASHBOARD", margin, y);
    y += 15;

    // Overview
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("OVERVIEW", margin, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Subjects Tracked: ${result.overview.subjectsTracked}`, margin, y);
    y += lineHeight;
    doc.text(`Average Mastery: ${result.overview.averageMastery}%`, margin, y);
    y += lineHeight;
    doc.text(`Study Minutes Today: ${result.overview.studyMinutesToday}`, margin, y);
    y += lineHeight;
    doc.text(`Streak Days: ${result.overview.streakDays}`, margin, y);
    y += lineHeight;
    doc.text(`Attendance Rate: ${result.overview.attendanceRate}%`, margin, y);
    y += 15;

    // Insights
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("INSIGHTS", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.insights?.forEach((insight, index) => {
      if (y + lineHeight > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.text(`${index + 1}. ${insight}`, margin, y);
      y += lineHeight;
    });

    // Recommendations
    if (result.recommendations?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("RECOMMENDATIONS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.recommendations.forEach((rec, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${rec}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`performance-dashboard.pdf`);
  };

  const getMasteryColor = (value) => {
    if (value >= 80) return "bg-green-500";
    if (value >= 60) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Performance Dashboard</p>
        <h1 className="mt-2 text-4xl font-bold">Your Analytics</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Comprehensive performance analytics with subject mastery, quiz statistics, attendance insights, and personalized recommendations.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Dashboard</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Subjects with Mastery (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.subjects}
              onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Operating Systems:62, Machine Learning:71, DBMS:78"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Quiz Scores (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.quizScores}
              onChange={(e) => setFormData({ ...formData, quizScores: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Python:75, Data Structures:82, Algorithms:78"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Attendance Rate (optional)
            </label>
            <input
              type="number"
              value={formData.attendance}
              onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="85"
              min="0"
              max="100"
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
                Generating Dashboard...
              </>
            ) : (
              <>
                <BarChart3 size={18} />
                Generate Dashboard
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Performance Dashboard</h2>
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
                  Download PDF
                </button>
              </div>
            </div>

            {/* Overview Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-6">
              <div className="rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Subjects</span>
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.overview.subjectsTracked}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="text-blue-600 dark:text-blue-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Avg Mastery</span>
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.overview.averageMastery}%</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-green-600 dark:text-green-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Study Time</span>
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.overview.studyMinutesToday}m</p>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="text-amber-600 dark:text-amber-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Streak</span>
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.overview.streakDays} days</p>
              </div>
              <div className="rounded-xl border border-pink-500/30 bg-pink-50 p-4 dark:bg-pink-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="text-pink-600 dark:text-pink-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Attendance</span>
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.overview.attendanceRate}%</p>
              </div>
            </div>

            {/* Mastery by Subject Chart */}
            {result.charts?.masteryBySubject?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Mastery by Subject</h3>
                <div className="space-y-3">
                  {result.charts.masteryBySubject.map((subject, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{subject.label}</p>
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{subject.value}%</p>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${getMasteryColor(subject.value)} transition-all duration-500`}
                          style={{ width: `${subject.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weekly Activity */}
            {result.charts?.weeklyActivity?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Weekly Activity</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-end justify-between gap-2 h-32">
                    {result.charts.weeklyActivity.map((week, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div
                          className="w-full bg-purple-500 rounded-t transition-all duration-500"
                          style={{ height: `${week.value}%` }}
                        />
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">{week.week}</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{week.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quiz Performance */}
            {result.charts?.quizPerformance?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quiz Performance</h3>
                <div className="space-y-3">
                  {result.charts.quizPerformance.map((quiz, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-600 dark:text-slate-400">{quiz.date}</p>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">{quiz.score}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Insights */}
              {result.insights?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Insights</h3>
                  <div className="space-y-2">
                    {result.insights.map((insight, index) => (
                      <div key={index} className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/30 dark:bg-blue-950/30">
                        <TrendingUp className="mt-0.5 text-blue-600 dark:text-blue-400" size={16} />
                        <p className="text-sm text-slate-700 dark:text-slate-300">{insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {result.recommendations?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommendations</h3>
                  <div className="space-y-2">
                    {result.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 dark:border-green-900/30 dark:bg-green-950/30">
                        <Target className="mt-0.5 text-green-600 dark:text-green-400" size={16} />
                        <p className="text-sm text-slate-700 dark:text-slate-300">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Achievements */}
            {result.achievements?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Achievements</h3>
                <div className="flex flex-wrap gap-3">
                  {result.achievements.map((achievement, index) => (
                    <div key={index} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/30 dark:bg-amber-950/30">
                      <div className="flex items-center gap-2">
                        <Award className="text-amber-600 dark:text-amber-400" size={20} />
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{achievement.title}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">{achievement.date}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
