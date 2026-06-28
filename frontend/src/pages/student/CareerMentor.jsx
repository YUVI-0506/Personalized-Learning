import { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, TrendingUp, Download, Copy, CheckCircle, AlertCircle, Loader2, Award, BookOpen, Target, DollarSign, Building2 } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function CareerMentor({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    targetRole: "",
    interests: "",
    currentSkills: "",
    experience: "Beginner",
    location: "India",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const experienceLevels = ["Beginner", "Intermediate", "Advanced"];
  const locations = ["India", "USA", "UK", "Canada", "Australia", "Other"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.targetRole || !formData.currentSkills) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        targetRole: formData.targetRole,
        interests: formData.interests.split(",").map(s => s.trim()).filter(s => s),
        currentSkills: formData.currentSkills.split(",").map(s => s.trim()).filter(s => s),
        experience: formData.experience,
        location: formData.location,
      };

      const response = await runAiTool("career-mentor", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate career mentor report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Career mentor report copied to clipboard!");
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
    doc.text("CAREER MENTOR REPORT", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Target Role: ${result.targetRole}`, margin, y);
    y += lineHeight;
    doc.text(`Experience Level: ${result.experienceLevel}`, margin, y);
    y += lineHeight;
    doc.text(`Location: ${result.location || "Not specified"}`, margin, y);
    y += 15;

    // Career Recommendations
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("CAREER RECOMMENDATIONS", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.careerRecommendation?.forEach(rec => {
      if (y + 12 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.text(`${rec.role} - Match: ${rec.match}`, margin, y);
      y += lineHeight;
      doc.text(`  ${rec.reason}`, margin, y);
      y += lineHeight + 2;
    });

    // Industry Trends
    if (result.industryTrendAnalysis?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("INDUSTRY TRENDS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.industryTrendAnalysis.forEach(trend => {
        if (y + 12 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`Trend: ${trend.trend}`, margin, y);
        y += lineHeight;
        doc.text(`  Impact: ${trend.impact} | Action: ${trend.action}`, margin, y);
        y += lineHeight + 2;
      });
    }

    // Salary Insights
    if (result.salaryInsights) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("SALARY INSIGHTS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Entry Level: ${result.salaryInsights.entryLevel}`, margin, y);
      y += lineHeight;
      doc.text(`Mid Level: ${result.salaryInsights.midLevel}`, margin, y);
      y += lineHeight;
      doc.text(`Senior Level: ${result.salaryInsights.seniorLevel}`, margin, y);
      y += lineHeight;
      doc.text(`Factors: ${result.salaryInsights.factors?.join(", ") || "N/A"}`, margin, y);
    }

    doc.save(`career-mentor-report.pdf`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "low": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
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
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Career Mentor</p>
        <h1 className="mt-2 text-4xl font-bold">Career Guidance Report</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Get personalized career recommendations, industry trends, salary insights, and skill gap analysis using AI.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Career Report</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Target Role *
            </label>
            <input
              type="text"
              required
              value={formData.targetRole}
              onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., AI Engineer, Full-Stack Developer, Data Scientist"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Current Skills * (comma-separated)
            </label>
            <input
              type="text"
              required
              value={formData.currentSkills}
              onChange={(e) => setFormData({ ...formData, currentSkills: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., Python, React, SQL, Machine Learning"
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
              placeholder="e.g., AI, Web Development, Data Analysis"
            />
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
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Location
              </label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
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
                Generating Career Report...
              </>
            ) : (
              <>
                <Briefcase size={18} />
                Generate Career Report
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Career Report</h2>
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
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Target Role</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.targetRole}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="text-blue-600 dark:text-blue-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Experience</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.experienceLevel}</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="text-green-600 dark:text-green-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Location</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.location || "Not specified"}</p>
              </div>
            </div>

            {result.careerRecommendation?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Career Recommendations</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {result.careerRecommendation.map((rec, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{rec.role}</span>
                        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                          {rec.match}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.industryTrendAnalysis?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Industry Trends</h3>
                <div className="space-y-3">
                  {result.industryTrendAnalysis.map((trend, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{trend.trend}</p>
                        <span className={`text-sm font-medium ${getImpactColor(trend.impact)}`}>
                          {trend.impact} impact
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        <span className="font-medium">Action:</span> {trend.action}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.salaryInsights && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Salary Insights</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="text-green-600 dark:text-green-400" size={18} />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Entry Level</span>
                    </div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{result.salaryInsights.entryLevel}</p>
                  </div>
                  <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="text-blue-600 dark:text-blue-400" size={18} />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Mid Level</span>
                    </div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{result.salaryInsights.midLevel}</p>
                  </div>
                  <div className="rounded-xl border border-purple-500/30 bg-purple-50 p-4 dark:bg-purple-950/30">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="text-purple-600 dark:text-purple-400" size={18} />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Senior Level</span>
                    </div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{result.salaryInsights.seniorLevel}</p>
                  </div>
                </div>
                {result.salaryInsights.factors && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Key Factors:</p>
                    <div className="flex flex-wrap gap-2">
                      {result.salaryInsights.factors.map((factor, index) => (
                        <span key={index} className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {factor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.internshipSuggestions?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Internship Suggestions</h3>
                  <div className="space-y-3">
                    {result.internshipSuggestions.map((internship, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="text-purple-600 dark:text-purple-400" size={16} />
                          <span className="font-semibold text-slate-900 dark:text-white">{internship.title}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{internship.company}</p>
                        <div className="flex flex-wrap gap-1">
                          {internship.skills?.map((skill, i) => (
                            <span key={i} className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.certificationSuggestions?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Certification Suggestions</h3>
                  <div className="space-y-3">
                    {result.certificationSuggestions.map((cert, index) => (
                      <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-2 mb-2">
                          <Award className="text-amber-600 dark:text-amber-400" size={16} />
                          <span className="font-semibold text-slate-900 dark:text-white">{cert.name}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{cert.provider}</p>
                        <div className="flex gap-2">
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700 dark:bg-green-900/30 dark:text-green-300">
                            {cert.relevance}
                          </span>
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {cert.difficulty}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {result.nextSteps?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommended Next Steps</h3>
                <div className="space-y-3">
                  {result.nextSteps.map((step, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900 dark:text-white mb-1">{step.step}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">Timeline: {step.timeline}</p>
                        </div>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPriorityColor(step.priority)}`}>
                          {step.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.skillGaps?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Skill Gaps Analysis</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.skillGaps.map((gap, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{gap.skill}</span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPriorityColor(gap.importance)}`}>
                          {gap.importance}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        <span className="font-medium">How to learn:</span> {gap.howToLearn}
                      </p>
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
