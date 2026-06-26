import { useEffect, useMemo, useState } from "react";

import { uploadFacultyNote } from "../../api/client.js";
import { FPanel, UploadZone } from "./shared.jsx";

export default function FacultyContent({ faculty, department }) {
  const courses = faculty?.courses || [];
  const [localUploads, setLocalUploads] = useState(faculty.uploads || { notes: [], pdfs: [], videos: [] });
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [semester, setSemester] = useState(courses[0]?.semester || "5");
  const [subjectId, setSubjectId] = useState(courses[0]?.subjectId || "");
  const [uploadType, setUploadType] = useState("notes");
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  const semesters = useMemo(
    () => [...new Set(courses.map((course) => String(course.semester)))].sort((a, b) => Number(a) - Number(b)),
    [courses]
  );

  const subjectsForSemester = useMemo(
    () => courses.filter((course) => String(course.semester) === String(semester)),
    [courses, semester]
  );

  useEffect(() => {
    if (!courses.length) return;
    if (!semester) setSemester(String(courses[0].semester));
    if (!subjectId) {
      const initial = courses.find((course) => String(course.semester) === String(semester)) || courses[0];
      setSubjectId(initial?.subjectId || "");
    }
  }, [courses, semester, subjectId]);

  async function handleUpload(file, label) {
    if (!file) return;
    if (!title.trim()) {
      setStatus("Enter a title before uploading.");
      return;
    }
    if (!subjectId) {
      setStatus("Select a subject before uploading.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("subjectId", subjectId);
    formData.append("semester", semester);

    setUploading(true);
    setStatus("");
    try {
      const response = await uploadFacultyNote(formData);
      const note = response.note;
      const key = label.includes("PDF") ? "pdfs" : label.includes("Video") ? "videos" : "notes";
      const entry = {
        id: note.id,
        subject: note.subjectName,
        title: note.title,
        type: label,
        uploadDate: note.uploadDate,
      };
      setLocalUploads((current) => ({ ...current, [key]: [entry, ...(current[key] || [])] }));
      setTitle("");
      setDescription("");
      setStatus("Upload saved. Students in your department can now access this note.");
      setUploadType(key === "pdfs" ? "pdf" : key === "videos" ? "video" : "notes");
    } catch (error) {
      setStatus(error.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  const acceptByType = {
    notes: ".doc,.docx,.txt,.md",
    pdf: ".pdf",
    video: "video/*",
  };

  return (
    <div className="grid gap-5">
      <FPanel title="Content Studio" subtitle={`Upload for ${department.shortName} only`}>
        <div className="mb-5 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 md:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Title</span>
            <input
              className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Unit 3 - Process Scheduling Notes"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Semester</span>
            <select
              className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
              value={semester}
              onChange={(event) => {
                setSemester(event.target.value);
                const firstSubject = courses.find((course) => String(course.semester) === event.target.value);
                setSubjectId(firstSubject?.subjectId || "");
              }}
            >
              {semesters.map((value) => (
                <option key={value} value={value}>
                  Semester {value}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Subject</span>
            <select
              className="rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
              value={subjectId}
              onChange={(event) => setSubjectId(event.target.value)}
            >
              {subjectsForSemester.map((course) => (
                <option key={course.subjectId} value={course.subjectId}>
                  {course.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Description</span>
            <textarea
              className="min-h-20 rounded-md border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief summary for students"
            />
          </label>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {[
            { id: "notes", label: "Notes" },
            { id: "pdf", label: "PDFs" },
            { id: "video", label: "Videos" },
          ].map((option) => (
            <button
              key={option.id}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                uploadType === option.id
                  ? "bg-amber-600 text-white"
                  : "border border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              }`}
              onClick={() => setUploadType(option.id)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>

        <UploadZone
          accept={acceptByType[uploadType]}
          disabled={uploading}
          items={localUploads[uploadType === "pdf" ? "pdfs" : uploadType === "video" ? "videos" : "notes"]}
          label={uploadType === "pdf" ? "Upload PDFs" : uploadType === "video" ? "Upload Videos" : "Upload Notes"}
          onUpload={handleUpload}
        />
        {uploading && <p className="mt-3 text-sm text-amber-600">Uploading and saving to database…</p>}
        {status && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{status}</p>}
      </FPanel>
    </div>
  );
}
