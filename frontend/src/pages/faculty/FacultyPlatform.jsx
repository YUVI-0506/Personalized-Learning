import { matchFacultyDepartment } from "../../config/faculty.js";
import FacultyAnalytics from "./FacultyAnalytics.jsx";
import FacultyAssignments from "./FacultyAssignments.jsx";
import FacultyAttendance, { FacultyCourses } from "./FacultyAttendance.jsx";
import FacultyCalendar from "./FacultyCalendar.jsx";
import FacultyContent from "./FacultyContent.jsx";
import FacultyDashboardHome from "./FacultyDashboardHome.jsx";
import FacultyProfile from "./FacultyProfile.jsx";
import FacultyQuizzes from "./FacultyQuizzes.jsx";
import FacultyStudents from "./FacultyStudents.jsx";
import StudyMaterials from "./StudyMaterials.jsx";
import FeedbackPage from "../shared/FeedbackPage.jsx";
import PricingPage from "../shared/PricingPage.jsx";

export default function FacultyPlatform({
  activeSection,
  faculty,
  user,
  runAiTool,
  darkMode,
  onToggleDarkMode,
  onSubscriptionChange,
}) {
  const departmentMeta = matchFacultyDepartment(user?.department);
  const department = {
    ...departmentMeta,
    ...(faculty?.department || {}),
    id: departmentMeta.id,
    shortName: departmentMeta.shortName,
    name: faculty?.department?.name || departmentMeta.name,
    focus: faculty?.department?.focus || `Manage learning resources for ${departmentMeta.name}.`,
    semesters: faculty?.department?.semesters || {},
  };

  switch (activeSection) {
    case "fac-students":
      return <FacultyStudents faculty={faculty} />;
    case "fac-attendance":
      return <FacultyAttendance faculty={faculty} />;
    case "fac-courses":
      return <FacultyCourses faculty={faculty} department={department} />;
    case "fac-content":
      return <FacultyContent faculty={faculty} department={department} />;
    case "fac-study-materials":
      return <StudyMaterials user={user} darkMode={darkMode} />;
    case "fac-assignments":
      return <FacultyAssignments faculty={faculty} />;
    case "fac-quizzes":
      return <FacultyQuizzes faculty={faculty} runAiTool={runAiTool} department={department} />;
    case "fac-analytics":
      return <FacultyAnalytics faculty={faculty} />;
    case "fac-calendar":
      return <FacultyCalendar faculty={faculty} />;
    case "fac-profile":
      return <FacultyProfile user={user} department={department} darkMode={darkMode} onToggleDarkMode={onToggleDarkMode} />;
    case "fac-feedback":
      return <FeedbackPage user={user} theme="faculty" />;
    case "fac-pricing":
      return <PricingPage user={user} theme="faculty" onNavigate={() => {}} onSubscriptionChange={onSubscriptionChange} />;
    default:
      return <FacultyDashboardHome faculty={faculty} department={department} />;
  }
}
