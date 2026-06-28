import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Video, FileText, BookOpen, Play, Pause, Download, Bookmark, Search, Filter, Clock, CheckCircle } from "lucide-react";

import {
  getStudentLectures,
  getStudentMaterials,
  getStudentAssignments,
  getLectureDetail,
  updateLectureProgress,
  addBookmark,
  removeBookmark,
  getBookmarks,
  searchResources,
  getStudentProgress,
} from "../../api/studyMaterials.js";
import PDFViewer from "../../components/PDFViewer.jsx";

export default function LearningResources({ user, darkMode }) {
  const [activeTab, setActiveTab] = useState("lectures");
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [showPDFViewer, setShowPDFViewer] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [lectures, setLectures] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef(null);

  const subjects = ["Data Structures", "Algorithms", "Database Systems", "Operating Systems", "Computer Networks"];

  const loadData = async () => {
    setLoading(true);
    try {
      const [lecturesData, materialsData, assignmentsData, bookmarksData, progressData] = await Promise.all([
        getStudentLectures({ subject: filterSubject }),
        getStudentMaterials({ subject: filterSubject }),
        getStudentAssignments({ subject: filterSubject }),
        getBookmarks(),
        getStudentProgress(),
      ]);
      setLectures(lecturesData.lectures || []);
      setMaterials(materialsData.materials || []);
      setAssignments(assignmentsData.assignments || []);
      setBookmarks(bookmarksData.bookmarks || []);
      setProgress(progressData.progress || []);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterSubject]);

  const handleSearch = async () => {
    if (!searchTerm) {
      loadData();
      return;
    }
    try {
      const results = await searchResources(searchTerm, { subject: filterSubject });
      const lectureResults = results.results.filter((r) => r.type === "lecture");
      const materialResults = results.results.filter((r) => r.type === "material");
      const assignmentResults = results.results.filter((r) => r.type === "assignment");
      setLectures(lectureResults);
      setMaterials(materialResults);
      setAssignments(assignmentResults);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  useEffect(() => {
    if (searchTerm) {
      handleSearch();
    }
  }, [searchTerm]);

  const handleLectureSelect = async (lecture) => {
    try {
      const data = await getLectureDetail(lecture.id);
      setSelectedLecture(data.lecture);
      setVideoProgress(data.progress?.percentage || 0);
      if (data.progress?.last_position && videoRef.current) {
        videoRef.current.currentTime = data.progress.last_position;
      }
    } catch (error) {
      console.error("Failed to load lecture:", error);
    }
  };

  const handleVideoProgress = async () => {
    if (videoRef.current && selectedLecture) {
      const duration = videoRef.current.duration;
      const currentTime = videoRef.current.currentTime;
      const percentage = Math.round((currentTime / duration) * 100);
      setVideoProgress(percentage);

      try {
        await updateLectureProgress(selectedLecture.id, {
          watch_time: Math.round(currentTime),
          percentage,
          last_position: Math.round(currentTime),
        });
      } catch (error) {
        console.error("Failed to update progress:", error);
      }
    }
  };

  const handleBookmark = async (materialType, materialId) => {
    const isBookmarked = bookmarks.some(
      (b) => b.material_type === materialType && b.material_id === materialId
    );
    try {
      if (isBookmarked) {
        await removeBookmark(materialType, materialId);
        setBookmarks(bookmarks.filter((b) => !(b.material_type === materialType && b.material_id === materialId)));
      } else {
        await addBookmark(materialType, materialId);
        setBookmarks([...bookmarks, { material_type: materialType, material_id: materialId }]);
      }
    } catch (error) {
      console.error("Failed to toggle bookmark:", error);
    }
  };

  const isBookmarked = (materialType, materialId) => {
    return bookmarks.some((b) => b.material_type === materialType && b.material_id === materialId);
  };

  const getSubjectProgress = (subject) => {
    const subjectProgress = progress.find((p) => p.subject === subject);
    return subjectProgress?.completion_percentage || 0;
  };

  const tabs = [
    { id: "lectures", label: "Lectures", icon: Video },
    { id: "materials", label: "Study Materials", icon: FileText },
    { id: "assignments", label: "Assignments", icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">Learning Hub</p>
        <h1 className="mt-2 text-4xl font-bold">Learning Resources</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Access lectures, study materials, and assignments uploaded by your faculty.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-purple-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
                type="button"
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64 rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          >
            <option value="">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedLecture && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-50 to-white p-6 shadow-xl dark:from-purple-950/30 dark:to-slate-900"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedLecture.title}</h2>
            <button
              onClick={() => setSelectedLecture(null)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800"
              type="button"
            >
              ✕
            </button>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
            {selectedLecture.video_type === "youtube" ? (
              <iframe
                src={selectedLecture.video_url.replace("watch?v=", "embed/")}
                className="h-full w-full"
                allowFullScreen
                title={selectedLecture.title}
              />
            ) : (
              <video
                ref={videoRef}
                src={selectedLecture.video_url}
                className="h-full w-full"
                controls
                onTimeUpdate={handleVideoProgress}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-purple-600" />
                <span className="text-sm text-slate-600 dark:text-slate-400">{videoProgress}% completed</span>
              </div>
              <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-violet-600 transition-all"
                  style={{ width: `${videoProgress}%` }}
                />
              </div>
            </div>
            <button
              onClick={() => handleBookmark("lecture", selectedLecture.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                isBookmarked("lecture", selectedLecture.id)
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
              type="button"
            >
              <Bookmark size={16} fill={isBookmarked("lecture", selectedLecture.id) ? "currentColor" : "none"} />
              {isBookmarked("lecture", selectedLecture.id) ? "Saved" : "Save"}
            </button>
          </div>
        </motion.div>
      )}

      {activeTab === "lectures" && (
        <div className="grid gap-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-600 dark:text-slate-400">Loading lectures...</p>
            </div>
          ) : lectures.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <Video className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600 dark:text-slate-400">No lectures available yet.</p>
            </div>
          ) : (
            lectures.map((lecture) => {
              const lectureProgress = progress.find((p) => p.subject === lecture.subject);
              const completionPercentage = lectureProgress?.completion_percentage || 0;
              return (
                <motion.div
                  key={lecture.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 transition dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-700"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4 cursor-pointer flex-1" onClick={() => handleLectureSelect(lecture)}>
                      {lecture.thumbnail ? (
                        <img
                          src={lecture.thumbnail}
                          alt={lecture.title}
                          className="h-32 w-48 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-32 w-48 items-center justify-center rounded-xl bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30">
                          <Video className="text-purple-600 dark:text-purple-400" size={32} />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{lecture.title}</h3>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{lecture.topic}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                            {lecture.subject}
                          </span>
                          {lecture.semester && (
                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                              {lecture.semester}
                            </span>
                          )}
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            Unit {lecture.unit}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div
                              className="h-full bg-gradient-to-r from-purple-600 to-violet-600"
                              style={{ width: `${completionPercentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-600 dark:text-slate-400">{completionPercentage}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleBookmark("lecture", lecture.id)}
                        className={`rounded-lg p-2 transition ${
                          isBookmarked("lecture", lecture.id)
                            ? "text-purple-600 dark:text-purple-400"
                            : "text-slate-400 hover:text-purple-600 dark:hover:text-purple-400"
                        }`}
                        type="button"
                      >
                        <Bookmark size={18} fill={isBookmarked("lecture", lecture.id) ? "currentColor" : "none"} />
                      </button>
                      <button
                        onClick={() => handleLectureSelect(lecture)}
                        className="rounded-lg bg-gradient-to-r from-purple-600 to-violet-600 p-2 text-white hover:from-purple-500 hover:to-violet-500 transition"
                        type="button"
                      >
                        <Play size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}

      {activeTab === "materials" && (
        <div className="grid gap-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-600 dark:text-slate-400">Loading materials...</p>
            </div>
          ) : materials.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <FileText className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600 dark:text-slate-400">No materials available yet.</p>
            </div>
          ) : (
            materials.map((material) => (
              <motion.div
                key={material.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 transition dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4 flex-1">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30">
                      <FileText className="text-purple-600 dark:text-purple-400" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{material.title}</h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{material.topic}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                          {material.subject}
                        </span>
                        {material.semester && (
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {material.semester}
                          </span>
                        )}
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {material.file_type.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{material.description}</p>
                      {material.faculty_name && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">By {material.faculty_name}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleBookmark("material", material.id)}
                      className={`rounded-lg p-2 transition ${
                        isBookmarked("material", material.id)
                          ? "text-purple-600 dark:text-purple-400"
                          : "text-slate-400 hover:text-purple-600 dark:hover:text-purple-400"
                      }`}
                      type="button"
                    >
                      <Bookmark size={18} fill={isBookmarked("material", material.id) ? "currentColor" : "none"} />
                    </button>
                    {material.file_type === "pdf" ? (
                      <button
                        onClick={() => {
                          setSelectedMaterial(material);
                          setShowPDFViewer(true);
                        }}
                        className="rounded-lg bg-gradient-to-r from-purple-600 to-violet-600 p-2 text-white hover:from-purple-500 hover:to-violet-500 transition"
                        type="button"
                      >
                        <Play size={18} />
                      </button>
                    ) : (
                      <a
                        href={material.file_url}
                        download
                        className="rounded-lg bg-gradient-to-r from-purple-600 to-violet-600 p-2 text-white hover:from-purple-500 hover:to-violet-500 transition"
                      >
                        <Download size={18} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {activeTab === "assignments" && (
        <div className="grid gap-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-600 dark:text-slate-400">Loading assignments...</p>
            </div>
          ) : assignments.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <BookOpen className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600 dark:text-slate-400">No assignments available yet.</p>
            </div>
          ) : (
            assignments.map((assignment) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-purple-300 transition dark:border-slate-800 dark:bg-slate-900 dark:hover:border-purple-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4 flex-1">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30">
                      <BookOpen className="text-purple-600 dark:text-purple-400" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{assignment.title}</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                          {assignment.subject}
                        </span>
                        {assignment.semester && (
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                            {assignment.semester}
                          </span>
                        )}
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                          Due: {assignment.due_date}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {assignment.marks} marks
                        </span>
                      </div>
                      {assignment.faculty_name && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">By {assignment.faculty_name}</p>
                      )}
                      {assignment.submission ? (
                        <div className="mt-3 flex items-center gap-2 text-green-600 dark:text-green-400">
                          <CheckCircle size={16} />
                          <span className="text-sm">Submitted on {new Date(assignment.submission.submitted_at).toLocaleDateString()}</span>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{assignment.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {assignment.attachment && (
                      <a
                        href={assignment.attachment}
                        download
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <Download size={18} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {showPDFViewer && selectedMaterial && (
        <PDFViewer
          url={selectedMaterial.file_url}
          title={selectedMaterial.title}
          darkMode={darkMode}
          onClose={() => setShowPDFViewer(false)}
        />
      )}
    </div>
  );
}
