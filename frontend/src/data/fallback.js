export const fallbackUser = {
  id: "stu-101",
  name: "Yuvraj Patekar",
  email: "yuvraj@learnova.ai",
  role: "student",
  department: "Computer Science Engineering (CSE)",
};

export const demoAccounts = [
  { role: "Student", email: "yuvraj@learnova.ai", password: "student123" },
  { role: "Faculty", email: "nikita@learnova.ai", password: "faculty123" },
  { role: "Admin", email: "admin@learnova.ai", password: "admin123" },
];

export const fallbackDashboard = {
  student: {
    name: "Yuvraj Patekar",
    branch: "Computer Science Engineering (CSE)",
    semester: 5,
    targetRole: "AI Full Stack Engineer",
  },
  scores: {
    studentHealthScore: 75,
    learningScore: 74,
    careerReadinessScore: 78,
    placementReadinessScore: 73,
  },
  attendanceTrend: [
    { month: "Jan", value: 76 },
    { month: "Feb", value: 79 },
    { month: "Mar", value: 81 },
    { month: "Apr", value: 80 },
    { month: "May", value: 82 },
  ],
  quizTrend: [
    { week: "W1", accuracy: 62, attempts: 4 },
    { week: "W2", accuracy: 69, attempts: 5 },
    { week: "W3", accuracy: 71, attempts: 4 },
    { week: "W4", accuracy: 76, attempts: 6 },
    { week: "W5", accuracy: 79, attempts: 7 },
  ],
  skillTrend: [
    { name: "Python", current: 78, target: 90, category: "Programming" },
    { name: "React", current: 72, target: 88, category: "Frontend" },
    { name: "SQL", current: 80, target: 86, category: "Data" },
    { name: "Machine Learning", current: 55, target: 85, category: "AI" },
    { name: "Communication", current: 67, target: 82, category: "Soft Skill" },
    { name: "DSA", current: 61, target: 84, category: "Placement" },
  ],
  codingTrend: [
    { week: "W1", problems: 7, score: 55 },
    { week: "W2", problems: 10, score: 61 },
    { week: "W3", problems: 11, score: 63 },
    { week: "W4", problems: 14, score: 68 },
  ],
  weakTopics: [
    { name: "Machine Learning", mastery: 64, trend: 7, status: "weak" },
    { name: "Operating Systems", mastery: 58, trend: -4, status: "weak" },
  ],
  careerAnalytics: {
    targetRole: "AI Full Stack Engineer",
    certifications: 2,
    projects: 4,
    githubActivity: 64,
    mockInterviewScore: 71,
    resumeScore: 73,
  },
  wellness: {
    mood: 78,
    focus: 71,
    productivity: 74,
    burnoutRisk: 29,
    sleepConsistency: 66,
  },
  recommendations: [
    {
      type: "adaptive_learning",
      title: "Repair Machine Learning foundations",
      reason: "Mastery is 64% and trend is 7 points.",
      action: "Open a simplified concept path with practice checkpoints.",
    },
    {
      type: "skill_gap",
      title: "Close the Machine Learning skill gap",
      reason: "Current 55% vs target 85%.",
      action: "Start a 7-day micro roadmap with daily tasks.",
    },
    {
      type: "career",
      title: "Prepare for AI Full Stack internships",
      reason: "React, SQL, and Python signals match early product roles.",
      action: "Build one portfolio project and schedule two mock interviews.",
    },
  ],
};

