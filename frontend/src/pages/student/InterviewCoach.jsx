import { useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Download, Copy, CheckCircle, AlertCircle, Loader2, Clock, Target, Lightbulb, TrendingUp, Mic } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function InterviewCoach({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    role: "Software Developer",
    type: "Technical",
    experience: "Fresher",
    skills: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const roles = ["Software Developer", "Data Scientist", "AI Engineer", "Full-Stack Developer", "DevOps Engineer", "Product Manager"];
  const interviewTypes = ["Technical", "Behavioral", "Situational", "Mixed"];
  const experienceLevels = ["Fresher", "1-2 years", "3-5 years", "5+ years"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.role) {
      setError("Please select a role.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        role: formData.role,
        type: formData.type,
        experience: formData.experience,
        skills: formData.skills.split(",").map(s => s.trim()).filter(s => s),
      };

      const response = await runAiTool("interview-coach", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate interview questions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Interview questions copied to clipboard!");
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
    doc.text("INTERVIEW PREPARATION", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Role: ${result.role}`, margin, y);
    y += lineHeight;
    doc.text(`Type: ${result.type}`, margin, y);
    y += lineHeight;
    doc.text(`Experience: ${result.experienceLevel}`, margin, y);
    y += 15;

    // Questions
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("INTERVIEW QUESTIONS", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.questions?.forEach((q, index) => {
      if (y + 20 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`Q${index + 1}. ${q.question}`, margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.text(`Category: ${q.category} | Difficulty: ${q.difficulty} | Time: ${q.timeLimit}`, margin, y);
      y += lineHeight;
      doc.text(`Expected: ${q.expectedAnswer}`, margin, y);
      y += lineHeight + 2;
    });

    // Evaluation Rubric
    if (result.evaluationRubric) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("EVALUATION RUBRIC", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      Object.entries(result.evaluationRubric).forEach(([key, value]) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${key}: ${value}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`interview-preparation.pdf`);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "hard": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "technical": return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
      case "behavioral": return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300";
      case "situational": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Interview Coach</p>
        <h1 className="mt-2 text-4xl font-bold">Mock Interview Practice</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Practice for your interviews with AI-generated questions, evaluation rubrics, and personalized tips for your target role.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Interview Questions</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target Role *
              </label>
              <select
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Interview Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {interviewTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Experience Level
              </label>
              <select
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {experienceLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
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
                Generating Questions...
              </>
            ) : (
              <>
                <MessageSquare size={18} />
                Generate Interview Questions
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Interview Questions</h2>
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
                <div className="flex items-center gap-2 mb-2">
                  <Target className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Role</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.role}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Type</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.type}</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Experience</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.experienceLevel}</p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {result.questions?.map((question, index) => (
                <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                        {index + 1}
                      </div>
                      <p className="font-semibold text-slate-900 dark:text-white">{question.question}</p>
                    </div>
                    <div className="flex gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getCategoryColor(question.category)}`}>
                        {question.category}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                        {question.difficulty}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-3">
                    <Clock size={14} />
                    <span>{question.timeLimit}</span>
                  </div>

                  {question.expectedAnswer && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Expected Answer:</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{question.expectedAnswer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {result.evaluationRubric && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Evaluation Rubric</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {Object.entries(result.evaluationRubric).map(([key, value]) => (
                    <div key={key} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <p className="font-semibold text-slate-900 dark:text-white capitalize mb-1">{key}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.practiceLoop?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Practice Loop</h3>
                  <div className="space-y-2">
                    {result.practiceLoop.map((step, index) => (
                      <div key={index} className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/30 dark:bg-blue-950/30">
                        <TrendingUp className="mt-0.5 text-blue-600 dark:text-blue-400" size={16} />
                        <p className="text-sm text-slate-700 dark:text-slate-300">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.tips?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Interview Tips</h3>
                  <div className="space-y-2">
                    {result.tips.map((tip, index) => (
                      <div key={index} className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/30 dark:bg-amber-950/30">
                        <Lightbulb className="mt-0.5 text-amber-600 dark:text-amber-400" size={16} />
                        <p className="text-sm text-slate-700 dark:text-slate-300">{tip}</p>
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
