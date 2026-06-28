import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Upload, Video, FileText, BookOpen, Trash2, Edit, Play, Plus, Search, Filter, Users, Eye, Clock } from "lucide-react";

import {
  getFacultyLectures,
  getFacultyMaterials,
  getFacultyAssignments,
  createLecture,
  createMaterial,
  createAssignment,
  deleteLecture,
  deleteMaterial,
  deleteAssignment,
  getFacultyStats,
  updateMaterial,
} from "../../api/studyMaterials.js";

export default function StudyMaterials({ user, darkMode }) {
  const [activeTab, setActiveTab] = useState("lectures");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [lectures, setLectures] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const subjects = ["Data Structures", "Algorithms", "Database Systems", "Operating Systems", "Computer Networks"];
  const semesters = ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];

  const loadData = async () => {
    setLoading(true);
    try {
      const [lecturesData, materialsData, assignmentsData, statsData] = await Promise.all([
        getFacultyLectures({ subject: filterSubject }),
        getFacultyMaterials({ subject: filterSubject }),
        getFacultyAssignments({ subject: filterSubject }),
        getFacultyStats(),
      ]);
      setLectures(lecturesData.lectures || []);
      setMaterials(materialsData.materials || []);
      setAssignments(assignmentsData.assignments || []);
      setStats(statsData.stats || {});
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterSubject]);

  const filteredLectures = lectures.filter((l) =>
    l.title.toLowerCase().includes(searchTerm.toLowerCase()) || l.topic.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredMaterials = materials.filter((m) =>
    m.title.toLowerCase().includes(searchTerm.toLowerCase()) || m.topic.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredAssignments = assignments.filter((a) =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteLecture = async (id) => {
    if (window.confirm("Are you sure you want to delete this lecture?")) {
      await deleteLecture(id);
      loadData();
    }
  };

  const handleDeleteMaterial = async (id) => {
    if (window.confirm("Are you sure you want to delete this material?")) {
      await deleteMaterial(id);
      loadData();
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      await deleteAssignment(id);
      loadData();
    }
  };

  const handleEditMaterial = (material) => {
    setEditingMaterial(material);
    setShowUploadModal(true);
  };

  const tabs = [
    { id: "lectures", label: "Lectures", icon: Video },
    { id: "materials", label: "Study Materials", icon: FileText },
    { id: "assignments", label: "Assignments", icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-950 via-violet-950 to-purple-900 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">Content Management</p>
        <h1 className="mt-2 text-4xl font-bold">Study Materials</h1>
        <p className="mt-3 max-w-2xl text-base text-purple-100/80">
          Upload and manage lectures, study materials, and assignments for your students.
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
              placeholder="Search..."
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
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-4 py-2 text-sm font-medium text-white hover:from-purple-500 hover:to-violet-500 transition shadow-lg"
            type="button"
          >
            <Plus size={18} />
            Upload
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-50 to-white p-6 shadow-sm dark:from-purple-950/30 dark:to-slate-900"
          >
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 text-white">
                <Video size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total_lectures || 0}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">Total Lectures</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-purple-600 dark:text-purple-400">
              {stats.published_lectures || 0} published
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm dark:from-blue-950/30 dark:to-slate-900"
          >
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white">
                <FileText size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total_materials || 0}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">Study Materials</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-blue-600 dark:text-blue-400">
              {stats.published_materials || 0} published
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-50 to-white p-6 shadow-sm dark:from-amber-950/30 dark:to-slate-900"
          >
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-amber-600 to-orange-600 text-white">
                <BookOpen size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total_assignments || 0}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">Assignments</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              {stats.published_assignments || 0} published
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-50 to-white p-6 shadow-sm dark:from-emerald-950/30 dark:to-slate-900"
          >
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
                <Users size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.unique_subjects || 0}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">Subjects</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
              Active courses
            </p>
          </motion.div>
        </div>
      )}

      {activeTab === "lectures" && (
        <div className="grid gap-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-600 dark:text-slate-400">Loading lectures...</p>
            </div>
          ) : filteredLectures.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <Video className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600 dark:text-slate-400">No lectures found. Upload your first lecture!</p>
            </div>
          ) : (
            filteredLectures.map((lecture) => (
              <motion.div
                key={lecture.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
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
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Unit {lecture.unit}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{lecture.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" type="button">
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteLecture(lecture.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      type="button"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {activeTab === "materials" && (
        <div className="grid gap-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-slate-600 dark:text-slate-400">Loading materials...</p>
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <FileText className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600 dark:text-slate-400">No materials found. Upload your first material!</p>
            </div>
          ) : (
            filteredMaterials.map((material) => (
              <motion.div
                key={material.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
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
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {material.file_type.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{material.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditMaterial(material)}
                      className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                      type="button"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteMaterial(material.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      type="button"
                    >
                      <Trash2 size={18} />
                    </button>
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
          ) : filteredAssignments.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <BookOpen className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600 dark:text-slate-400">No assignments found. Create your first assignment!</p>
            </div>
          ) : (
            filteredAssignments.map((assignment) => (
              <motion.div
                key={assignment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div className="flex gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30">
                      <BookOpen className="text-purple-600 dark:text-purple-400" size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{assignment.title}</h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                          {assignment.subject}
                        </span>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                          Due: {assignment.due_date}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {assignment.marks} marks
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{assignment.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" type="button">
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteAssignment(assignment.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      type="button"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      {showUploadModal && <UploadModal activeTab={activeTab} editingMaterial={editingMaterial} onClose={() => { setShowUploadModal(false); setEditingMaterial(null); }} onSuccess={loadData} />}
    </div>
  );
}

function UploadModal({ activeTab, editingMaterial, onClose, onSuccess }) {
  const [formData, setFormData] = useState({});
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const subjects = ["Data Structures", "Algorithms", "Database Systems", "Operating Systems", "Computer Networks"];
  const semesters = ["Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"];

  useEffect(() => {
    if (editingMaterial) {
      setFormData({
        title: editingMaterial.title,
        subject: editingMaterial.subject,
        semester: editingMaterial.semester,
        unit: editingMaterial.unit,
        topic: editingMaterial.topic,
        description: editingMaterial.description,
      });
    }
  }, [editingMaterial]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validation
    if (!formData.subject) {
      setError("Please select a Subject.");
      return;
    }
    if (!formData.semester) {
      setError("Please select a Semester.");
      return;
    }
    if (!editingMaterial && activeTab !== "assignments" && !file) {
      setError("Please upload a file.");
      return;
    }
    
    setUploading(true);
    try {
      if (editingMaterial && activeTab === "materials") {
        await updateMaterial(editingMaterial.id, formData);
      } else {
        const data = { ...formData, file };
        if (activeTab === "lectures") {
          await createLecture(data);
        } else if (activeTab === "materials") {
          await createMaterial(data);
        } else if (activeTab === "assignments") {
          await createAssignment(data);
        }
      }
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onSuccess();
        onClose();
      }, 1500);
    } catch (error) {
      console.error("Upload failed:", error);
      setError(error.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl rounded-2xl border border-purple-500/30 bg-gradient-to-br from-white to-purple-50 p-8 shadow-2xl dark:from-slate-900 dark:to-purple-950"
      >
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Upload {activeTab === "lectures" ? "Lecture" : activeTab === "materials" ? "Material" : "Assignment"}
        </h2>
        
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/30 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}
        
        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900/30 dark:bg-green-900/20 dark:text-green-400">
            Uploaded successfully!
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Title</label>
              <input
                type="text"
                required
                value={formData.title || ""}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Subject</label>
              <select
                required
                value={formData.subject || ""}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <option value="">Select Subject</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Semester</label>
              <select
                required
                value={formData.semester || ""}
                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <option value="">Select Semester</option>
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    {semester}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeTab === "lectures" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Unit</label>
                  <input
                    type="text"
                    value={formData.unit || ""}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Topic</label>
                  <input
                    type="text"
                    required
                    value={formData.topic || ""}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">YouTube URL (optional)</label>
                <input
                  type="url"
                  value={formData.youtube_url || ""}
                  onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Or Upload Video (MP4)</label>
                <input
                  type="file"
                  accept=".mp4"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          {activeTab === "materials" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Unit</label>
                  <input
                    type="text"
                    value={formData.unit || ""}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Topic</label>
                  <input
                    type="text"
                    required
                    value={formData.topic || ""}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Upload File</label>
                <input
                  type="file"
                  required
                  accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png,.zip"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          {activeTab === "assignments" && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Due Date</label>
                <input
                  type="date"
                  required
                  value={formData.due_date || ""}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Marks</label>
                  <input
                    type="number"
                    value={formData.marks || ""}
                    onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Attachment (optional)</label>
                <input
                  type="file"
                  accept=".pdf,.ppt,.pptx,.doc,.docx"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
            <textarea
              rows={3}
              value={formData.description || ""}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-purple-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-6 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 px-6 py-2 text-sm font-medium text-white hover:from-purple-500 hover:to-violet-500 transition shadow-lg disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
