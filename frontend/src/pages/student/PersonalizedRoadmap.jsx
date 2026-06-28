import { useState } from "react";
import { motion } from "framer-motion";
import { Map, Target, Clock, BookOpen, Award, Download, Copy, CheckCircle, AlertCircle, Loader2, ExternalLink, TrendingUp } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function PersonalizedRoadmap({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    targetRole: "",
    currentSkills: "",
    experience: "Beginner",
    timeCommitment: "20 hours/week",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedMilestone, setSelectedMilestone] = useState(null);

  const experienceLevels = ["Beginner", "Intermediate", "Advanced"];
  const timeOptions = ["10 hours/week", "20 hours/week", "30 hours/week", "40 hours/week"];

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
        currentSkills: formData.currentSkills.split(",").map(s => s.trim()).filter(s => s),
        experience: formData.experience,
        timeCommitment: formData.timeCommitment,
      };

      const response = await runAiTool("roadmap", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate roadmap. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Roadmap copied to clipboard!");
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
    doc.text("PERSONALIZED LEARNING ROADMAP", margin, y);
    y += 15;

    // Target Role
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Target Role: ${result.targetRole}`, margin, y);
    y += lineHeight;
    doc.text(`Experience Level: ${result.experienceLevel}`, margin, y);
    y += lineHeight;
    doc.text(`Time Commitment: ${result.timeCommitment}`, margin, y);
    y += lineHeight;
    doc.text(`Estimated Duration: ${result.estimatedDuration}`, margin, y);
    y += 15;

    // Skills Required
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("SKILLS REQUIRED", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.skillsRequired?.forEach((skillCat, index) => {
      if (y + 12 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${skillCat.category} (${skillCat.importance})`, margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.text(`  ${skillCat.skills.join(", ")}`, margin, y);
      y += lineHeight + 3;
    });

    // Milestones
    if (result.milestones?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("MILESTONES", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.milestones.forEach((milestone, index) => {
        if (y + 25 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`${milestone.phase} (Weeks ${milestone.weeks})`, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        doc.text(`Focus: ${milestone.focus}`, margin, y);
        y += lineHeight;
        doc.text(`Skills: ${milestone.skills?.join(", ") || "N/A"}`, margin, y);
        y += lineHeight;
        doc.text(`Projects: ${milestone.projects?.join(", ") || "N/A"}`, margin, y);
        y += lineHeight;
      });
    }

    // Certifications
    if (result.certifications?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("CERTIFICATIONS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.certifications.forEach(cert => {
        if (y + 12 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${cert.name} - ${cert.provider}`, margin, y);
        y += lineHeight;
        doc.text(`  Difficulty: ${cert.difficulty} | Time: ${cert.estimatedTime}`, margin, y);
        y += lineHeight + 2;
      });
    }

    // Resources
    if (result.recommendedResources?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("RECOMMENDED RESOURCES", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.recommendedResources.forEach(resource => {
        if (y + 12 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${resource.type}: ${resource.title}`, margin, y);
        y += lineHeight;
        doc.text(`  Provider: ${resource.provider} | ${resource.free ? "Free" : "Paid"}`, margin, y);
        y += lineHeight + 2;
      });
    }

    doc.save(`roadmap-${formData.targetRole.replace(/\s+/g, "-")}.pdf`);
  };

  const getImportanceColor = (importance) => {
    switch (importance) {
      case "high": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "low": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Personalized Roadmap</p>
        <h1 className="mt-2 text-4xl font-bold">Your Learning Journey</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Generate a comprehensive learning roadmap tailored to your career goals, current skills, and available time using AI.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Your Roadmap</h2>
        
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
              placeholder="e.g., JavaScript, Python, React, Node.js"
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
                Time Commitment
              </label>
              <select
                value={formData.timeCommitment}
                onChange={(e) => setFormData({ ...formData, timeCommitment: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {timeOptions.map((time) => (
                  <option key={time} value={time}>
                    {time}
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
                Generating Roadmap...
              </>
            ) : (
              <>
                <Map size={18} />
                Generate Roadmap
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your Learning Roadmap</h2>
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
                  <Target className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Target Role</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.targetRole}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-blue-600 dark:text-blue-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Duration</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.estimatedDuration}</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="text-green-600 dark:text-green-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Experience</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.experienceLevel}</p>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 dark:bg-amber-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="text-amber-600 dark:text-amber-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Time/Week</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.timeCommitment}</p>
              </div>
            </div>

            {result.skillsRequired?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Skills Required</h3>
                <div className="grid gap-3">
                  {result.skillsRequired.map((skillCat, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-slate-900 dark:text-white">{skillCat.category}</span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getImportanceColor(skillCat.importance)}`}>
                          {skillCat.importance}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {skillCat.skills.map((skill, i) => (
                          <span key={i} className="rounded-full bg-purple-100 px-2 py-1 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.milestones?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Learning Milestones</h3>
                <div className="grid gap-3">
                  {result.milestones.map((milestone, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`rounded-xl border p-4 cursor-pointer transition ${
                        selectedMilestone === index
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30"
                          : "border-slate-200 bg-white hover:border-purple-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-700"
                      }`}
                      onClick={() => setSelectedMilestone(selectedMilestone === index ? null : index)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Map className="text-purple-600 dark:text-purple-400" size={16} />
                            <span className="font-semibold text-slate-900 dark:text-white">{milestone.phase}</span>
                            <span className="text-sm text-slate-600 dark:text-slate-400">({milestone.weeks})</span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300">{milestone.focus}</p>
                        </div>
                      </div>
                      
                      {selectedMilestone === index && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800"
                        >
                          <div className="mb-3">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Skills</p>
                            <div className="flex flex-wrap gap-1">
                              {milestone.skills?.map((skill, i) => (
                                <span key={i} className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="mb-3">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Projects</p>
                            <ul className="space-y-1">
                              {milestone.projects?.map((project, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                  <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                                  {project}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Resources</p>
                            <ul className="space-y-1">
                              {milestone.resources?.map((resource, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                  <ExternalLink className="mt-0.5 text-blue-600 dark:text-blue-400" size={14} />
                                  {resource}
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
            )}

            {result.certifications?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommended Certifications</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.certifications.map((cert, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                        <Award className="text-purple-600 dark:text-purple-400" size={16} />
                        <span className="font-semibold text-slate-900 dark:text-white">{cert.name}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">{cert.provider}</p>
                      <div className="flex gap-2">
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                          {cert.difficulty}
                        </span>
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {cert.estimatedTime}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.recommendedResources?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Learning Resources</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.recommendedResources.map((resource, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 mb-1">
                            {resource.type}
                          </span>
                          <p className="font-semibold text-slate-900 dark:text-white">{resource.title}</p>
                        </div>
                        {resource.free ? (
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700 dark:bg-green-900/30 dark:text-green-300">
                            Free
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                            Paid
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{resource.provider}</p>
                      {resource.url && (
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-sm text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
                        >
                          <ExternalLink size={14} />
                          Visit
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.progressTracker?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Progress Tracker</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <ul className="space-y-3">
                    {result.progressTracker.map((item, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className={`rounded-full p-1 ${item.completed ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600"}`}>
                          <CheckCircle size={16} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{item.milestone}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">Due: {item.dueDate}</p>
                        </div>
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
