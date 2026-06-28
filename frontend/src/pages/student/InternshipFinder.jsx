import { useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Download, Copy, CheckCircle, AlertCircle, Loader2, MapPin, DollarSign, Clock, Building2, TrendingUp, AlertTriangle } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function InternshipFinder({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    department: "CSE",
    skills: "",
    location: "India",
    interests: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const departments = ["CSE", "ECE", "EEE", "Mechanical", "Civil", "IT", "Data Science"];
  const locations = ["India", "USA", "UK", "Canada", "Australia", "Remote", "Other"];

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
      const payload = {
        department: formData.department,
        skills: formData.skills.split(",").map(s => s.trim()).filter(s => s),
        location: formData.location,
        interests: formData.interests.split(",").map(s => s.trim()).filter(s => s),
      };

      const response = await runAiTool("internship-finder", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to find internships. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Internship results copied to clipboard!");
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
    doc.text("INTERNSHIP RECOMMENDATIONS", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Department: ${result.department}`, margin, y);
    y += 15;

    // Internships
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("INTERNSHIP MATCHES", margin, y);
    y += 10;
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    result.matches?.forEach((match, index) => {
      if (y + 25 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${match.company} - ${match.role}`, margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.text(`Match: ${match.match}% | Location: ${match.location}`, margin, y);
      y += lineHeight;
      doc.text(`Stipend: ${match.stipend} | Duration: ${match.duration}`, margin, y);
      y += lineHeight;
      doc.text(`Type: ${match.type}`, margin, y);
      y += lineHeight + 2;
    });

    // Application Tips
    if (result.applicationTips?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("APPLICATION TIPS", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      result.applicationTips.forEach((tip, index) => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`${index + 1}. ${tip}`, margin, y);
        y += lineHeight;
      });
    }

    doc.save(`internship-recommendations.pdf`);
  };

  const getMatchColor = (match) => {
    if (match >= 85) return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    if (match >= 70) return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "Remote": return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300";
      case "On-site": return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
      case "Hybrid": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Internship Finder</p>
        <h1 className="mt-2 text-4xl font-bold">Find Internships</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Discover internship opportunities matched to your skills, department, and interests with AI-powered recommendations.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Find Internships</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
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

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Skills (comma-separated)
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
                Finding Internships...
              </>
            ) : (
              <>
                <Briefcase size={18} />
                Find Internships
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Internship Matches</h2>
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
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Department</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{result.department}</p>
            </div>

            <div className="space-y-4 mb-6">
              {result.matches?.map((match, index) => (
                <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="text-purple-600 dark:text-purple-400" size={20} />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{match.company}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{match.role}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-sm font-bold ${getMatchColor(match.match)}`}>
                      {match.match}% match
                    </span>
                  </div>
                  
                  <div className="grid gap-3 sm:grid-cols-3 mb-3">
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <MapPin size={14} />
                      <span>{match.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <DollarSign size={14} />
                      <span>{match.stipend}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Clock size={14} />
                      <span>{match.duration}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${getTypeColor(match.type)}`}>
                      {match.type}
                    </span>
                  </div>

                  {match.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{match.description}</p>
                  )}

                  {match.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {match.skills.map((skill, i) => (
                        <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {result.applicationTips?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Application Tips</h3>
                <div className="space-y-3">
                  {result.applicationTips.map((tip, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-950/30">
                      <TrendingUp className="mt-0.5 text-amber-600 dark:text-amber-400" size={20} />
                      <p className="text-sm text-slate-700 dark:text-slate-300">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {result.skillGaps?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Skill Gaps</h3>
                  <div className="space-y-2">
                    {result.skillGaps.map((gap, index) => (
                      <div key={index} className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-900/30 dark:bg-red-950/30">
                        <AlertTriangle className="mt-0.5 text-red-600 dark:text-red-400" size={16} />
                        <p className="text-sm text-slate-700 dark:text-slate-300">{gap}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.recommendedSkills?.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Recommended Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.recommendedSkills.map((skill, index) => (
                      <span key={index} className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-300">
                        {skill}
                      </span>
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