export const fallbackTwin = {
  student: {
    id: "stu-101",
    name: "Yuvraj Patekar",
    branch: "Computer Science Engineering (CSE)",
    semester: 5,
    preferredLanguage: "English",
    learningStyle: "visual-first and practice-heavy",
  },
  scores: fallbackDashboard.scores,
  predictions: {
    semesterGpa: 0.73,
    examScore: 68,
    backlogRisk: 34,
    placementChance: 73,
    internshipProbability: 64,
    studyHoursNeeded: 48,
    riskTopics: ["Machine Learning", "Operating Systems"],
  },
  alerts: [
    {
      severity: "positive",
      title: "Momentum is healthy",
      message: "Learning, attendance, and wellness signals are stable.",
    },
  ],
  weakSubjects: fallbackDashboard.weakTopics,
  strongSubjects: [
    { name: "DBMS", mastery: 82, trend: 5, status: "strong" },
    { name: "Web Engineering", mastery: 88, trend: 9, status: "strong" },
  ],
  interests: ["AIML", "Full Stack", "Hackathons", "Research"],
  learningDna: [
    { label: "Consistency", value: 77 },
    { label: "Concept Depth", value: 72 },
    { label: "Practice Bias", value: 70 },
    { label: "Career Clarity", value: 90 },
    { label: "Focus Rhythm", value: 73 },
  ],
  skillGaps: [
    { name: "Python", gap: 12, current: 78, target: 90 },
    { name: "React", gap: 16, current: 72, target: 88 },
    { name: "Machine Learning", gap: 30, current: 55, target: 85 },
    { name: "DSA", gap: 23, current: 61, target: 84 },
  ],
};

export const fallbackRecommendations = {
  recommendations: fallbackDashboard.recommendations,
  learningNetflix: [
    {
      id: "course-ml-sprint",
      title: "ML Sprint: Regression to Neural Nets",
      type: "course",
      level: "Intermediate",
      match: 96,
      duration: "9h",
      tag: "AIML",
      accent: "emerald",
    },
    {
      id: "course-dsa-placement",
      title: "DSA Placement Lab",
      type: "practice",
      level: "Medium",
      match: 93,
      duration: "14 days",
      tag: "Placement",
      accent: "blue",
    },
    {
      id: "course-react-systems",
      title: "React Systems for Real Products",
      type: "project",
      level: "Advanced",
      match: 88,
      duration: "7h",
      tag: "Full Stack",
      accent: "rose",
    },
    {
      id: "course-cloud-foundations",
      title: "Cloud Computing Foundations",
      type: "course",
      level: "Beginner",
      match: 82,
      duration: "5h",
      tag: "Cloud",
      accent: "amber",
    },
  ],
};

export const fallbackPath = {
  focusMinutes: 108,
  learningStyle: "visual-first and practice-heavy",
  dailyTargets: [
    {
      day: 1,
      topic: "Machine Learning",
      target: "Raise mastery by 8 points",
      aiAction: "Simplify content, generate extra practice, recommend videos, and create revision notes.",
      tasks: ["Watch concept explainer", "Solve 8 adaptive questions", "Create revision sheet", "Take checkpoint quiz"],
    },
    {
      day: 2,
      topic: "Operating Systems",
      target: "Raise mastery by 8 points",
      aiAction: "Simplify process scheduling and memory management.",
      tasks: ["Review prerequisites", "Solve scheduling set", "Generate flashcards", "Take checkpoint quiz"],
    },
    {
      day: 3,
      topic: "Placement readiness sprint",
      target: "Improve DSA and communication confidence",
      aiAction: "Generate coding drills and mock interview feedback.",
      tasks: ["Solve two DSA problems", "Record one HR answer", "Update resume bullets", "Review confidence score"],
    },
  ],
};

export const fallbackFaculty = {
  summary: {
    students: 186,
    atRisk: 21,
    avgAttendance: 81,
    avgQuizAccuracy: 74,
    interventionsThisWeek: 37,
  },
  atRiskStudents: [
    {
      name: "Rohan Patil",
      risk: "High",
      reason: "Attendance 62%, OS quiz accuracy 41%",
      action: "Assign OS revision path and mentor call",
    },
    {
      name: "Sara Khan",
      risk: "Medium",
      reason: "Coding practice dropped for 12 days",
      action: "Restart DSA sprint with peer buddy",
    },
    {
      name: "Manav Shah",
      risk: "Medium",
      reason: "Backlog probability rising in DBMS",
      action: "Extra normalization practice set",
    },
  ],
  insights: [
    "Machine Learning unit 3 is the most common weak topic this week.",
    "Two coding labs per week correlate with stronger placement readiness.",
    "Attendance nudges improved average presence by 4 points in May.",
  ],
  departmentPerformance: [
    { label: "Computer", score: 82 },
    { label: "IT", score: 79 },
    { label: "AIML", score: 85 },
    { label: "EXTC", score: 74 },
  ],
};

