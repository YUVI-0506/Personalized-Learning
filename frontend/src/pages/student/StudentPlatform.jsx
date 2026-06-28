import { resolveDepartment } from "../../utils/department.js";
import AiSuite from "./AiSuite.jsx";
import ATSScore from "./ATSScore.jsx";
import CalendarHub from "./CalendarHub.jsx";
import CareerHub from "./CareerHub.jsx";
import CareerMentor from "./CareerMentor.jsx";
import CodingAssistant from "./CodingAssistant.jsx";
import DashboardHome from "./DashboardHome.jsx";
import InternshipFinder from "./InternshipFinder.jsx";
import InterviewCoach from "./InterviewCoach.jsx";
import LearningRecommendations from "./LearningRecommendations.jsx";
import PerformanceDashboard from "./PerformanceDashboard.jsx";
import ProgressPrediction from "./ProgressPrediction.jsx";
import ProfileHub from "./ProfileHub.jsx";
import PricingPage from "../shared/PricingPage.jsx";
import ProgressHub from "./ProgressHub.jsx";
import StudyHub from "./StudyHub.jsx";
import StudyPlanner from "./StudyPlanner.jsx";
import PersonalizedRoadmap from "./PersonalizedRoadmap.jsx";
import ExamPreparation from "./ExamPreparation.jsx";
import RevisionPlanner from "./RevisionPlanner.jsx";
import QuestionPaperGenerator from "./QuestionPaperGenerator.jsx";
import ResumeAnalyzer from "./ResumeAnalyzer.jsx";
import ResumeBuilder from "./ResumeBuilder.jsx";
import WeakTopicDetection from "./WeakTopicDetection.jsx";
import LearningResources from "./LearningResources.jsx";

export default function StudentPlatform({
  activeSection,
  data,
  user,
  runAiTool,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  onSubscriptionChange,
}) {
  const department = resolveDepartment(data.academics, user);

  switch (activeSection) {
    case "dashboard":
      return <DashboardHome data={data} user={user} department={department} onNavigate={onNavigate} />;
    case "study-hub":
    case "study":
      return <StudyHub data={data} department={department} user={user} onNavigate={onNavigate} runAiTool={runAiTool} />;
    case "study-planner":
      return <StudyPlanner runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "roadmap":
      return <PersonalizedRoadmap runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "exam-prep":
      return <ExamPreparation runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "revision-planner":
      return <RevisionPlanner runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "question-paper":
      return <QuestionPaperGenerator runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "ai-suite":
    case "ai-tools":
      return <AiSuite runAiTool={runAiTool} department={department} data={data} user={user} onNavigate={onNavigate} />;
    case "ai-tutor":
      return <AiSuite runAiTool={runAiTool} department={department} data={data} user={user} onNavigate={onNavigate} initialTool="tutor" />;
    case "ai-chat":
      return <AiSuite runAiTool={runAiTool} department={department} data={data} user={user} onNavigate={onNavigate} initialTool="doubt-solver" />;
    case "ai-quiz":
      return <AiSuite runAiTool={runAiTool} department={department} data={data} user={user} onNavigate={onNavigate} initialTool="quiz" />;
    case "flashcards":
      return <AiSuite runAiTool={runAiTool} department={department} data={data} user={user} onNavigate={onNavigate} initialTool="flashcards" />;
    case "coding-assistant":
      return <CodingAssistant runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "career":
      return <CareerHub data={data} runAiTool={runAiTool} department={department} />;
    case "career-mentor":
      return <CareerMentor runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "resume-analyzer":
      return <ResumeAnalyzer runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "resume-builder":
      return <ResumeBuilder runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "ats-score":
      return <ATSScore runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "internship-finder":
      return <InternshipFinder runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "interview-coach":
      return <InterviewCoach runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "placement-prediction":
    case "progress-prediction":
      return <ProgressPrediction runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "progress":
    case "analytics":
    case "leaderboard":
    case "achievements":
      return <ProgressHub data={data} runAiTool={runAiTool} user={user} />;
    case "performance":
    case "performance-dashboard":
      return <PerformanceDashboard runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "weak-topic-detection":
      return <WeakTopicDetection runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "learning-recommendations":
      return <LearningRecommendations runAiTool={runAiTool} user={user} darkMode={darkMode} />;
    case "learning-resources":
      return <LearningResources user={user} darkMode={darkMode} />;
    case "calendar":
      return <CalendarHub data={data} onNavigate={onNavigate} />;
    case "pricing":
      return <PricingPage user={user} theme="student" onNavigate={onNavigate} onSubscriptionChange={onSubscriptionChange} />;
    case "profile":
      return (
        <ProfileHub
          user={user}
          data={data}
          department={department}
          darkMode={darkMode}
          onToggleDarkMode={onToggleDarkMode}
          onNavigate={onNavigate}
        />
      );
    default:
      return <DashboardHome data={data} user={user} department={department} onNavigate={onNavigate} />;
  }
}
