import {
  BarChart3,
  BookOpenCheck,
  Bot,
  BrainCircuit,
  BriefcaseBusiness,
  Code2,
  FileQuestion,
  FileText,
  Gauge,
  Layers,
  MessageCircle,
  MicVocal,
  Route,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

export const AI_TOOL_CATEGORIES = [
  {
    id: "learning",
    label: "Learning & Tutoring",
    tools: [
      { id: "tutor", label: "AI Tutor", desc: "Step-by-step concept teaching", icon: MessageCircle, endpoint: "tutor", sample: "Explain binary search with an example." },
      { id: "voice-tutor", label: "AI Voice Tutor", desc: "Voice-friendly explanations", icon: MicVocal, endpoint: "voice-tutor", sample: "Explain process scheduling in OS.", voice: true },
      { id: "doubt-solver", label: "AI Doubt Solver", desc: "Resolve stuck concepts fast", icon: BrainCircuit, endpoint: "doubt-solver", sample: "Why does deadlock happen in OS?" },
      { id: "notes", label: "AI Notes Generator", desc: "Smart chapter notes", icon: FileText, endpoint: "notes", sample: "Machine Learning evaluation metrics" },
      { id: "flashcards", label: "AI Flashcards", desc: "Spaced revision decks", icon: Layers, endpoint: "flashcards", sample: "DBMS normalization" },
      { id: "quiz", label: "AI Quiz Generator", desc: "MCQs and scenarios", icon: FileQuestion, endpoint: "quiz", sample: "Operating System memory management" },
    ],
  },
  {
    id: "planning",
    label: "Planning & Exams",
    tools: [
      { id: "study-plan", label: "AI Study Planner", desc: "Daily schedule optimizer", icon: Sparkles, endpoint: "study-plan", sample: "Semester exam in 14 days, 20 hours available" },
      { id: "roadmap", label: "AI Personalized Roadmap", desc: "Role-based learning path", icon: Route, endpoint: "roadmap", sample: "AI Full Stack Engineer in 6 weeks" },
      { id: "exam-prep", label: "AI Exam Preparation", desc: "Countdown strategy", icon: BookOpenCheck, endpoint: "exam-prep", sample: "DBMS and OS semester exam" },
      { id: "revision-planner", label: "AI Smart Revision Planner", desc: "Spaced repetition slots", icon: Target, endpoint: "revision-planner", sample: "DBMS, OS, Machine Learning" },
      { id: "question-paper", label: "AI Question Paper Generator", desc: "Mock papers by subject", icon: FileQuestion, endpoint: "question-paper", sample: "Database Management System" },
    ],
  },
  {
    id: "career",
    label: "Career & Placement",
    tools: [
      { id: "career-mentor", label: "AI Career Mentor", desc: "Career paths and next steps", icon: BriefcaseBusiness, endpoint: "career-mentor", sample: "AI Engineer with full stack interest" },
      { id: "resume-analyzer", label: "AI Resume Analyzer", desc: "Content and structure review", icon: FileText, endpoint: "resume-analyzer", sample: "Python React MySQL AI learning dashboard project" },
      { id: "resume-builder", label: "AI Resume Builder", desc: "Structured resume draft", icon: FileText, endpoint: "resume-builder", sample: "Yuvraj Patekar, CSE, AI projects" },
      { id: "ats-score", label: "AI ATS Score", desc: "Applicant tracking readiness", icon: Gauge, endpoint: "ats-score", sample: "Python React MySQL project with 82% accuracy" },
      { id: "internship-finder", label: "AI Internship Finder", desc: "Matched internship roles", icon: Target, endpoint: "internship-finder", sample: "CSE with Python and React" },
      { id: "interview-coach", label: "AI Interview Coach", desc: "Feedback + practice loop", icon: MicVocal, endpoint: "interview-coach", sample: "I built a Flask React learning dashboard." },
    ],
  },
  {
    id: "coding",
    label: "Coding & Analytics",
    tools: [
      { id: "coding-assistant", label: "AI Coding Assistant", desc: "Review, debug, optimize", icon: Code2, endpoint: "coding-assistant", sample: "for i in range(len(items)): print(items[i])", code: true },
      { id: "weak-topics", label: "AI Weak Topic Detection", desc: "Priority revision list", icon: BrainCircuit, endpoint: "weak-topics", sample: "Analyze my current subjects" },
      { id: "recommendations", label: "AI Learning Recommendations", desc: "Next best content", icon: Bot, endpoint: "recommendations", sample: "Recommend study actions for this week" },
      { id: "progress-prediction", label: "AI Progress Prediction", desc: "Exam and placement outlook", icon: TrendingUp, endpoint: "progress-prediction", sample: "Predict my semester performance" },
      { id: "performance-dashboard", label: "AI Performance Dashboard", desc: "Mastery and activity insights", icon: BarChart3, endpoint: "performance-dashboard", sample: "Show my learning performance summary" },
    ],
  },
];

export const ALL_AI_TOOLS = AI_TOOL_CATEGORIES.flatMap((category) => category.tools);

export function buildAiPayload(tool, input, context = {}) {
  const text = String(input || tool.sample || "").trim();
  const endpoint = tool.endpoint || tool.id;

  if (endpoint === "quiz" || endpoint === "question-paper") {
    return { topic: text, difficulty: context.difficulty || "Medium", totalMarks: 50 };
  }
  if (endpoint === "doubt-solver") {
    return { doubt: text, subject: context.department || "General" };
  }
  if (endpoint === "interview" || endpoint === "interview-coach") {
    return { role: context.targetRole || "Software Engineer", answer: text };
  }
  if (endpoint === "study-plan" || endpoint === "exam-prep") {
    return { exam: text, hoursAvailable: context.hoursAvailable || 20, daysLeft: context.daysLeft || 14 };
  }
  if (endpoint === "revision-planner") {
    return { topics: text };
  }
  if (endpoint === "career-mentor") {
    return { targetRole: context.targetRole || "AI Engineer", interests: text.split(",").map((item) => item.trim()).filter(Boolean) };
  }
  if (endpoint === "resume-analyzer" || endpoint === "ats-score") {
    return { resume: text };
  }
  if (endpoint === "resume-builder") {
    return { name: context.name || "Student", skills: text.split(",").map((item) => item.trim()).filter(Boolean), targetRole: context.targetRole || "Software Developer" };
  }
  if (endpoint === "internship-finder") {
    return { department: context.department || "CSE", skills: text.split(",").map((item) => item.trim()).filter(Boolean) };
  }
  if (endpoint === "coding-assistant" || endpoint === "code-review") {
    return { code: text, language: context.language || "Python" };
  }
  if (endpoint === "voice-tutor") {
    return { message: text, topic: text, voiceEnabled: true, language: context.language || "English" };
  }
  if (endpoint === "roadmap") {
    return { targetRole: text, studentProfile: context.studentProfile };
  }
  return {
    message: text,
    topic: text,
    studentProfile: context.studentProfile,
    department: context.department,
  };
}

export function summarizeAiResult(result) {
  if (!result) return "No response yet.";
  if (typeof result === "string") return result;
  return (
    result.answer ||
    result.speechScript ||
    result.title ||
    result.nextBestAction ||
    result.improvedSummary ||
    result.questions?.[0]?.question ||
    result.weakTopics?.[0]?.topic ||
    result.recommendations?.[0]?.title ||
    result.predictedExamScore ||
    result.atsScore ||
    JSON.stringify(result).slice(0, 320)
  );
}
