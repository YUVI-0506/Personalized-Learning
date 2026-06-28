import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

import {
  clearAuthSession,
  getAcademics,
  getAdminDashboard,
  getCodingHub,
  getDashboard,
  getFacultyDashboard,
  getGamification,
  getLearningPath,
  getLearningAnalytics,
  getMarketFeedbackDashboard,
  getMe,
  getRevenueDashboard,
  getPlacementPrep,
  getRecommendations,
  getTwin,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  runAiTool as runAiToolRequest,
  saveAuthSession,
} from "./api/client.js";
import { defaultDashboardSection } from "./config/auth.js";
import {
  fallbackAcademics,
  fallbackAdmin,
  fallbackCoding,
  fallbackDashboard,
  fallbackFaculty,
  fallbackGamification,
  fallbackLearningAnalytics,
  fallbackPath,
  fallbackPlacementPrep,
  fallbackRecommendations,
  fallbackTwin,
} from "./data/fallback.js";
import { fallbackFacultyDashboard } from "./data/fallbackFacultyDashboard.js";
import { fallbackAdminDashboard } from "./data/fallbackAdminDashboard.js";
import { fallbackMarketFeedback, mergeLocalFeedbackWithFallback } from "./data/fallbackMarketFeedback.js";
import { fallbackRevenue } from "./data/fallbackRevenue.js";
import AdminShell from "./components/AdminShell.jsx";
import AdminPlatform from "./pages/admin/AdminPlatform.jsx";
import FacultyShell from "./components/FacultyShell.jsx";
import FacultyPlatform from "./pages/faculty/FacultyPlatform.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { fallbackAi } from "./utils/fallbackAi.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [apiStatus, setApiStatus] = useState("demo");
  const [data, setData] = useState({
    dashboard: fallbackDashboard,
    twin: fallbackTwin,
    recommendations: fallbackRecommendations,
    path: fallbackPath,
    faculty: fallbackFacultyDashboard,
    admin: fallbackAdminDashboard,
    learningAnalytics: fallbackLearningAnalytics,
    academics: fallbackAcademics,
    coding: fallbackCoding,
    placementPrep: fallbackPlacementPrep,
    gamification: fallbackGamification,
    marketFeedback: fallbackMarketFeedback,
    revenue: fallbackRevenue,
  });
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("learnova_theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("learnova_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const token = localStorage.getItem("learnova_token");
    if (!token) {
      setAuthReady(true);
      return;
    }
    getMe()
      .then((response) => {
        setUser(response.user);
        setActiveSection(defaultDashboardSection(response.user.role));
        setApiStatus("live");
      })
      .catch(() => {
        clearAuthSession();
      })
      .finally(() => setAuthReady(true));
  }, []);

  async function handleLogin({ email, password, role }) {
    setLoading(true);
    setLoginError("");
    try {
      const response = await loginRequest(email, password);
      if (response.user.role !== role) {
        throw new Error(`This account is registered as ${response.user.role}, not ${role}.`);
      }
      saveAuthSession(response);
      setUser(response.user);
      setActiveSection(defaultDashboardSection(response.user.role));
      setApiStatus("live");
    } catch (err) {
      setLoginError(err.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleSubscriptionChange = useCallback((newSubscription) => {
    setUser((prev) => ({
      ...prev,
      subscription: newSubscription,
    }));
  }, []);

  async function handleRegister(payload) {
    setLoading(true);
    setLoginError("");
    try {
      const response = await registerRequest(payload);
      saveAuthSession(response);
      setUser(response.user);
      setActiveSection(defaultDashboardSection(response.user.role));
      setApiStatus("live");
    } catch (err) {
      setLoginError(err.message || "Registration failed. Ensure the database is running.");
    } finally {
      setLoading(false);
    }
  }

  const loadData = useCallback(async () => {
    if (!user) return;
    const isStudent = user.role === "student";
    const deptFilter = user.department || undefined;

    try {
      const academics = await getAcademics(deptFilter);

      if (user.role === "faculty") {
        const facultyDashboard = await getFacultyDashboard();
        setData((current) => ({
          ...current,
          academics,
          faculty: facultyDashboard,
        }));
        setApiStatus("live");
        return;
      }

      if (user.role === "admin") {
        const [adminDashboard, marketFeedback, revenue] = await Promise.all([
          getAdminDashboard(),
          getMarketFeedbackDashboard(),
          getRevenueDashboard(),
        ]);
        setData((current) => ({
          ...current,
          academics,
          admin: adminDashboard,
          marketFeedback,
          revenue,
        }));
        setApiStatus("live");
        return;
      }

      if (!isStudent) {
        setData((current) => ({ ...current, academics }));
        setApiStatus("live");
        return;
      }

      const [
        dashboard,
        twin,
        recommendations,
        path,
        learningAnalytics,
        coding,
        placementPrep,
        gamification,
      ] = await Promise.all([
        getDashboard(),
        getTwin(),
        getRecommendations(),
        getLearningPath(),
        getLearningAnalytics(),
        getCodingHub(),
        getPlacementPrep(),
        getGamification(),
      ]);

      setData({
        dashboard,
        twin,
        recommendations,
        path,
        faculty: fallbackFaculty,
        admin: fallbackAdmin,
        learningAnalytics,
        academics,
        coding,
        placementPrep,
        gamification,
      });
      setApiStatus("live");
    } catch (_err) {
      setData((current) => ({
        ...current,
        academics: fallbackAcademics,
        faculty: user.role === "faculty" ? fallbackFacultyDashboard : current.faculty,
        admin: user.role === "admin" ? fallbackAdminDashboard : current.admin,
        marketFeedback: user.role === "admin" ? mergeLocalFeedbackWithFallback() : current.marketFeedback,
        revenue: user.role === "admin" ? fallbackRevenue : current.revenue,
        dashboard: isStudent ? fallbackDashboard : current.dashboard,
        twin: isStudent ? fallbackTwin : current.twin,
        recommendations: isStudent ? fallbackRecommendations : current.recommendations,
        path: isStudent ? fallbackPath : current.path,
        learningAnalytics: isStudent ? fallbackLearningAnalytics : current.learningAnalytics,
        coding: isStudent ? fallbackCoding : current.coding,
        placementPrep: isStudent ? fallbackPlacementPrep : current.placementPrep,
        gamification: isStudent ? fallbackGamification : current.gamification,
      }));
      setApiStatus("demo");
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);


  const runAiTool = useCallback(
    async (tool, payload) => {
      try {
        const response = await runAiToolRequest(tool, payload);
        setApiStatus("live");
        return response;
      } catch (err) {
        setApiStatus("demo");
        return fallbackAi(tool, payload);
      }
    },
    []
  );

  async function handleLogout() {
    await logoutRequest();
    setUser(null);
    setActiveSection("dashboard");
    setLoginError("");
  }

  const statusLabel = useMemo(() => (apiStatus === "live" ? "Live API" : "Demo Data"), [apiStatus]);

  const dashboardTitle = useMemo(() => {
    if (user?.role === "faculty") return "Faculty Dashboard";
    if (user?.role === "admin") return "Admin Dashboard";
    return data.dashboard?.student?.name || user?.name || "Student Dashboard";
  }, [user, data.dashboard]);

  if (!authReady) {
    return (
      <main className="login-scene grid min-h-screen place-items-center">
        <p className="text-sm text-ink/60">Loading session…</p>
      </main>
    );
  }

  if (!user) {
    return <LoginPage onLogin={handleLogin} onRegister={handleRegister} loading={loading} error={loginError} />;
  }

  if (user.role === "faculty") {
    return (
      <FacultyShell active={activeSection} onChange={setActiveSection} user={user} onLogout={handleLogout}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            <FacultyPlatform
              activeSection={activeSection}
              faculty={data.faculty}
              user={user}
              runAiTool={runAiTool}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((value) => !value)}
              onSubscriptionChange={handleSubscriptionChange}
            />
          </motion.div>
        </AnimatePresence>
      </FacultyShell>
    );
  }

  if (user.role === "admin") {
    return (
      <AdminShell active={activeSection} onChange={setActiveSection} user={user} onLogout={handleLogout}>
        <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
          <button
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-900"
            onClick={() => setDarkMode((value) => !value)}
            title={darkMode ? "Light mode" : "Dark mode"}
            type="button"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <span className="rounded-full bg-cyan-500/15 px-3 py-1.5 text-sm font-semibold text-cyan-700 dark:text-cyan-300">{statusLabel}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            <AdminPlatform
              activeSection={activeSection}
              admin={data.admin}
              user={user}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((value) => !value)}
              apiStatus={apiStatus}
              marketFeedback={data.marketFeedback}
              revenue={data.revenue}
            />
          </motion.div>
        </AnimatePresence>
      </AdminShell>
    );
  }

  return (
    <div className="min-h-screen xl:flex">
      <Sidebar active={activeSection} onChange={setActiveSection} user={user} onLogout={handleLogout} darkMode={darkMode} />
      <main className="min-w-0 flex-1 student-surface">
        <div className="mx-auto max-w-[1500px] px-4 py-4 sm:px-6 lg:py-6">
          <div className="mb-4 flex flex-col gap-3 rounded-lg border border-ink/10 bg-white/82 p-3 shadow-soft backdrop-blur md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-lagoon">Student Dashboard</p>
              <h1 className="text-2xl font-semibold text-ink">{dashboardTitle}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-paper text-ink transition hover:bg-ink hover:text-white"
                onClick={() => setDarkMode((value) => !value)}
                title={darkMode ? "Light mode" : "Dark mode"}
                type="button"
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <span className="rounded-full bg-mint/14 px-3 py-1.5 text-sm font-semibold text-mint">{statusLabel}</span>
              <span className="rounded-full bg-ink px-3 py-1.5 text-sm font-semibold capitalize text-white">{user.role}</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <Dashboard
                activeSection={activeSection}
                data={data}
                user={user}
                runAiTool={runAiTool}
                onNavigate={setActiveSection}
                darkMode={darkMode}
                onToggleDarkMode={() => setDarkMode((value) => !value)}
                onSubscriptionChange={handleSubscriptionChange}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
