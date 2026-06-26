export function fallbackAi(tool, payload) {
  const text = payload.message || payload.topic || payload.theme || payload.answer || payload.code || payload.resume || "Machine Learning";
  const responses = {
    tutor: {
      answer: `Here is a compact explanation for "${text}": define the concept, map it to an example, solve one checkpoint, then revise the mistake log.`,
      steps: ["Core definition", "Visual analogy", "Worked example", "Adaptive practice", "Revision note"],
    },
    "voice-tutor": {
      answer: `Voice explanation for "${text}": start with the definition, then walk through one example slowly.`,
      speechScript: `Let us learn ${text}. First understand the core idea, then connect it to a simple example, then practice one question.`,
      voiceGuide: { pace: "slow and clear", chunks: ["Definition", "Example", "Practice"] },
    },
    notes: {
      title: `${text} Smart Notes`,
      summary: ["Definition and prerequisites", "Formula or rule list", "Worked example", "Likely exam trap"],
      revisionNotes: ["Make one-page notes", "Turn errors into flashcards", "Attempt a checkpoint quiz"],
    },
    flashcards: {
      topic: text,
      cards: [{ front: `What is ${text}?`, back: "State the definition and one use case." }],
    },
    quiz: {
      topic: text,
      difficulty: "Medium",
      questions: [
        { type: "MCQ", question: `What is the first step for ${text}?`, answer: "Identify prerequisites and inputs." },
        { type: "Scenario", question: "What should the AI do when accuracy drops?", answer: "Simplify content and add practice." },
      ],
    },
    interview: {
      scores: { communication: 74, confidence: 72, technical: 76, problemSolving: 78 },
      feedback: ["Lead with the result.", "Use one project metric.", "Mention tradeoffs clearly."],
    },
    "interview-coach": {
      scores: { communication: 76, confidence: 74, technical: 78, problemSolving: 80 },
      feedback: ["Use STAR format.", "Quantify project impact.", "Explain tradeoffs clearly."],
      practiceQuestions: ["Tell me about your strongest project.", "Explain a bug you fixed.", "Design a simple API."],
      practiceLoop: ["Answer", "Review", "Rewrite", "Retry"],
    },
    "code-review": {
      complexity: "O(n) estimated",
      optimizationSuggestions: ["Check boundaries.", "Name variables by intent.", "Add tests for empty inputs."],
    },
    "coding-assistant": {
      complexity: "O(n) estimated",
      qualityScore: 78,
      issues: ["Check boundary conditions for the loop."],
      optimizationSuggestions: ["Add input validation.", "Write edge-case tests."],
      assistantTips: ["Explain approach first.", "Compare complexity tradeoffs.", "Add tests before optimizing."],
    },
    "skill-gap": {
      jobReadinessScore: 74,
      learningRoadmap: ["DSA sprint", "ML deployment basics", "Portfolio AI project", "Mock interview loop"],
    },
    "doubt-solver": {
      answer: `For "${text}", start from the prerequisite, then solve one example and one checkpoint question.`,
      teacherExplanation: ["Find the stuck step", "Review prerequisite", "Solve example", "Practice independently"],
    },
    "career-mentor": {
      careerRecommendation: ["AI Engineer", "Full Stack Developer", "Data Analyst"],
      nextSteps: ["Build AI project", "Practice DSA", "Improve resume", "Mock interview"],
    },
    "resume-analyzer": {
      atsScore: 84,
      resumeStrengths: ["Project included", "Technical stack visible", "Add more metrics"],
      missingKeywords: ["DSA", "Deployment", "REST APIs"],
    },
    "resume-builder": {
      targetRole: "Software Developer",
      sections: {
        summary: "Engineering student with Python, React, and AI project experience.",
        skills: ["Python", "React", "SQL", "Machine Learning"],
      },
    },
    "ats-score": {
      atsScore: 84,
      grade: "Good",
      missingKeywords: ["DSA", "Deployment", "REST APIs"],
      quickWins: ["Add metrics to project bullets", "Include GitHub link", "Tailor keywords to role"],
    },
    "internship-finder": {
      matches: [
        { company: "TCS", role: "AI Intern", match: 88 },
        { company: "Infosys", role: "Full Stack Intern", match: 84 },
      ],
    },
    "placement-predictor": {
      placementProbability: 74,
      roadmap: ["DSA sprint", "Core CS MCQs", "Company mock interview", "Resume ATS improvement"],
    },
    "interview-simulator": {
      questions: ["Tell me about your strongest project.", "Explain process vs thread.", "Design a dashboard API."],
      practiceLoop: ["Answer", "Review", "Rewrite", "Retry"],
    },
    "study-plan": {
      predictedHoursNeeded: 24,
      plan: [
        { day: "Today", focus: "Weak concepts", minutes: 90 },
        { day: "Tomorrow", focus: "Practice quiz", minutes: 120 },
      ],
    },
    roadmap: {
      targetRole: "AI Engineer",
      milestones: [
        { phase: "Foundation", weeks: "1-2", focus: "Core CS + DSA" },
        { phase: "Applied AI", weeks: "3-4", focus: "Projects and deployment" },
      ],
    },
    recommendations: {
      nextBestAction: `Start with ${text} for 45 minutes today.`,
      recommendations: [
        { type: "Video", title: `${text} revision sprint`, reason: "Low mastery detected" },
        { type: "Quiz", title: "Mixed checkpoint", reason: "Maintain accuracy" },
      ],
    },
    "exam-prep": {
      exam: text,
      daysLeft: 14,
      strategy: ["Revise weak topics", "Attempt MCQs", "Take mock tests", "Light revision before exam"],
    },
    "revision-planner": {
      topics: [text],
      schedule: [{ slot: "Morning", minutes: 45, method: "Active recall", topic: text }],
    },
    "question-paper": {
      subject: text,
      totalMarks: 50,
      sections: [{ section: "A — MCQs", marks: 25, questions: [{ question: `Core ${text} MCQ`, answer: "Concept application" }] }],
    },
    "weak-topics": {
      weakTopics: [{ topic: text, mastery: 58, priority: "High", action: "Revise fundamentals and attempt 10 MCQs." }],
    },
    "progress-prediction": {
      predictedExamScore: 81,
      predictedSemesterGpa: 8.2,
      placementProbability: 74,
      confidence: "Medium",
    },
    "performance-dashboard": {
      overview: { subjectsTracked: 6, averageMastery: 74, studyMinutesToday: 90, streakDays: 12 },
      charts: {
        masteryBySubject: [{ label: text, value: 74 }],
      },
    },
    "project-ideas": {
      ideas: [{ title: "AI Attendance Risk Predictor" }, { title: "Resume Skill Gap Copilot" }],
    },
    "hackathon-mentor": {
      timeline: ["Define demo story", "Build API and UI", "Polish analytics", "Practice pitch"],
    },
  };
  return responses[tool] || responses.tutor;
}
