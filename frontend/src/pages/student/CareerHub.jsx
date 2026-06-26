import { useState } from "react";
import { BriefcaseBusiness, FileText, Gauge, MicVocal, Rocket, Target } from "lucide-react";

import AiResultView from "../../components/AiResultView.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import ProgressBar from "../../components/ProgressBar.jsx";
import MetricCard from "../../components/MetricCard.jsx";
import { Panel } from "./shared.jsx";

export default function CareerHub({ data, runAiTool, department }) {
  const { dashboard, twin, placementPrep } = data;
  const [resume, setResume] = useState(
    "Yuvraj Patekar · CSE student. Skills: Python, React, SQL, ML. Project: AI learning dashboard with 82% prediction accuracy."
  );
  const [resumeDraft, setResumeDraft] = useState("");
  const [interviewAnswer, setInterviewAnswer] = useState("I built a Flask and React adaptive learning dashboard with role-based AI tools.");
  const [atsResult, setAtsResult] = useState(null);
  const [careerResult, setCareerResult] = useState(null);
  const [builderResult, setBuilderResult] = useState(null);
  const [internshipResult, setInternshipResult] = useState(null);
  const [coachResult, setCoachResult] = useState(null);
  const [loading, setLoading] = useState("");

  async function runTool(tool, payload, setter) {
    setLoading(tool);
    const result = await runAiTool(tool, payload);
    setter(result);
    setLoading("");
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard icon={Gauge} label="Skill Readiness" value={dashboard.scores.careerReadinessScore} tone="lagoon" caption="Technical and soft skills combined." />
        <MetricCard icon={FileText} label="Resume Score" value={dashboard.careerAnalytics.resumeScore} tone="mint" caption="ATS and content quality." />
        <MetricCard icon={MicVocal} label="Mock Interview" value={dashboard.careerAnalytics.mockInterviewScore} tone="clay" caption="Communication and technical depth." />
      </div>

      <Panel title="AI Resume Analyzer & ATS Score" eyebrow="Career prep">
        <textarea
          className="min-h-[120px] w-full rounded-xl border border-ink/10 bg-paper/80 p-3 text-sm text-ink"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          aria-label="Resume text"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60" disabled={loading === "resume-analyzer"} onClick={() => runTool("resume-analyzer", { resume }, setAtsResult)} type="button">
            Analyze Resume
          </button>
          <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={loading === "ats-score"} onClick={() => runTool("ats-score", { resume }, setAtsResult)} type="button">
            Get ATS Score
          </button>
        </div>
        {loading === "resume-analyzer" || loading === "ats-score" ? <div className="mt-4"><LoadingSpinner /></div> : null}
        {atsResult && <AiResultView title="Resume / ATS Analysis" result={atsResult} />}
      </Panel>

      <Panel title="AI Resume Builder" eyebrow="Structured draft">
        <input
          className="mb-3 w-full rounded-xl border border-ink/10 bg-paper/80 p-3 text-sm text-ink"
          placeholder="Name, branch, skills (comma separated)"
          value={resumeDraft}
          onChange={(e) => setResumeDraft(e.target.value)}
          aria-label="Resume builder input"
        />
        <button
          className="rounded-xl bg-lagoon px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          disabled={loading === "resume-builder"}
          onClick={() =>
            runTool(
              "resume-builder",
              {
                name: dashboard.student.name,
                targetRole: dashboard.student.targetRole,
                skills: resumeDraft.split(",").map((item) => item.trim()).filter(Boolean),
              },
              setBuilderResult
            )
          }
          type="button"
        >
          Build Resume
        </button>
        {builderResult && <AiResultView title="AI Resume Builder" result={builderResult} />}
      </Panel>

      <Panel title="Skill Gap Analysis" eyebrow={dashboard.student.targetRole}>
        <div className="grid gap-4">
          {twin.skillGaps.map((skill) => (
            <ProgressBar key={skill.name} value={skill.current} label={skill.name} detail={`Gap ${skill.gap} pts → ${skill.target}%`} tone={skill.gap > 20 ? "clay" : "mint"} />
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="AI Career Mentor"
          eyebrow="Recommendations"
          action={
            <button className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={loading === "career-mentor"} onClick={() => runTool("career-mentor", { targetRole: dashboard.student.targetRole, interests: [department?.shortName || "CSE", "AI", "Full Stack"] }, setCareerResult)} type="button">
              Analyze
            </button>
          }
        >
          {loading === "career-mentor" && <LoadingSpinner />}
          {careerResult?.careerRecommendation?.map((role) => (
            <div key={role} className="mb-2 rounded-xl border border-ink/8 bg-paper/80 px-4 py-3 font-semibold text-ink">{role}</div>
          )) || (
            <div className="grid gap-2">
              {["AI Engineer", "Full Stack Developer", "Data Analyst"].map((role) => (
                <div key={role} className="rounded-xl border border-ink/8 bg-paper/80 px-4 py-3 text-sm font-semibold text-ink">{role}</div>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title="AI Internship Finder"
          eyebrow={department?.shortName || "Department"}
          action={
            <button className="rounded-xl bg-mint px-3 py-2 text-sm font-semibold text-ink disabled:opacity-60" disabled={loading === "internship-finder"} onClick={() => runTool("internship-finder", { department: department?.shortName, skills: ["Python", "React", "SQL"] }, setInternshipResult)} type="button">
              Find Matches
            </button>
          }
        >
          {internshipResult ? (
            <AiResultView title="Internship Matches" result={internshipResult} />
          ) : (
            <div className="grid gap-3">
              {placementPrep.companies.slice(0, 4).map((c) => (
                <div key={c.name} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{c.name}</p>
                      <p className="text-sm text-ink/55">{c.focus[0] || "Intern"}</p>
                    </div>
                    <span className="text-sm font-bold text-mint">{c.readiness}%</span>
                  </div>
                  <ProgressBar value={c.readiness} tone="mint" />
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="AI Interview Coach" eyebrow="Practice loop">
        <textarea
          className="min-h-[90px] w-full rounded-xl border border-ink/10 bg-paper/80 p-3 text-sm text-ink"
          value={interviewAnswer}
          onChange={(e) => setInterviewAnswer(e.target.value)}
          aria-label="Interview answer"
        />
        <button
          className="mt-3 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          disabled={loading === "interview-coach"}
          onClick={() => runTool("interview-coach", { role: dashboard.student.targetRole, answer: interviewAnswer }, setCoachResult)}
          type="button"
        >
          Get Coaching Feedback
        </button>
        {coachResult && <AiResultView title="Interview Coach" result={coachResult} />}
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            { label: "Projects", value: dashboard.careerAnalytics.projects, icon: Rocket },
            { label: "GitHub Activity", value: `${dashboard.careerAnalytics.githubActivity}%`, icon: Target },
            { label: "Certifications", value: dashboard.careerAnalytics.certifications, icon: BriefcaseBusiness },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
                <Icon className="text-lagoon" size={22} />
                <p className="mt-3 text-sm text-ink/55">{item.label}</p>
                <p className="text-2xl font-bold text-ink">{item.value}</p>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
