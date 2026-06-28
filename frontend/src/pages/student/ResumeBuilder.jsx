import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Copy, CheckCircle, AlertCircle, Loader2, Plus, Trash2, Briefcase, GraduationCap, Award, Code } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function ResumeBuilder({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    name: "",
    targetRole: "Software Developer",
    skills: "",
    experience: "",
    education: "",
    projects: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const targetRoles = ["Software Developer", "Data Scientist", "AI Engineer", "Full-Stack Developer", "DevOps Engineer", "Product Manager"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.name || !formData.targetRole) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        targetRole: formData.targetRole,
        skills: formData.skills.split(",").map(s => s.trim()).filter(s => s),
        experience: formData.experience.split(",").map(s => s.trim()).filter(s => s),
        education: formData.education,
        projects: formData.projects.split(",").map(s => s.trim()).filter(s => s),
      };

      const response = await runAiTool("resume-builder", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Resume data copied to clipboard!");
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    
    const doc = new jsPDF();
    let y = 20;
    const lineHeight = 7;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;

    // Name and Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text(result.name || "Your Name", margin, y);
    y += 10;
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text(result.targetRole || "Target Role", margin, y);
    y += 15;

    // Summary
    if (result.sections?.summary) {
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("SUMMARY", margin, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const summaryLines = doc.splitTextToSize(result.sections.summary, 170);
      summaryLines.forEach(line => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += lineHeight;
      });
      y += 5;
    }

    // Skills
    if (result.sections?.skills?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("SKILLS", margin, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      result.sections.skills.forEach(skill => {
        if (y + lineHeight > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.text(`• ${skill}`, margin, y);
        y += lineHeight;
      });
      y += 5;
    }

    // Experience
    if (result.sections?.experience?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("EXPERIENCE", margin, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      result.sections.experience.forEach(exp => {
        if (y + 20 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`${exp.title} - ${exp.company}`, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        doc.text(exp.duration, margin, y);
        y += lineHeight;
        exp.bullets?.forEach(bullet => {
          if (y + lineHeight > pageHeight) {
            doc.addPage();
            y = margin;
          }
          doc.text(`• ${bullet}`, margin + 5, y);
          y += lineHeight;
        });
        y += 5;
      });
    }

    // Projects
    if (result.sections?.projects?.length) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("PROJECTS", margin, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      result.sections.projects.forEach(proj => {
        if (y + 20 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(proj.title, margin, y);
        y += lineHeight;
        doc.setFont("helvetica", "normal");
        if (proj.description) {
          doc.text(proj.description, margin, y);
          y += lineHeight;
        }
        if (proj.technologies?.length) {
          doc.text(`Technologies: ${proj.technologies.join(", ")}`, margin, y);
          y += lineHeight;
        }
        proj.bullets?.forEach(bullet => {
          if (y + lineHeight > pageHeight) {
            doc.addPage();
            y = margin;
          }
          doc.text(`• ${bullet}`, margin + 5, y);
          y += lineHeight;
        });
        y += 5;
      });
    }

    // Education
    if (result.sections?.education) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text("EDUCATION", margin, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const edu = result.sections.education;
      doc.text(`${edu.degree} - ${edu.institution}`, margin, y);
      y += lineHeight;
      doc.text(`${edu.year} | GPA: ${edu.gpa}`, margin, y);
    }

    doc.save(`resume-${(result.name || "resume").replace(/\s+/g, "-")}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Resume Builder</p>
        <h1 className="mt-2 text-4xl font-bold">Build Your Resume</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Generate a professional resume tailored to your target role using AI. Include your skills, experience, projects, and education.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Resume Details</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target Role *
              </label>
              <select
                required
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
              Experience (comma-separated descriptions)
            </label>
            <textarea
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Software Developer Intern at Tech Company, 3 months; Developed web applications..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Education
            </label>
            <input
              type="text"
              value={formData.education}
              onChange={(e) => setFormData({ ...formData, education: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="BTech - Computer Science, Engineering College, 2024"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Projects (comma-separated)
            </label>
            <textarea
              value={formData.projects}
              onChange={(e) => setFormData({ ...formData, projects: e.target.value })}
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="AI Personalized Learning Platform, E-commerce Website, Portfolio Website"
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
                Generating Resume...
              </>
            ) : (
              <>
                <FileText size={18} />
                Generate Resume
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generated Resume</h2>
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

            <div className="mb-6 rounded-xl border border-purple-500/30 bg-purple-50 p-6 dark:bg-purple-950/30">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{result.name}</h3>
              <p className="text-lg text-purple-700 dark:text-purple-300">{result.targetRole}</p>
            </div>

            {result.sections?.summary && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Summary</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <p className="text-sm text-slate-700 dark:text-slate-300">{result.sections.summary}</p>
                </div>
              </div>
            )}

            {result.sections?.skills?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {result.sections.skills.map((skill, index) => (
                    <span key={index} className="rounded-full bg-purple-100 px-3 py-1 text-sm text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.sections?.experience?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Experience</h3>
                <div className="space-y-4">
                  {result.sections.experience.map((exp, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{exp.title}</p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">{exp.company}</p>
                        </div>
                        <span className="text-sm text-slate-500 dark:text-slate-500">{exp.duration}</span>
                      </div>
                      <ul className="mt-3 space-y-2">
                        {exp.bullets?.map((bullet, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.sections?.projects?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Projects</h3>
                <div className="space-y-4">
                  {result.sections.projects.map((proj, index) => (
                    <div key={index} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                        <Code className="text-purple-600 dark:text-purple-400" size={18} />
                        <p className="font-semibold text-slate-900 dark:text-white">{proj.title}</p>
                      </div>
                      {proj.description && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{proj.description}</p>
                      )}
                      {proj.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {proj.technologies.map((tech, i) => (
                            <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                      <ul className="space-y-2">
                        {proj.bullets?.map((bullet, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <CheckCircle className="mt-0.5 text-green-600 dark:text-green-400" size={14} />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.sections?.education && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Education</h3>
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCap className="text-amber-600 dark:text-amber-400" size={18} />
                    <p className="font-semibold text-slate-900 dark:text-white">{result.sections.education.degree}</p>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{result.sections.education.institution}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-500">
                    {result.sections.education.year} | GPA: {result.sections.education.gpa}
                  </p>
                </div>
              </div>
            )}

            {result.sections?.certifications?.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Certifications</h3>
                <div className="space-y-3">
                  {result.sections.certifications.map((cert, index) => (
                    <div key={index} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <Award className="mt-0.5 text-amber-600 dark:text-amber-400" size={18} />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{cert.name}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{cert.issuer}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-500">{cert.date}</p>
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
