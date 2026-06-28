import { useState } from "react";
import { motion } from "framer-motion";
import { Code, Download, Copy, CheckCircle, AlertCircle, Loader2, AlertTriangle, Lightbulb, Shield, Zap } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function CodingAssistant({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    code: "",
    language: "Python",
    description: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const languages = ["Python", "JavaScript", "Java", "C++", "Go", "Rust", "TypeScript", "SQL"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.code) {
      setError("Please enter your code.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        code: formData.code,
        language: formData.language,
        description: formData.description,
      };

      const response = await runAiTool("coding-assistant", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to review code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Code review copied to clipboard!");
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
    doc.text("CODE REVIEW REPORT", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Language: ${result.language}`, margin, y);
    y += lineHeight;
    doc.text(`Complexity: ${result.complexity}`, margin, y);
    y += lineHeight;
    doc.text(`Quality Score: ${result.qualityScore}/100`, margin, y);
    y += 15;

    // Issues
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("ISSUES", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.issues?.forEach((issue, index) => {
      if (y + lineHeight > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.text(`${index + 1}. ${issue}`, margin, y);
      y += lineHeight;
    });

    // Optimization Suggestions
    if (result.optimizationSuggestions?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("OPTIMIZATION SUGGESTIONS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.optimizationSuggestions.forEach((suggestion, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${suggestion}`, margin, y);
        y += lineHeight;
      });
    }

    // Best Practices
    if (result.bestPractices?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("BEST PRACTICES", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.bestPractices.forEach((practice, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${practice}`, margin, y);
        y += lineHeight;
      });
    }

    // Security Concerns
    if (result.securityConcerns?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("SECURITY CONCERNS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.securityConcerns.forEach((concern, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${concern}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`code-review.pdf`);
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
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Coding Assistant</p>
        <h1 className="mt-2 text-4xl font-bold">Code Review</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Get AI-powered code reviews with quality scores, optimization suggestions, best practices, and security concerns.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Review Your Code</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Programming Language *
              </label>
              <select
                required
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Code Description (optional)
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Brief description of what the code does..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Code *
            </label>
            <textarea
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              rows={15}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-mono focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Paste your code here..."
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
                Reviewing Code...
              </>
            ) : (
              <>
                <Code size={18} />
                Review Code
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Code Review Results</h2>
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

            <div className="grid gap-4 sm:grid-cols-3 mb-6">
              <div className="rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Language</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.language}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Complexity</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.complexity}</p>
              </div>
              <div className={`rounded-xl border p-4 ${getScoreBg(result.qualityScore)}`}>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Quality Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(result.qualityScore)}`}>{result.qualityScore}/100</p>
              </div>
            </div>

            {result.issues?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Issues Found</h3>
                <div className="space-y-3">
                  {result.issues.map((issue, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/30">
                      <AlertTriangle className="mt-0.5 text-red-600 dark:text-red-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{issue}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.optimizationSuggestions?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Optimization Suggestions</h3>
                <div className="space-y-3">
                  {result.optimizationSuggestions.map((suggestion, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-950/30">
                      <Zap className="mt-0.5 text-amber-600 dark:text-amber-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.bestPractices?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Best Practices</h3>
                <div className="space-y-3">
                  {result.bestPractices.map((practice, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/30 dark:bg-green-950/30">
                      <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{practice}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.securityConcerns?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Security Concerns</h3>
                <div className="space-y-3">
                  {result.securityConcerns.map((concern, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/30">
                      <Shield className="mt-0.5 text-red-600 dark:text-red-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{concern}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.improvedCode && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Improved Code</h3>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                  <pre className="text-sm text-slate-700 dark:text-slate-300 overflow-x-auto">
                    <code>{result.improvedCode}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
