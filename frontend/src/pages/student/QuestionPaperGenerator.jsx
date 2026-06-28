import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Copy, CheckCircle, AlertCircle, Loader2, Printer, BookOpen } from "lucide-react";
import jsPDF from "jspdf";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";

export default function QuestionPaperGenerator({ runAiTool, user, darkMode }) {
  const [formData, setFormData] = useState({
    subject: "",
    difficulty: "Medium",
    totalMarks: 50,
    topics: "",
    questionType: "Mixed",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAnswers, setShowAnswers] = useState(false);

  const difficultyLevels = ["Easy", "Medium", "Hard", "Mixed"];
  const questionTypes = ["MCQ", "Short Answer", "Long Answer", "Mixed"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!formData.subject) {
      setError("Please enter a subject.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        subject: formData.subject,
        difficulty: formData.difficulty,
        totalMarks: parseInt(formData.totalMarks),
        topics: formData.topics.split(",").map(s => s.trim()).filter(s => s),
        questionType: formData.questionType,
      };

      const response = await runAiTool("question-paper", payload);
      setResult(response);
    } catch (err) {
      setError(err.message || "Failed to generate question paper. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const text = JSON.stringify(result, null, 2);
    navigator.clipboard.writeText(text);
    alert("Question paper copied to clipboard!");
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
    doc.text("QUESTION PAPER", margin, y);
    y += 15;

    // Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Subject: ${result.subject}`, margin, y);
    y += lineHeight;
    doc.text(`Difficulty: ${result.difficulty}`, margin, y);
    y += lineHeight;
    doc.text(`Total Marks: ${result.totalMarks}`, margin, y);
    y += lineHeight;
    doc.text(`Topics: ${result.topics?.join(", ") || "All"}`, margin, y);
    y += 15;

    // Sections
    result.sections?.forEach((section, index) => {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`${section.section} (${section.marks} marks)`, margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(section.instructions || "", margin, y);
      y += lineHeight + 3;
      
      section.questions?.forEach((question, qIndex) => {
        if (y + 15 > pageHeight) {
          doc.addPage();
          y = margin;
        }
        doc.setFont("helvetica", "bold");
        doc.text(`Q${qIndex + 1}. ${question.question} (${question.marks} marks)`, margin, y);
        y += lineHeight;
        
        if (question.options && question.type === "mcq") {
          doc.setFont("helvetica", "normal");
          question.options.forEach((option, optIndex) => {
            if (y + lineHeight > pageHeight) {
              doc.addPage();
              y = margin;
            }
            doc.text(`  ${String.fromCharCode(65 + optIndex)}. ${option}`, margin + 5, y);
            y += lineHeight;
          });
        }
        y += 5;
      });
      y += 5;
    });

    // Marking Scheme
    if (result.markingScheme) {
      if (y + 15 > pageHeight) {
        doc.addPage();
        y = margin;
      }
      
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("MARKING SCHEME", margin, y);
      y += 10;
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(result.markingScheme, margin, y);
    }

    doc.save(`question-paper-${formData.subject.replace(/\s+/g, "-")}.pdf`);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Easy": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "Medium": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "Hard": return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">AI Question Paper Generator</p>
        <h1 className="mt-2 text-4xl font-bold">Generate Exam Papers</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Generate comprehensive question papers with MCQs, short answers, and long answers using AI.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Generate Question Paper</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Subject *
            </label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., Database Management System"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Difficulty Level
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {difficultyLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Total Marks *
              </label>
              <input
                type="number"
                required
                min="10"
                max="100"
                value={formData.totalMarks}
                onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Question Type
              </label>
              <select
                value={formData.questionType}
                onChange={(e) => setFormData({ ...formData, questionType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                {questionTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Topics (comma-separated, optional)
            </label>
            <input
              type="text"
              value={formData.topics}
              onChange={(e) => setFormData({ ...formData, topics: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="e.g., SQL, Normalization, Transactions"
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
                Generating Question Paper...
              </>
            ) : (
              <>
                <FileText size={18} />
                Generate Question Paper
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generated Question Paper</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAnswers(!showAnswers)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center gap-2"
                  type="button"
                >
                  {showAnswers ? <CheckCircle size={16} /> : <BookOpen size={16} />}
                  {showAnswers ? "Hide Answers" : "Show Answers"}
                </button>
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
                  <BookOpen className="text-purple-600 dark:text-purple-400" size={18} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Subject</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.subject}</p>
              </div>
              <div className="rounded-xl border border-blue-500/30 bg-blue-50 p-4 dark:bg-blue-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Difficulty</span>
                </div>
                <p className={`text-lg font-bold ${getDifficultyColor(result.difficulty).split(" ")[2]}`}>{result.difficulty}</p>
              </div>
              <div className="rounded-xl border border-green-500/30 bg-green-50 p-4 dark:bg-green-950/30">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Total Marks</span>
                </div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{result.totalMarks}</p>
              </div>
            </div>

            {result.sections?.map((section, index) => (
              <div key={index} className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {section.section} ({section.marks} marks)
                  </h3>
                  {section.instructions && (
                    <p className="text-sm text-slate-600 dark:text-slate-400">{section.instructions}</p>
                  )}
                </div>
                <div className="space-y-4">
                  {section.questions?.map((question, qIndex) => (
                    <div key={qIndex} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          Q{qIndex + 1}. {question.question} ({question.marks} marks)
                        </p>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          question.type === "mcq" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" :
                          question.type === "short" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" :
                          "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                        }`}>
                          {question.type}
                        </span>
                      </div>
                      
                      {question.options && question.type === "mcq" && (
                        <div className="mt-3 space-y-2">
                          {question.options.map((option, optIndex) => (
                            <div
                              key={optIndex}
                              className={`rounded-lg border p-2 text-sm ${
                                showAnswers && option === question.correctAnswer
                                  ? "border-green-500 bg-green-50 dark:bg-green-900/30"
                                  : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
                              }`}
                            >
                              <span className="font-medium mr-2">{String.fromCharCode(65 + optIndex)}.</span>
                              {option}
                              {showAnswers && option === question.correctAnswer && (
                                <span className="ml-2 text-green-600 dark:text-green-400 font-bold">✓ Correct</span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {showAnswers && result.answerKey && (
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Answer: {result.answerKey[qIndex]?.answer || "N/A"}
                          </p>
                          {result.answerKey[qIndex]?.explanation && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                              {result.answerKey[qIndex].explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {result.markingScheme && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Marking Scheme</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{result.markingScheme}</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
