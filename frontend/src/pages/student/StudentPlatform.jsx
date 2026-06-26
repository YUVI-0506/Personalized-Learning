import { resolveDepartment } from "../../utils/department.js";
import AiSuite from "./AiSuite.jsx";
import CalendarHub from "./CalendarHub.jsx";
import CareerHub from "./CareerHub.jsx";
import CodingSection from "./CodingSection.jsx";
import DashboardHome from "./DashboardHome.jsx";
import ProfileHub from "./ProfileHub.jsx";
import ProgressHub from "./ProgressHub.jsx";
import StudyHub from "./StudyHub.jsx";

export default function StudentPlatform({
  activeSection,
  data,
  user,
  runAiTool,
  onNavigate,
  darkMode,
  onToggleDarkMode,
}) {
  const department = resolveDepartment(data.academics, user);

  switch (activeSection) {
    case "study":
      return <StudyHub data={data} department={department} user={user} onNavigate={onNavigate} runAiTool={runAiTool} />;
    case "ai-tools":
      return <AiSuite runAiTool={runAiTool} department={department} data={data} />;
    case "career":
      return <CareerHub data={data} runAiTool={runAiTool} department={department} />;
    case "coding":
      return <CodingSection data={data} runAiTool={runAiTool} />;
    case "progress":
      return <ProgressHub data={data} runAiTool={runAiTool} user={user} />;
    case "calendar":
      return <CalendarHub data={data} onNavigate={onNavigate} />;
    case "profile":
      return (
        <ProfileHub
          user={user}
          data={data}
          department={department}
          darkMode={darkMode}
          onToggleDarkMode={onToggleDarkMode}
        />
      );
    default:
      return <DashboardHome data={data} user={user} department={department} onNavigate={onNavigate} />;
  }
}
