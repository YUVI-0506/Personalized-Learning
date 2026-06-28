import { useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, Download, Copy, CheckCircle, AlertCircle, Loader2, Target, AlertTriangle, Lightbulb, BarChart3, Award } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function ProgressPrediction({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    subjects: "",
    skills: "",
    studyHours: "",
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
        studyHours: formData.studyHours ? parseFloat(formData.studyHours) : undefined,
      };

      const response = await runAiTool("progress-prediction", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to predict progress. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Progress prediction copied to clipboard!");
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
    doc.text("PROGRESS PREDICTION REPORT", margin, y);
    y += 15;

    // Predictions
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("PREDICTIONS", margin, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Predicted Exam Score: ${result.predictedExamScore}/100`, margin, y);
    y += lineHeight;
    doc.text(`Predicted Semester GPA: ${result.predictedSemesterGpa}/10`, margin, y);
    y += lineHeight;
    doc.text(`Placement Probability: ${result.placementProbability}%`, margin, y);
    y += lineHeight;
    doc.text(`Placement Readiness: ${result.placementReadiness}`, margin, y);
    y += lineHeight;
    doc.text(`Confidence Score: ${result.confidenceScore}/100`, margin, y);
    y += 15;

    // Skill Growth
    if (result.skillGrowth?.length) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("SKILL GROWTH", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.skillGrowth.forEach((growth, index) => {
        if (y + lineHeight * 3 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`${index + 1}. ${growth.skill}`, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        doc.text(`${growth.currentLevel} → ${growth.predictedLevel} (${growth.growthRate})`, margin, y);
        y += lineHeight + 2;
      });
    }

    // Risk Factors
    if (result.riskFactors?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("RISK FACTORS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.riskFactors.forEach((risk, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${risk}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`progress-prediction.pdf`);
  };

  const getReadinessColor = (readiness) => {
    switch (readiness) {
      case "High": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "Medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "Low": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Progress Prediction</p>
        <h1 className="mt-2 text-4xl font-bold">Predict Your Progress</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Get AI-powered predictions for your exam performance, placement readiness, and skill growth based on your current progress.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Predictions</h2>
        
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
              Daily Study Hours (optional)
            </label>
            <input
              type="number"
              value={formData.studyHours}
              onChange={(e) => setFormData({ ...formData, studyHours: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="4"
              step="0.5"
              min="0"
              max="24"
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
                Predicting Progress...
              </>
            ) : (
              <>
                <TrendingUp size={18} />
                Predict Progress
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Progress Prediction</h2>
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

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
              <div className="rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Predicted Exam Score</p>
                <p className={`text-3xl font-bold ${getScoreColor(result.predictedExamScore)}`}>{result.predictedExamScore}/100</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Predicted Semester GPA</p>
                <p className={`text-3xl font-bold ${getScoreColor(result.predictedSemesterGpa * 10)}`}>{result.predictedSemesterGpa}/10</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Placement Probability</p>
                <p className={`text-3xl font-bold ${getScoreColor(result.placementProbability)}`}>{result.placementProbability}%</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 mb-6">
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Placement Readiness</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{result.placementReadiness}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${getReadinessColor(result.placementReadiness)}`}>
                    {result.placementReadiness}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confidence Score</p>
                    <p className={`text-lg font-bold ${getScoreColor(result.confidenceScore)}`}>{result.confidenceScore}/100</p>
                  </div>
                  <Award className={`w-8 h-8 ${getScoreColor(result.confidenceScore)}`} />
                </div>
              </div>
            </div>

            {result.skillGrowth?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Skill Growth Prediction</h3>
                <div className="space-y-3">
                  {result.skillGrowth.map((growth, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{growth.skill}</p>
                        <span className="text-sm font-bold text-green-600 dark:text-green-400">{growth.growthRate}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{growth.currentLevel}</span>
                        <TrendingUp size={16} className="text-purple-600 dark:text-purple-400" />
                        <span className="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">{growth.predictedLevel}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.riskFactors?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Risk Factors</h3>
                <div className="space-y-3">
                  {result.riskFactors.map((risk, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/30">
                      <AlertTriangle className="mt-0.5 text-red-600 dark:text-red-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{risk}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.improvementSuggestions?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Improvement Suggestions</h3>
                  <div className="space-y-2">
                    {result.improvementSuggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 dark:border-green-900/30 dark:bg-green-950/30">
                        <Lightbulb className="mt-0.5 text-green-600 dark:text-green-400" size={16} />
                        <p className="text-sm text-slate-700 dark:text-slate-300">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.focusAreas?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Focus Areas</h3>
                  <div className="space-y-2">
                    {result.focusAreas.map((area, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold text-slate-900 dark:text-white">{area.area}</p>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${getReadinessColor(area.priority)}`}>
                            {area.priority}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{area.action}</p>
                      </div>
                    ))}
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