export const fallbackAdmin = {
  summary: {
    activeStudents: 2840,
    dailySessions: 7310,
    aiInteractions: 18420,
    coursesCompleted: 1284,
    placementReady: 68,
  },
  learningTrends: [
    { label: "AIML", value: 34 },
    { label: "Full Stack", value: 28 },
    { label: "Cloud", value: 16 },
    { label: "Cyber Security", value: 13 },
    { label: "DevOps", value: 9 },
  ],
  moduleUsage: [
    { label: "Tutor", value: 92 },
    { label: "Quiz", value: 76 },
    { label: "Notes", value: 68 },
    { label: "Career", value: 61 },
    { label: "Interview", value: 49 },
  ],
};

export const fallbackAcademics = {
  departments: [
    {
      id: "cse",
      name: "Computer Science Engineering (CSE)",
      focus: "systems, algorithms, software engineering, cloud, security, and AI foundations",
      semesters: {
        1: ["Engineering Mathematics", "Python Programming", "Discrete Mathematics", "Communication Skills"],
        2: ["Object Oriented Programming", "Data Structures", "Digital Logic", "Computer Organization"],
        3: ["Data Structures & Algorithms (DSA)", "Database Management System (DBMS)", "Operating System", "Computer Networks"],
        4: ["Software Engineering", "Web Development", "Java Programming", "Theory of Computation"],
        5: ["Compiler Design", "Cloud Computing", "Cyber Security", "Machine Learning"],
        6: ["Big Data Analytics", "DevOps", "MLOps", "Distributed Systems"],
        7: ["Generative AI", "Advanced Web Development", "Project Management", "Open Elective"],
        8: ["Major Project", "Internship", "Startup Engineering", "Research Seminar"],
      },
    },
    {
      id: "aiml",
      name: "Artificial Intelligence & Machine Learning (AIML)",
      focus: "machine learning, deep learning, NLP, computer vision, generative AI, and MLOps",
      semesters: {
        5: ["Machine Learning", "Statistics for AI", "Data Mining", "Computer Vision"],
        6: ["Deep Learning", "NLP", "Reinforcement Learning", "MLOps"],
        7: ["Generative AI", "Prompt Engineering", "AI Ethics", "AI Product Lab"],
        8: ["Major AI Project", "Research Seminar", "Internship", "Startup AI Systems"],
      },
    },
    {
      id: "aids",
      name: "Artificial Intelligence & Data Science (AIDS)",
      focus: "statistics, data engineering, AI modeling, BI, big data, and intelligent products",
      semesters: {
        5: ["Machine Learning", "Statistics for AI", "Data Mining", "Big Data Analytics"],
        6: ["Deep Learning", "Data Warehousing", "NLP", "Cloud Data Platforms"],
        7: ["Generative AI", "MLOps", "Business Intelligence", "Data Product Studio"],
        8: ["Major Data Science Project", "Internship", "Research Seminar", "Capstone"],
      },
    },
    {
      id: "it",
      name: "Information Technology (IT)",
      focus: "web systems, cloud infrastructure, databases, cybersecurity, and product delivery",
      semesters: {
        5: ["Cloud Computing", "Cyber Security", "Advanced Database Systems", "Web Development"],
        6: ["DevOps", "Mobile Computing", "Big Data Analytics", "Software Testing"],
        7: ["MLOps", "Information Security", "Enterprise Architecture", "Product Engineering"],
        8: ["Major Project", "Internship", "IT Service Management", "Research Seminar"],
      },
    },
    {
      id: "data-science",
      name: "Data Science Engineering",
      focus: "data analysis, machine learning, statistics, visualization, and data platforms",
      semesters: {
        5: ["Statistics for AI", "Machine Learning", "Data Mining", "Data Visualization"],
        6: ["Deep Learning", "Big Data Analytics", "NLP", "Cloud Data Engineering"],
        7: ["Generative AI", "MLOps", "Reinforcement Learning", "Applied Analytics Lab"],
        8: ["Major Data Project", "Internship", "Research Seminar", "Startup Analytics"],
      },
    },
  ],
  coreSubjects: [
    "Operating System",
    "Database Management System (DBMS)",
    "MySQL",
    "SQL",
    "Data Structures",
    "Data Structures & Algorithms (DSA)",
    "Machine Learning",
    "Deep Learning",
    "Artificial Intelligence",
    "Computer Networks",
    "Software Engineering",
    "Object Oriented Programming",
    "Python Programming",
    "Java Programming",
    "Web Development",
    "Cloud Computing",
    "Data Mining",
    "Big Data Analytics",
    "Cyber Security",
    "Compiler Design",
    "Theory of Computation",
    "Discrete Mathematics",
    "Engineering Mathematics",
    "Statistics for AI",
    "NLP",
    "Computer Vision",
    "Generative AI",
    "Reinforcement Learning",
    "Prompt Engineering",
    "MLOps",
  ],
  featuredMaterials: [
    {
      subject: "Machine Learning",
      chapters: ["Regression", "Classification", "Clustering", "Model Evaluation", "Feature Engineering"],
      materials: [
        { type: "Notes", title: "Machine Learning Notes", status: "ready", items: 5 },
        { type: "Video Lectures", title: "ML Video Lectures", status: "ready", items: 12 },
        { type: "MCQs", title: "ML MCQ Bank", status: "ready", items: 80 },
        { type: "Revision Notes", title: "ML Revision Notes", status: "ready", items: 5 },
      ],
    },
    {
      subject: "Operating System",
      chapters: ["Processes", "Scheduling", "Deadlocks", "Memory", "File Systems"],
      materials: [
        { type: "Notes", title: "OS Complete Notes", status: "ready", items: 5 },
        { type: "Lab Manuals", title: "OS Lab Manual", status: "ready", items: 8 },
        { type: "Previous Year Questions", title: "OS PYQ Set", status: "ready", items: 45 },
        { type: "Viva Questions", title: "OS Viva Bank", status: "ready", items: 70 },
      ],
    },
  ],
};

