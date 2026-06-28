import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Copy, CheckCircle, AlertCircle, Loader2, Target, TrendingUp, AlertTriangle, Lightbulb, BarChart3 } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function ATSScore({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    resume: "",
    targetRole: "Software Developer",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const targetRoles = ["Software Developer", "Data Scientist", "AI Engineer", "Full-Stack Developer", "DevOps Engineer", "Product Manager"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.resume) {
      setError("Please paste your resume text.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        resume: formData.resume,
        targetRole: formData.targetRole,
      };

      const response = await runAiTool("ats-score", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to calculate ATS score. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("ATS score report copied to clipboard!");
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
    doc.text("ATS SCORE REPORT", margin, y);
    y += 15;

    // Score
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`ATS Score: ${result.atsScore}/100`, margin, y);
    y += lineHeight;
    doc.text(`Grade: ${result.grade}`, margin, y);
    y += 15;

    // Score Breakdown
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("SCORE BREAKDOWN", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    if (result.scoreBreakdown) {
      doc.text(`Formatting: ${result.scoreBreakdown.formatting}/20`, margin, y);
      y += lineHeight;
      doc.text(`Keywords: ${result.scoreBreakdown.keywords}/30`, margin, y);
      y += lineHeight;
      doc.text(`Skills: ${result.scoreBreakdown.skills}/25`, margin, y);
      y += lineHeight;
      doc.text(`Experience: ${result.scoreBreakdown.experience}/25`, margin, y);
    }
    y += 10;

    // Strengths
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("RESUME STRENGTHS", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.resumeStrengths?.forEach(strength => {
      if (y + lineHeight > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.text(`- ${strength}`, margin, y);
      y += lineHeight;
    });

    // Missing Keywords
    if (result.missingKeywords?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("MISSING KEYWORDS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.missingKeywords.forEach(keyword => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`- ${keyword}`, margin, y);
        y += lineHeight;
      });
    }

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
      result.recommendations.forEach(rec => {
        if (y + lineHeight * 2 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${rec.category}: ${rec.suggestion}`, margin, y);
        y += lineHeight;
        doc.text(`Impact: ${rec.impact}`, margin, y);
        y += lineHeight + 2;
      });
    }

    doc.save(`ats-score-report.pdf`);
  };

  const getScoreColor = (score) => {
    if (score >= 85) return "text-green-600 dark:text-green-400";
    if (score >= 70) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreBg = (score) => {
    if (score >= 85) return "bg-green-100 dark:bg-green-900/30";
    if (score >= 70) return "bg-amber-100 dark:bg-amber-900/30";
    return "bg-red-100 dark:bg-red-900/30";
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case "Excellent": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "Good": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      default: return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    }
  };

  const getImpactColor = (impact) => {
    switch (impact) {
      case "high": return "text-red-600 dark:text-red-400";
      case "medium": return "text-amber-600 dark:text-amber-400";
      case "low": return "text-green-600 dark:text-green-400";
      default: return "text-slate-600 dark:text-slate-400";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI ATS Score Calculator</p>
        <h1 className="mt-2 text-4xl font-bold">ATS Compatibility Score</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Calculate your resume's ATS compatibility score with detailed breakdown, keyword analysis, and improvement recommendations.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Calculate ATS Score</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Target Role
            </label>
            <select
              value={formData.targetRole}
              onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              {targetRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Resume Text *
            </label>
            <textarea
              required
              value={formData.resume}
              onChange={(e) => setFormData({ ...formData, resume: e.target.value })}
              rows={10}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Paste your resume text here..."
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
                Calculating ATS Score...
              </>
            ) : (
              <>
                <Target size={18} />
                Calculate ATS Score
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">ATS Score Results</h2>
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

            <div className="mb-6">
              <div className={`rounded-2xl ${getScoreBg(result.atsScore)} p-8 text-center`}>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">ATS Compatibility Score</p>
                <p className={`text-6xl font-bold ${getScoreColor(result.atsScore)}`}>{result.atsScore}/100</p>
                <span className={`mt-3 inline-block rounded-full px-4 py-1 text-sm font-bold ${getGradeColor(result.grade)}`}>
                  {result.grade}
                </span>
              </div>
            </div>

            {result.scoreBreakdown && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Score Breakdown</h3>
                <div className="grid gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Formatting</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.scoreBreakdown.formatting}/20</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Keywords</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.scoreBreakdown.keywords}/30</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Skills</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.scoreBreakdown.skills}/25</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Experience</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{result.scoreBreakdown.experience}/25</p>
                  </div>
                </div>
              </div>
            )}

            {result.resumeStrengths?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Resume Strengths</h3>
                <div className="space-y-3">
                  {result.resumeStrengths.map((strength, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/30 dark:bg-green-950/30">
                      <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{strength}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.missingKeywords?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Missing Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {result.missingKeywords.map((keyword, index) => (
                    <span key={index} className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.quickWins?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Wins</h3>
                <div className="space-y-3">
                  {result.quickWins.map((win, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-950/30">
                      <TrendingUp className="mt-0.5 text-amber-600 dark:text-amber-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{win}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.recommendations?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommendations</h3>
                <div className="space-y-3">
                  {result.recommendations.map((rec, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Lightbulb className="text-amber-600 dark:text-amber-400" size={18} />
                          <span className="font-semibold text-slate-900 dark:text-white capitalize">{rec.category}</span>
                        </div>
                        <span className={`text-sm font-medium ${getImpactColor(rec.impact)}`}>
                          {rec.impact} impact
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{rec.suggestion}</p>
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
