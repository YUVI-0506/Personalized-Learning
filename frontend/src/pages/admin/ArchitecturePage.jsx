import { motion } from "framer-motion";
import { ArrowDown, Database, Lock, Server, Zap, Cpu, HardDrive, Globe } from "lucide-react";

export default function ArchitecturePage({ darkMode }) {
  const layers = [
    {
      name: "Frontend",
      icon: Globe,
      color: "from-blue-500 to-cyan-500",
      description: "React + Vite + TailwindCSS",
      details: ["Single Page Application", "Component-based UI", "Real-time updates", "Dark mode support"],
    },
    {
      name: "Backend API",
      icon: Server,
      color: "from-indigo-500 to-purple-500",
      description: "Flask + Python",
      details: ["RESTful endpoints", "Blueprint architecture", "Middleware pipeline", "Async processing"],
    },
    {
      name: "Authentication",
      icon: Lock,
      color: "from-emerald-500 to-teal-500",
      description: "JWT + RBAC",
      details: ["Access & Refresh tokens", "Role-based access control", "CSRF protection", "Password hashing (bcrypt)"],
    },
    {
      name: "AI Services",
      icon: Cpu,
      color: "from-amber-500 to-orange-500",
      description: "Gemini AI Integration",
      details: ["AI Tutor", "Resume Analyzer", "Interview Coach", "Quiz Generator"],
    },
    {
      name: "Database",
      icon: Database,
      color: "from-rose-500 to-pink-500",
      description: "MySQL",
      details: ["User management", "Academic data", "AI artifacts", "Subscription tracking"],
    },
    {
      name: "Cache Layer",
      icon: HardDrive,
      color: "from-violet-500 to-purple-500",
      description: "Redis",
      details: ["AI response caching", "Dashboard caching", "Quiz caching", "Session storage"],
    },
  ];

  const features = [
    { name: "Rate Limiting", status: "Implemented", icon: Zap },
    { name: "Request Logging", status: "Implemented", icon: Server },
    { name: "Error Handling", status: "Centralized", icon: Lock },
    { name: "API Documentation", status: "Swagger/OpenAPI", icon: Globe },
    { name: "CORS Protection", status: "Enabled", icon: Lock },
    { name: "CSRF Protection", status: "Enabled", icon: Lock },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">System Architecture</p>
        <h1 className="mt-2 text-4xl font-bold">Learnovia AI Architecture</h1>
        <p className="mt-3 max-w-2xl text-base text-indigo-100/80">
          Production-ready scalable architecture with security, caching, and monitoring.
        </p>
      </div>

      <div className="space-y-6">
        {layers.map((layer, index) => {
          const Icon = layer.icon;
          return (
            <motion.div
              key={layer.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start gap-4">
                <div className={`grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-br ${layer.color} text-white shadow-lg`}>
                  <Icon size={28} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{layer.name}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{layer.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {layer.details.map((detail) => (
                      <span
                        key={detail}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {detail}
                      </span>
                    ))}
                  </div>
                </div>
                {index < layers.length - 1 && (
                  <div className="hidden lg:block">
                    <ArrowDown className="text-slate-400" size={24} />
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Security & Performance Features</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.name} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                  <Icon size={20} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{feature.name}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{feature.status}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">API Documentation</h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Interactive API documentation available at <code className="rounded bg-slate-100 px-2 py-1 text-xs font-mono dark:bg-slate-800">/api/docs</code>
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="font-semibold text-slate-900 dark:text-white">Swagger UI</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">Interactive API explorer</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="font-semibold text-slate-900 dark:text-white">OpenAPI Spec</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">JSON schema at /api/docs.json</p>
          </div>
        </div>
      </div>
    </div>
  );
}