export const fallbackLearningAnalytics = {
  scores: fallbackDashboard.scores,
  weeklyProgress: [
    { week: "W1", learning: 62, coding: 55 },
    { week: "W2", learning: 69, coding: 61 },
    { week: "W3", learning: 71, coding: 63 },
    { week: "W4", learning: 76, coding: 68 },
    { week: "W5", learning: 79, coding: 72 },
  ],
  monthlyProgress: [
    { month: "Jan", attendance: 76, learning: 70 },
    { month: "Feb", attendance: 79, learning: 74 },
    { month: "Mar", attendance: 81, learning: 78 },
    { month: "Apr", attendance: 80, learning: 80 },
    { month: "May", attendance: 82, learning: 84 },
  ],
  subjectMastery: fallbackDashboard.weakTopics.concat([
    { name: "DBMS", mastery: 82, trend: 5, status: "strong" },
    { name: "Web Engineering", mastery: 88, trend: 9, status: "strong" },
  ]),
  skillRadar: fallbackDashboard.skillTrend.map((skill) => ({ label: skill.name, value: skill.current, target: skill.target })),
  predictions: fallbackTwin.predictions,
  aiInsights: [
    "Increase DSA practice frequency to improve placement readiness.",
    "Operating Systems needs concept repair before the next mock test.",
    "Machine Learning progress is improving, but evaluation metrics need revision.",
    "Attendance and wellness are stable enough for a higher intensity weekly sprint.",
  ],
};

