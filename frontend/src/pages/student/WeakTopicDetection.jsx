import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Download, Copy, CheckCircle, AlertCircle, Loader2, BookOpen, Clock, TrendingUp, Target } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function WeakTopicDetection({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    department: "CSE",
    subjects: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const departments = ["CSE", "ECE", "EEE", "Mechanical", "Civil", "IT", "Data Science"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.department) {
      setError("Please select a department.");
      return;
    }

    setLoading(true);
    try {
      const subjects = formData.subjects.split(",").map(s => {
        const [name, mastery] = s.trim().split(":");
        return { name: name?.trim(), mastery: parseInt(mastery?.trim()) || 50 };
      }).filter(s => s.name);

      const payload = {
        department: formData.department,
        subjects: subjects.length > 0 ? subjects : undefined,
      };

      const response = await runAiTool("weak-topic-detection", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to detect weak topics. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Weak topic analysis copied to clipboard!");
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
    doc.text("WEAK TOPIC ANALYSIS", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Estimated Hours: ${result.estimatedHours}`, margin, y);
    y += 15;

    // Weak Topics
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("WEAK TOPICS", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.weakTopics?.forEach((topic, index) => {
      if (y + lineHeight * 3 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${topic.topic} (${topic.mastery}%)`, margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.text(`Priority: ${topic.priority} | Time: ${topic.estimatedTime}`, margin, y);
      y += lineHeight;
      doc.text(`Action: ${topic.action}`, margin, y);
      y += lineHeight + 2;
    });

    // Revision Order
    if (result.revisionOrder?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("REVISION ORDER", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.revisionOrder.forEach((topic, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${topic}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`weak-topic-analysis.pdf`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "Medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "Low": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  const getMasteryColor = (mastery) => {
    if (mastery >= 80) return "text-green-600 dark:text-green-400";
    if (mastery >= 60) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Weak Topic Detection</p>
        <h1 className="mt-2 text-4xl font-bold">Identify Weak Topics</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Detect weak topics in your subjects with AI analysis and get personalized study plans to improve your mastery.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Analyze Your Topics</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Department *
            </label>
            <select
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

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
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Format: SubjectName:MasteryPercentage</p>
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
                Analyzing Topics...
              </>
            ) : (
              <>
                <AlertTriangle size={18} />
                Detect Weak Topics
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Weak Topic Analysis</h2>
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

            <div className="mb-6 rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
              <div className="flex items-center gap-2">
                <Clock className="text-purple-600 dark:text-purple-400" size={20} />
                <div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Estimated Study Time</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.estimatedHours} hours</p>
                </div>
              </div>
            </div>

            {result.weakTopics?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Weak Topics</h3>
                <div className="space-y-4">
                  {result.weakTopics.map((topic, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="text-amber-600 dark:text-amber-400" size={20} />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{topic.topic}</p>
                            <p className={`text-sm ${getMasteryColor(topic.mastery)}`}>Mastery: {topic.mastery}%</p>
                          </div>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-sm font-bold ${getPriorityColor(topic.priority)}`}>
                          {topic.priority} Priority
                        </span>
                      </div>
                      
                      <div className="mb-3">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Action</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{topic.action}</p>
                      </div>

                      {topic.estimatedTime && (
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-3">
                          <Clock size={14} />
                          <span>Estimated time: {topic.estimatedTime}</span>
                        </div>
                      )}

                      {topic.resources?.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Resources</p>
                          <div className="flex flex-wrap gap-2">
                            {topic.resources.map((resource, i) => (
                              <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                {resource}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.revisionOrder?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommended Revision Order</h3>
                <div className="space-y-2">
                  {result.revisionOrder.map((topic, index) => (
                    <div key={index} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                        {index + 1}
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{topic}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.studyPlan?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Study Plan</h3>
                <div className="space-y-4">
                  {result.studyPlan.map((plan, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-3">
                        <Target className="text-purple-600 dark:text-purple-400" size={18} />
                        <p className="font-semibold text-slate-900 dark:text-white">{plan.week}</p>
                      </div>
                      
                      {plan.topics?.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Topics</p>
                          <div className="flex flex-wrap gap-2">
                            {plan.topics.map((topic, i) => (
                              <span key={i} className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {plan.tasks?.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tasks</p>
                          <ul className="space-y-1">
                            {plan.tasks.map((task, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                                {task}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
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
