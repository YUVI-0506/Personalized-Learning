import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  GraduationCap,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

import { DEFAULT_USERS, DEPARTMENTS, ROLE_LABELS } from "../config/auth.js";

const ROLE_TABS = [
  { id: "student", icon: GraduationCap, gradient: "from-mint/30 to-lagoon/20" },
  { id: "faculty", icon: Users, gradient: "from-saffron/30 to-clay/20" },
  { id: "admin", icon: ShieldCheck, gradient: "from-grape/30 to-lagoon/20" },
];

const floatingOrbs = [
  { size: 280, x: "8%", y: "12%", color: "rgba(47,168,124,0.18)", delay: 0 },
  { size: 220, x: "78%", y: "8%", color: "rgba(34,124,157,0.16)", delay: 0.4 },
  { size: 180, x: "65%", y: "72%", color: "rgba(243,178,59,0.14)", delay: 0.8 },
  { size: 140, x: "18%", y: "78%", color: "rgba(109,91,208,0.12)", delay: 1.2 },
];

export default function LoginPage({ onLogin, onRegister, loading, error }) {
  const [activeRole, setActiveRole] = useState("student");
  const [selectedUser, setSelectedUser] = useState(DEFAULT_USERS.student[0]);
  const [email, setEmail] = useState(DEFAULT_USERS.student[0].email);
  const [password, setPassword] = useState(DEFAULT_USERS.student[0].password);
  const [showRegister, setShowRegister] = useState(false);
  const [registration, setRegistration] = useState({
    name: "",
    email: "",
    password: "",
    departmentId: DEPARTMENTS[0].id,
    semester: 1,
    targetRole: "Software Engineer",
  });

  function switchRole(role) {
    setActiveRole(role);
    const users = DEFAULT_USERS[role];
    const first = users[0];
    setSelectedUser(first);
    setEmail(first.email);
    setPassword(first.password);
    setShowRegister(false);
  }

  function selectUser(user) {
    setSelectedUser(user);
    setEmail(user.email);
    setPassword(user.password);
  }

  function handleSubmit(event) {
    event.preventDefault();
    onLogin({ email, password, role: activeRole });
  }

  const deptName = DEPARTMENTS.find((d) => d.id === registration.departmentId)?.name || DEPARTMENTS[0].name;

  return (
    <main className="login-scene relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      {floatingOrbs.map((orb) => (
        <motion.div
          key={`${orb.x}-${orb.y}`}
          animate={{ y: [0, -18, 0], scale: [1, 1.06, 1] }}
          className="pointer-events-none absolute rounded-full blur-3xl"
          initial={{ opacity: 0 }}
          style={{ width: orb.size, height: orb.size, left: orb.x, top: orb.y, background: orb.color }}
          transition={{ duration: 8, repeat: Infinity, delay: orb.delay, ease: "easeInOut" }}
        />
      ))}

      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-5xl"
        initial={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="mb-8 text-center">
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-mint to-lagoon text-2xl font-black text-white shadow-lg shadow-mint/25"
            initial={{ opacity: 0, scale: 0.8 }}
            transition={{ delay: 0.1 }}
          >
            L
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Learnova AI</h1>
          <p className="mt-2 text-sm text-ink/60 sm:text-base">Personalized Learning Ecosystem</p>
        </div>

        <div className="glass-card overflow-hidden rounded-3xl border border-white/40 shadow-2xl shadow-ink/10">
          <div className="grid lg:grid-cols-[1fr_1.1fr]">
            <div className="relative hidden border-r border-white/30 bg-gradient-to-br from-ink/90 via-ink/80 to-lagoon/70 p-8 text-white lg:block">
              <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%23ffffff%22 stroke-opacity=%220.06%22%3E%3Cpath d=%22M0 30h60M30 0v60%22/%3E%3C/g%3E%3C/svg%3E')] opacity-60" />
              <div className="relative">
                <Sparkles className="text-mint" size={28} />
                <h2 className="mt-4 text-2xl font-semibold">Learn smarter with AI</h2>
                <p className="mt-3 text-sm leading-7 text-white/70">
                  Role-based dashboards for students, faculty, and administrators — with department-wise subjects, notes, quizzes, and assignments.
                </p>
                <div className="mt-8 grid gap-3">
                  {[
                    { label: "Departments", value: "11" },
                    { label: "AI Modules", value: "13" },
                    { label: "Secure Auth", value: "JWT + RBAC" },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-white/10 bg-white/8 px-4 py-3 backdrop-blur">
                      <p className="text-xs uppercase tracking-wider text-white/50">{stat.label}</p>
                      <p className="text-xl font-semibold">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-mint/15 text-mint">
                  <LockKeyhole size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-ink">Sign in</h2>
                  <p className="text-sm text-ink/55">Select your role to continue</p>
                </div>
              </div>

              <div className="mb-5 grid grid-cols-3 gap-2">
                {ROLE_TABS.map(({ id, icon: Icon }) => {
                  const active = activeRole === id;
                  return (
                    <button
                      key={id}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold transition-all sm:text-sm ${
                        active
                          ? "border-mint/40 bg-mint/12 text-ink shadow-md shadow-mint/10"
                          : "border-ink/8 bg-white/50 text-ink/55 hover:border-lagoon/30 hover:text-ink"
                      }`}
                      onClick={() => switchRole(id)}
                      type="button"
                    >
                      <Icon size={18} />
                      {ROLE_LABELS[id]}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRole}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  initial={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.2 }}
                >
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink/45">
                    {ROLE_LABELS[activeRole]} accounts
                  </p>
                  <div className="mb-4 grid gap-2">
                    {DEFAULT_USERS[activeRole].map((user) => {
                      const active = selectedUser.email === user.email;
                      return (
                        <button
                          key={user.email}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all ${
                            active
                              ? "border-ink bg-ink text-white shadow-md"
                              : "border-ink/10 bg-white/60 text-ink hover:border-lagoon/40"
                          }`}
                          onClick={() => selectUser(user)}
                          type="button"
                        >
                          <span>
                            <span className="block text-sm font-semibold">{user.name}</span>
                            <span className={`block text-xs ${active ? "text-white/60" : "text-ink/50"}`}>{user.email}</span>
                          </span>
                          <UserRound size={16} />
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              <form className="grid gap-3" onSubmit={handleSubmit}>
                <input
                  autoComplete="email"
                  className="glass-input h-11 rounded-xl px-4 text-sm text-ink"
                  placeholder="Email address"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  autoComplete="current-password"
                  className="glass-input h-11 rounded-xl px-4 text-sm text-ink"
                  placeholder="Password"
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                {error && (
                  <motion.p
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-clay/12 px-3 py-2 text-sm text-clay"
                    initial={{ opacity: 0, y: -4 }}
                  >
                    {error}
                  </motion.p>
                )}

                <button
                  className="group mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-mint to-lagoon text-sm font-semibold text-white shadow-lg shadow-mint/20 transition hover:shadow-xl hover:shadow-mint/30 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? "Signing in…" : `Enter ${ROLE_LABELS[activeRole]} Dashboard`}
                  {!loading && <ArrowRight className="transition group-hover:translate-x-0.5" size={16} />}
                </button>
              </form>

              {activeRole === "student" && (
                <>
                  <button
                    className="mt-4 w-full rounded-xl border border-ink/10 py-2.5 text-sm font-semibold text-ink/70 transition hover:border-lagoon/30 hover:text-ink"
                    onClick={() => setShowRegister((v) => !v)}
                    type="button"
                  >
                    {showRegister ? "Hide Registration" : "Register as New Student"}
                  </button>

                  <AnimatePresence>
                    {showRegister && (
                      <motion.div
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white/50 p-4"
                        exit={{ opacity: 0, height: 0 }}
                        initial={{ opacity: 0, height: 0 }}
                      >
                        <p className="mb-3 text-sm font-semibold text-ink">Student Registration</p>
                        <div className="grid gap-2">
                          {[
                            ["name", "Full name", "text"],
                            ["email", "Email", "email"],
                            ["password", "Password (min 8 chars)", "password"],
                            ["targetRole", "Target career role", "text"],
                          ].map(([key, placeholder, type]) => (
                            <input
                              key={key}
                              className="glass-input h-10 rounded-lg px-3 text-sm"
                              placeholder={placeholder}
                              type={type}
                              value={registration[key]}
                              onChange={(e) => setRegistration((v) => ({ ...v, [key]: e.target.value }))}
                            />
                          ))}
                          <label className="text-xs font-semibold text-ink/55">Department *</label>
                          <select
                            className="glass-input h-10 rounded-lg px-3 text-sm"
                            value={registration.departmentId}
                            onChange={(e) => setRegistration((v) => ({ ...v, departmentId: e.target.value }))}
                          >
                            {DEPARTMENTS.map((dept) => (
                              <option key={dept.id} value={dept.id}>
                                {dept.name}
                              </option>
                            ))}
                          </select>
                          <input
                            className="glass-input h-10 rounded-lg px-3 text-sm"
                            max="8"
                            min="1"
                            type="number"
                            value={registration.semester}
                            onChange={(e) => setRegistration((v) => ({ ...v, semester: Number(e.target.value) }))}
                          />
                          <button
                            className="mt-1 h-10 rounded-lg bg-ink text-sm font-semibold text-white transition hover:bg-lagoon"
                            disabled={loading}
                            onClick={() =>
                              onRegister({
                                ...registration,
                                department: deptName,
                                branch: deptName,
                                role: "student",
                              })
                            }
                            type="button"
                          >
                            Create Account
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
