import { useState } from "react";
import { motion } from "framer-motion";
import { Lightbulb, Download, Copy, CheckCircle, AlertCircle, Loader2, BookOpen, Clock, Target, TrendingUp, Play } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function LearningRecommendations({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    subjects: "",
    skills: "",
    interests: "",
    learningGoals: "",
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

      const payload = {
        subjects: subjects.length > 0 ? subjects : undefined,
        skills: formData.skills.split(",").map(s => s.trim()).filter(s => s),
        interests: formData.interests.split(",").map(s => s.trim()).filter(s => s),
        learningGoals: formData.learningGoals.split(",").map(s => s.trim()).filter(s => s),
      };

      const response = await runAiTool("learning-recommendations", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate recommendations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Learning recommendations copied to clipboard!");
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
    doc.text("LEARNING RECOMMENDATIONS", margin, y);
    y += 15;

    // Next Best Action
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Next Best Action", margin, y);
    y += 10;
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(result.nextBestAction, margin, y);
    y += 15;

    // Recommendations
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("RECOMMENDATIONS", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.recommendations?.forEach((rec, index) => {
      if (y + lineHeight * 3 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${rec.title}`, margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.text(`Type: ${rec.type} | Priority: ${rec.priority} | Time: ${rec.estimatedTime}`, margin, y);
      y += lineHeight;
      doc.text(`Platform: ${rec.platform} | Reason: ${rec.reason}`, margin, y);
      y += lineHeight + 2;
    });

    // Study Schedule
    if (result.studySchedule?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("STUDY SCHEDULE", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.studySchedule.forEach((schedule, index) => {
        if (y + lineHeight * 3 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`${schedule.day}:`, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        doc.text(`Tasks: ${schedule.tasks.join(", ")}`, margin, y);
        y += lineHeight;
        doc.text(`Duration: ${schedule.duration}`, margin, y);
        y += lineHeight + 2;
      });
    }

    doc.save(`learning-recommendations.pdf`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "High": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "Medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "Low": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "Video": return Play;
      case "Quiz": return Target;
      case "Project": return TrendingUp;
      case "Article": return BookOpen;
      case "Course": return Lightbulb;
      default: return BookOpen;
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Learning Recommendations</p>
        <h1 className="mt-2 text-4xl font-bold">Personalized Learning</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Get AI-powered learning recommendations tailored to your skills, interests, and learning goals.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Get Recommendations</h2>
        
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
              Skills (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Python, React, SQL, Machine Learning"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Interests (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.interests}
              onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="AI, Web Development, Data Science"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Learning Goals (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.learningGoals}
              onChange={(e) => setFormData({ ...formData, learningGoals: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Get internship, Learn new skill, Improve grades"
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
                Generating Recommendations...
              </>
            ) : (
              <>
                <Lightbulb size={18} />
                Get Recommendations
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Learning Recommendations</h2>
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

            {result.nextBestAction && (
              <div className="mb-6 rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2">
                  <Target className="text-green-600 dark:text-green-400" size={20} />
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Next Best Action</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{result.nextBestAction}</p>
                  </div>
                </div>
              </div>
            )}

            {result.recommendations?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommendations</h3>
                <div className="space-y-4">
                  {result.recommendations.map((rec, index) => {
                    const Icon = getTypeIcon(rec.type);
                    return (
                      <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                              <Icon size={16} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{rec.title}</p>
                              <p className="text-sm text-slate-600 dark:text-slate-400">{rec.type}</p>
                            </div>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-sm font-bold ${getPriorityColor(rec.priority)}`}>
                            {rec.priority}
                          </span>
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm text-slate-600 dark:text-slate-400">{rec.reason}</p>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                          <div className="flex items-center gap-1">
                            <Clock size={14} />
                            <span>{rec.estimatedTime}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <BookOpen size={14} />
                            <span>{rec.platform}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {result.studySchedule?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Study Schedule</h3>
                <div className="space-y-3">
                  {result.studySchedule.map((schedule, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{schedule.day}</p>
                        <span className="text-sm text-slate-600 dark:text-slate-400">{schedule.duration}</span>
                      </div>
                      <ul className="space-y-1">
                        {schedule.tasks?.map((task, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                            <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                            {task}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.skillDevelopment?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Skill Development</h3>
                <div className="space-y-3">
                  {result.skillDevelopment.map((skill, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{skill.skill}</p>
                        <span className="text-sm text-slate-600 dark:text-slate-400">{skill.timeline}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {skill.resources?.map((resource, i) => (
                          <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {resource}
                          </span>
                        ))}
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
