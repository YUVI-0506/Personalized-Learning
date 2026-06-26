import { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, ClipboardList, Download, Eye, FileQuestion, FileText, PlayCircle, Search } from "lucide-react";

import { fetchAuthenticatedFile, getStudentNotes } from "../../api/client.js";
import AiResultView from "../../components/AiResultView.jsx";
import LoadingSpinner from "../../components/LoadingSpinner.jsx";
import MiniChart from "../../components/MiniChart.jsx";
import { filterMaterialsByDepartment, getDepartmentSubjects } from "../../utils/department.js";
import { Panel } from "./shared.jsx";

const MATERIAL_ICONS = {
  Notes: FileText,
  "Video Lectures": PlayCircle,
  Assignments: ClipboardList,
  MCQs: FileQuestion,
};

function formatUploadDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function StudyHub({ data, department, user, onNavigate, runAiTool }) {
  const subjects = getDepartmentSubjects(department);
  const materials = filterMaterialsByDepartment(
    department?.materials?.length ? department.materials : data.academics.featuredMaterials,
    department
  );
  const attendance = data.dashboard.attendanceTrend;
  const [examTopic, setExamTopic] = useState(subjects[0]?.name || "Semester Exam");
  const [revisionTopics, setRevisionTopics] = useState(subjects.slice(0, 3).map((s) => s.name).join(", "));
  const [examResult, setExamResult] = useState(null);
  const [revisionResult, setRevisionResult] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState("");
  const [notesLoading, setNotesLoading] = useState(true);
  const [facultyNotes, setFacultyNotes] = useState([]);
  const [notesError, setNotesError] = useState("");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [semesterFilter, setSemesterFilter] = useState(String(data.dashboard?.student?.semester || user?.semester || "all"));
  const [sortBy, setSortBy] = useState("latest");
  const [previewUrl, setPreviewUrl] = useState("");

  const subjectOptions = useMemo(() => {
    const fromNotes = facultyNotes.map((note) => ({ id: note.subjectId, name: note.subjectName }));
    const fromDept = subjects.map((subject) => ({ id: subject.id, name: subject.name }));
    const merged = [...fromNotes, ...fromDept];
    const unique = new Map();
    merged.forEach((item) => {
      if (item.id) unique.set(item.id, item);
    });
    return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [facultyNotes, subjects]);

  const semesterOptions = useMemo(() => {
    const values = new Set(subjects.map((subject) => String(subject.semester)));
    facultyNotes.forEach((note) => values.add(String(note.semester)));
    return [...values].sort((a, b) => Number(a) - Number(b));
  }, [facultyNotes, subjects]);

  useEffect(() => {
    let active = true;
    async function loadNotes() {
      setNotesLoading(true);
      setNotesError("");
      try {
        const response = await getStudentNotes({
          search: search.trim() || undefined,
          subject: subjectFilter !== "all" ? subjectFilter : undefined,
          semester: semesterFilter === "all" ? "all" : semesterFilter,
          sort: sortBy,
        });
        if (active) setFacultyNotes(response.notes || []);
      } catch (error) {
        if (active) {
          setFacultyNotes([]);
          setNotesError(error.message || "Unable to load faculty notes.");
        }
      } finally {
        if (active) setNotesLoading(false);
      }
    }
    loadNotes();
    return () => {
      active = false;
    };
  }, [search, subjectFilter, semesterFilter, sortBy]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function runTool(tool, payload, setter) {
    setLoading(tool);
    const result = await runAiTool(tool, payload);
    setter(result);
    setLoading("");
  }

  async function handlePreview(note) {
    try {
      const blob = await fetchAuthenticatedFile(note.fileUrl);
      const url = URL.createObjectURL(blob);
      setPreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return url;
      });
    } catch (error) {
      setNotesError(error.message || "Preview failed.");
    }
  }

  async function handleDownload(note) {
    try {
      const blob = await fetchAuthenticatedFile(note.fileUrl, { download: true });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = note.originalFilename || note.title;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setNotesError(error.message || "Download failed.");
    }
  }

  return (
    <div className="grid gap-5">
      <Panel title="Faculty Notes" eyebrow="Study Hub · Department materials">
        <div className="mb-4 grid gap-3 lg:grid-cols-4">
          <label className="grid gap-1 text-sm lg:col-span-2">
            <span className="font-semibold text-ink/70">Search Notes</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={16} />
              <input
                className="w-full rounded-xl border border-ink/10 bg-paper/80 py-2.5 pl-9 pr-3 text-sm text-ink"
                placeholder="Search by title, subject, or faculty"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold text-ink/70">Filter by Subject</span>
            <select
              className="rounded-xl border border-ink/10 bg-paper/80 px-3 py-2.5 text-sm text-ink"
              value={subjectFilter}
              onChange={(event) => setSubjectFilter(event.target.value)}
            >
              <option value="all">All subjects</option>
              {subjectOptions.map((subject) => (
                <option key={subject.id || subject.name} value={subject.id || subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold text-ink/70">Filter by Semester</span>
            <select
              className="rounded-xl border border-ink/10 bg-paper/80 px-3 py-2.5 text-sm text-ink"
              value={semesterFilter}
              onChange={(event) => setSemesterFilter(event.target.value)}
            >
              <option value="all">All semesters</option>
              {semesterOptions.map((semester) => (
                <option key={semester} value={semester}>
                  Semester {semester}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink/55">
            Showing notes for {department?.name || user?.department}
            {semesterFilter !== "all" ? ` · Semester ${semesterFilter}` : ""}
          </p>
          <label className="flex items-center gap-2 text-sm text-ink/70">
            <span>Sort</span>
            <select
              className="rounded-xl border border-ink/10 bg-paper/80 px-3 py-2 text-sm text-ink"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="latest">Latest first</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>
        </div>

        {notesLoading && (
          <div className="py-8">
            <LoadingSpinner />
          </div>
        )}

        {!notesLoading && notesError && (
          <div className="rounded-xl border border-saffron/30 bg-saffron/10 p-4 text-sm text-ink">{notesError}</div>
        )}

        {!notesLoading && !notesError && facultyNotes.length === 0 && (
          <div className="rounded-xl border border-dashed border-ink/15 bg-paper/70 p-8 text-center">
            <FileText className="mx-auto text-ink/30" size={32} />
            <p className="mt-3 text-lg font-semibold text-ink">No faculty notes yet</p>
            <p className="mt-2 text-sm text-ink/55">
              Notes uploaded by your department faculty for your semester subjects will appear here.
            </p>
          </div>
        )}

        {!notesLoading && facultyNotes.length > 0 && (
          <div className="grid gap-3">
            {facultyNotes.map((note) => (
              <article key={note.id} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-ink">{note.title}</h3>
                    {note.description && <p className="mt-1 text-sm text-ink/60">{note.description}</p>}
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/55">
                      <span>Faculty: {note.facultyName}</span>
                      <span>Subject: {note.subjectName}</span>
                      <span>Semester: {note.semester}</span>
                      <span>Uploaded: {formatUploadDate(note.uploadDate)}</span>
                      <span>Type: {note.fileType?.toUpperCase() || "FILE"}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {note.previewable && (
                      <button
                        className="inline-flex items-center gap-2 rounded-xl border border-ink/10 px-3 py-2 text-sm font-semibold text-ink hover:border-lagoon/40"
                        onClick={() => handlePreview(note)}
                        type="button"
                      >
                        <Eye size={16} />
                        Preview
                      </button>
                    )}
                    <button
                      className="inline-flex items-center gap-2 rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white"
                      onClick={() => handleDownload(note)}
                      type="button"
                    >
                      <Download size={16} />
                      Download
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {previewUrl && (
          <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-white">
            <div className="flex items-center justify-between border-b border-ink/10 px-4 py-2 text-sm">
              <span className="font-semibold text-ink">Preview</span>
              <button
                className="text-ink/60 hover:text-ink"
                onClick={() =>
                  setPreviewUrl((current) => {
                    if (current) URL.revokeObjectURL(current);
                    return "";
                  })
                }
                type="button"
              >
                Close
              </button>
            </div>
            <iframe className="h-[480px] w-full" src={previewUrl} title="Note preview" />
          </div>
        )}
      </Panel>

      <Panel title="Your Department Subjects" eyebrow={department?.name}>
        <p className="mb-4 text-sm text-ink/60">{department?.focus}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <div key={`${subject.semester}-${subject.name}`} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">{subject.name}</p>
                  <p className="text-xs text-ink/50">Semester {subject.semester}</p>
                </div>
                <BookOpenCheck size={18} className="shrink-0 text-mint" />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Recommended For You" eyebrow="From your learning path">
        <div className="grid gap-3 sm:grid-cols-2">
          {(data.recommendations?.recommendations || data.recommendations?.learningNetflix || []).slice(0, 4).map((item) => (
            <div key={item.id || item.title} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="mt-1 text-sm text-ink/55">{item.type || item.reason || item.tag || "Recommended"}</p>
              {item.match != null && <p className="mt-2 text-xs font-bold text-mint">{item.match}% match</p>}
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="AI Exam Preparation" eyebrow="Countdown strategy">
          <input
            className="mb-3 w-full rounded-xl border border-ink/10 bg-paper/80 p-3 text-sm text-ink"
            value={examTopic}
            onChange={(e) => setExamTopic(e.target.value)}
            aria-label="Exam topic"
          />
          <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={loading === "exam-prep"} onClick={() => runTool("exam-prep", { exam: examTopic, daysLeft: 14, hoursAvailable: 20 }, setExamResult)} type="button">
            Build Exam Plan
          </button>
          {loading === "exam-prep" && <div className="mt-4"><LoadingSpinner /></div>}
          {examResult && <AiResultView title="Exam Preparation" result={examResult} />}
        </Panel>

        <Panel title="AI Smart Revision Planner" eyebrow="Spaced repetition">
          <input
            className="mb-3 w-full rounded-xl border border-ink/10 bg-paper/80 p-3 text-sm text-ink"
            value={revisionTopics}
            onChange={(e) => setRevisionTopics(e.target.value)}
            aria-label="Revision topics"
          />
          <button className="rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-ink disabled:opacity-60" disabled={loading === "revision-planner"} onClick={() => runTool("revision-planner", { topics: revisionTopics }, setRevisionResult)} type="button">
            Generate Revision Plan
          </button>
          {revisionResult && <AiResultView title="Revision Planner" result={revisionResult} />}
        </Panel>
      </div>

      <Panel title="AI Learning Recommendations" eyebrow="Next best actions">
        <button className="rounded-xl bg-lagoon px-4 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={loading === "recommendations"} onClick={() => runTool("recommendations", { studentProfile: { subjects: subjects.map((s) => ({ name: s.name, mastery: 70 })) } }, setRecommendations)} type="button">
          Get Recommendations
        </button>
        {recommendations && <AiResultView title="Learning Recommendations" result={recommendations} />}
      </Panel>

      <Panel title="Attendance" eyebrow="Monthly analytics">
        <MiniChart data={attendance} labelKey="month" valueKey="value" color="#2fa87c" />
      </Panel>

      <Panel
        title="Study Materials"
        eyebrow="Notes · Videos · Assignments · Practice"
        action={
          <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white" onClick={() => onNavigate("ai-tools")} type="button">
            Open AI Suite
          </button>
        }
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {materials.map((pack) => (
            <article key={pack.subject} className="rounded-xl border border-ink/8 bg-paper/80 p-4">
              <h3 className="font-semibold text-ink">{pack.subject}</h3>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {pack.materials?.slice(0, 4).map((material) => {
                  const Icon = MATERIAL_ICONS[material.type] || FileText;
                  return (
                    <button
                      key={`${pack.subject}-${material.title}`}
                      className="rounded-xl border border-ink/8 bg-white p-3 text-left transition hover:border-lagoon/40"
                      onClick={() => onNavigate("ai-tools")}
                      type="button"
                    >
                      <div className="flex items-center gap-2">
                        <Icon size={16} className="text-lagoon" />
                        <span className="text-sm font-semibold text-ink">{material.type}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </Panel>
    </div>
  );
}
