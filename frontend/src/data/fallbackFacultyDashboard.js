export const fallbackFacultyDashboard = {
  summary: {
    students: 48,
    atRisk: 6,
    avgAttendance: 84,
    avgQuizAccuracy: 76,
    interventionsThisWeek: 6,
  },
  students: [
    { id: "stu-101", name: "Yuvraj Patekar", branch: "CSE", attendance: 82, quizAccuracy: 76, assignmentScore: 84, predictedScore: 81, risk: "Low" },
    { id: "stu-102", name: "Rohan Patil", branch: "CSE", attendance: 62, quizAccuracy: 41, assignmentScore: 58, predictedScore: 52, risk: "High" },
    { id: "stu-103", name: "Sara Khan", branch: "CSE", attendance: 71, quizAccuracy: 68, assignmentScore: 72, predictedScore: 70, risk: "Medium" },
    { id: "stu-104", name: "Manav Shah", branch: "CSE", attendance: 88, quizAccuracy: 81, assignmentScore: 79, predictedScore: 83, risk: "Low" },
  ],
  atRiskStudents: [
    { name: "Rohan Patil", risk: "High", reason: "Attendance 62%, quiz accuracy 41%", action: "Assign OS revision path and mentor call" },
    { name: "Sara Khan", risk: "Medium", reason: "Coding practice dropped for 12 days", action: "Restart DSA sprint with peer buddy" },
  ],
  departmentPerformance: [{ label: "CSE", score: 82 }],
  performanceTrend: [
    { week: "W1", avgScore: 68 },
    { week: "W2", avgScore: 72 },
    { week: "W3", avgScore: 76 },
    { week: "W4", avgScore: 79 },
  ],
  courses: [
    { semester: "3", name: "Data Structures & Algorithms (DSA)" },
    { semester: "3", name: "Database Management System (DBMS)" },
    { semester: "3", name: "Operating System" },
    { semester: "4", name: "Computer Networks" },
    { semester: "5", name: "Compiler Design" },
  ],
  uploads: {
    notes: [{ subject: "DBMS", title: "DBMS Complete Notes", type: "Notes" }],
    pdfs: [{ subject: "Operating System", title: "OS PYQ Set", type: "PDF" }],
    videos: [{ subject: "Machine Learning", title: "ML Video Lectures", type: "Video" }],
  },
  assignments: [
    { id: 1, title: "Neural Network Basics", subject: "Machine Learning", score: 78, studentName: "Yuvraj Patekar", submittedAt: "2026-05-14" },
    { id: 2, title: "SQL Optimization Lab", subject: "DBMS", score: 88, studentName: "Manav Shah", submittedAt: "2026-05-18" },
  ],
  attendanceBySubject: [
    { subject: "Machine Learning", rate: 79, sessions: 26 },
    { subject: "DBMS", rate: 86, sessions: 28 },
    { subject: "Operating Systems", rate: 74, sessions: 25 },
  ],
  questionBank: [
    { category: "technical_mcq", question: "Which normal form removes partial dependency?", difficulty: "Medium" },
    { category: "aptitude", question: "A train travels 120 km in 2 hours. What is its speed?", difficulty: "Easy" },
  ],
  notifications: [
    { title: "12 assignment submissions pending", body: "Review before Friday deadline", type: "assignment" },
    { title: "3 at-risk students flagged", body: "Intervention recommended this week", type: "risk" },
    { title: "Quiz analytics ready", body: "Weekly performance report available", type: "quiz" },
  ],
  calendarEvents: [
    { date: "Mon", title: "Faculty department sync", type: "Meeting" },
    { date: "Wed", title: "Assignment evaluation", type: "Deadline" },
    { date: "Fri", title: "Quiz review window", type: "Assessment" },
  ],
  insights: [
    "Machine Learning unit 3 is the most common weak topic this week.",
    "Students with 2+ coding labs/week score 14% higher on quizzes.",
    "Attendance nudges improved average presence by 4 points in May.",
  ],
};
