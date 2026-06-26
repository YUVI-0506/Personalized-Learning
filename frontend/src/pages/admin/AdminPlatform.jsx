import AdminAcademics from "./AdminAcademics.jsx";
import AdminAnalytics from "./AdminAnalytics.jsx";
import AdminDashboardHome from "./AdminDashboardHome.jsx";
import AdminDepartments from "./AdminDepartments.jsx";
import AdminOperations from "./AdminOperations.jsx";
import AdminPeople from "./AdminPeople.jsx";
import AdminSupport from "./AdminSupport.jsx";
import AdminSystem from "./AdminSystem.jsx";

export default function AdminPlatform({ activeSection, admin, user, darkMode, onToggleDarkMode, apiStatus }) {
  const props = { admin, user, darkMode, onToggleDarkMode, apiStatus };

  switch (activeSection) {
    case "admin-people":
      return <AdminPeople {...props} />;
    case "admin-academics":
      return <AdminAcademics {...props} />;
    case "admin-departments":
      return <AdminDepartments {...props} />;
    case "admin-analytics":
      return <AdminAnalytics {...props} />;
    case "admin-operations":
      return <AdminOperations {...props} />;
    case "admin-system":
      return <AdminSystem {...props} />;
    case "admin-support":
      return <AdminSupport {...props} />;
    default:
      return <AdminDashboardHome {...props} />;
  }
}
