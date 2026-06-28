import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Copy, CheckCircle, AlertCircle, Loader2, Upload, Target, TrendingUp, AlertTriangle, Lightbulb } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function ResumeAnalyzer({ runAiTool, user, darkMode }) {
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

      const response = await runAiTool("resume-analyzer", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to analyze resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Resume analysis copied to clipboard!");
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
    doc.text("RESUME ANALYSIS REPORT", margin, y);
    y += 15;

    // ATS Score
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`ATS Score: ${result.atsScore}/100`, margin, y);
    y += 15;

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

    // Action Plan
    if (result.actionPlan?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("ACTION PLAN", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.actionPlan.forEach((action, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${action}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`resume-analysis.pdf`);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-amber-600 dark:text-amber-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreBg = (score) => {
    if (score >= 80) return "bg-green-100 dark:bg-green-900/30";
    if (score >= 60) return "bg-amber-100 dark:bg-amber-900/30";
    return "bg-red-100 dark:bg-red-900/30";
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Resume Analyzer</p>
        <h1 className="mt-2 text-4xl font-bold">ATS Score & Feedback</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Analyze your resume with AI to get ATS compatibility score, identify missing keywords, and receive actionable improvement suggestions.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Analyze Your Resume</h2>
        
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
                Analyzing Resume...
              </>
            ) : (
              <>
                <FileText size={18} />
                Analyze Resume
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Resume Analysis Results</h2>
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
              </div>
            </div>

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

            {result.improvedSummary && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Improved Summary</h3>
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/30 dark:bg-blue-950/30">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{result.improvedSummary}</p>
                </div>
              </div>
            )}

            {result.skillsAnalysis && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Skills Analysis</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Technical Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {result.skillsAnalysis.technicalSkills?.map((skill, i) => (
                        <span key={i} className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Soft Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {result.skillsAnalysis.softSkills?.map((skill, i) => (
                        <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Missing Skills</p>
                    <div className="flex flex-wrap gap-1">
                      {result.skillsAnalysis.missingSkills?.map((skill, i) => (
                        <span key={i} className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700 dark:bg-red-900/30 dark:text-red-400">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {result.experienceAnalysis && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Experience Analysis</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 mb-2">
                    {result.experienceAnalysis.hasRelevantExperience ? (
                      <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
                    ) : (
                      <AlertTriangle className="text-amber-600 dark:text-amber-400" size={20} />
                    )}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {result.experienceAnalysis.experienceQuality}
                    </span>
                  </div>
                  {result.experienceAnalysis.suggestions?.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {result.experienceAnalysis.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Lightbulb className="mt-0.5 text-amber-600 dark:text-amber-400" size={14} />
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {result.actionPlan?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Action Plan</h3>
                <div className="space-y-3">
                  {result.actionPlan.map((action, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                        {index + 1}
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300">{action}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.formattingFeedback && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Formatting Feedback</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                    <span className="font-medium">Overall Format:</span> {result.formattingFeedback.overallFormat}
                  </p>
                  {result.formattingFeedback.suggestions?.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {result.formattingFeedback.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Lightbulb className="mt-0.5 text-amber-600 dark:text-amber-400" size={14} />
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