export const fallbackCoding = {
  languages: ["C", "C++", "Java", "Python", "SQL"],
  editorFeatures: ["Code editor", "Compiler adapter", "AI code review", "AI debugger", "Complexity hints"],
  compilerIntegration: {
    mode: "adapter-ready",
    providers: ["Judge0", "Docker sandbox", "college lab compiler"],
    status: "mock execution in demo, provider hook ready",
  },
  tracks: [
    { id: "dsa-arrays", title: "DSA Arrays and Hashing", language: "Python", difficulty: "Easy", problems: 42, completion: 64 },
    { id: "sql-master", title: "SQL Query Mastery", language: "SQL", difficulty: "Medium", problems: 35, completion: 72 },
    { id: "java-oop", title: "Java OOP Interview Lab", language: "Java", difficulty: "Medium", problems: 28, completion: 58 },
    { id: "cpp-graphs", title: "C++ Graph Algorithms", language: "C++", difficulty: "Hard", problems: 31, completion: 36 },
  ],
  challenges: [
    { id: "two-sum", title: "Two Sum Variants", difficulty: "Easy", tags: ["arrays", "hashing"], companies: ["Amazon", "Microsoft", "TCS"] },
    { id: "normalization-lab", title: "Normalize Student Course Tables", difficulty: "Medium", tags: ["SQL", "DBMS"], companies: ["Infosys", "Accenture"] },
    { id: "cache-design", title: "LRU Cache", difficulty: "Hard", tags: ["hashmap", "linked-list"], companies: ["Google", "Microsoft", "Amazon"] },
  ],
};

export const fallbackPlacementPrep = {
  careerPaths: [
    "Data Scientist",
    "ML Engineer",
    "AI Engineer",
    "Data Analyst",
    "Software Developer",
    "Full Stack Developer",
    "Cloud Engineer",
    "Cyber Security Analyst",
  ],
  aptitude: ["Quantitative Aptitude", "Reasoning", "Verbal Ability", "Technical MCQs"],
  companies: [
    { name: "Google", focus: ["DSA", "System Design", "CS fundamentals"], readiness: 62 },
    { name: "Microsoft", focus: ["DSA", "OOP", "Projects"], readiness: 68 },
    { name: "Amazon", focus: ["DSA", "Leadership principles", "SQL"], readiness: 71 },
    { name: "Infosys", focus: ["Aptitude", "Java", "DBMS"], readiness: 82 },
    { name: "TCS", focus: ["Aptitude", "Coding", "Communication"], readiness: 84 },
    { name: "Accenture", focus: ["Verbal", "Cloud basics", "SQL"], readiness: 79 },
    { name: "Wipro", focus: ["Aptitude", "Java", "Projects"], readiness: 78 },
    { name: "Cognizant", focus: ["Communication", "SQL", "Web"], readiness: 81 },
  ],
  weeklyPlan: [
    "Day 1-2: aptitude and reasoning sprint",
    "Day 3-4: DSA patterns and SQL practice",
    "Day 5: technical MCQs from OS, DBMS, CN, OOP",
    "Day 6: resume and LinkedIn profile review",
    "Day 7: mock interview and error log",
  ],
};

export const fallbackGamification = {
  xp: 12840,
  rank: "Campus Top 8%",
  streakDays: 11,
  badges: [
    { name: "DSA Sprinter", level: "Gold", earned: true },
    { name: "ML Explorer", level: "Silver", earned: true },
    { name: "Interview Ready", level: "Bronze", earned: true },
    { name: "Cloud Starter", level: "Bronze", earned: false },
  ],
  leaderboard: [
    { name: "Aarohi Deshmukh", xp: 12840, rank: 1 },
    { name: "Nikhil Patil", xp: 12120, rank: 2 },
    { name: "Sara Khan", xp: 11980, rank: 3 },
    { name: "Manav Shah", xp: 11410, rank: 4 },
  ],
  rewards: ["Certificate unlock", "Mentor call", "Interview slot", "Project showcase"],
};
