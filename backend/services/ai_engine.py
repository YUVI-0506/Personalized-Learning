from services.digital_twin import build_adaptive_path


DEFAULT_PROFILE = {
    "preferredLanguage": "English",
    "learningStyle": "adaptive",
    "subjects": [],
    "dailyStudyMinutes": 0,
    "career": {"targetRole": "Software Developer"},
}


def _topic(payload, default="Machine Learning"):
    return (payload.get("topic") or payload.get("message") or payload.get("role") or default).strip()


def _profile(payload):
    return payload.get("studentProfile") or DEFAULT_PROFILE


def tutor_reply(payload):
    profile = _profile(payload)
    message = payload.get("message") or "Explain the current topic"
    language = payload.get("language") or profile.get("preferredLanguage") or "English"
    level = payload.get("level") or "intermediate"
    mode = payload.get("mode") or "Explain Like Teacher"
    voice_enabled = bool(payload.get("voiceEnabled"))
    return {
        "mode": payload.get("provider") or "learnova-ai",
        "language": language,
        "lessonMode": mode,
        "voiceSession": voice_enabled,
        "teachingStyle": profile.get("learningStyle") or "adaptive",
        "memoryContext": {
            "studentLevel": level,
            "knownWeakAreas": [subject["name"] for subject in profile.get("subjects", []) if subject.get("mastery", 0) < 70],
            "recentGoal": f"Improve {profile.get('career', {}).get('targetRole', 'career')} readiness with adaptive practice.",
        },
        "answer": (
            f"Let us break down '{message}' at a {level} level in {mode}. First understand the core idea, "
            "then connect it to a small example, then solve one checkpoint problem. "
            f"Because your profile learns best with visuals and practice, I will keep each step short in {language}."
        ),
        "steps": [
            "Define the concept in one sentence.",
            "Map it to a real-world analogy.",
            "Solve a tiny worked example.",
            "Try one adaptive practice question.",
            "Summarize mistakes in revision notes.",
        ],
        "nextActions": [
            "Generate flashcards",
            "Take a 5-question checkpoint quiz",
            "Add this concept to today's study plan",
        ],
    }


def generate_notes(payload):
    title = _topic(payload, "Operating Systems")
    return {
        "title": f"{title} Smart Notes",
        "summary": [
            f"{title} is organized into definitions, formulas, examples, and exam traps.",
            "Focus first on prerequisites, then solve progressively harder questions.",
            "Use active recall: close the note and explain the concept in 60 seconds.",
        ],
        "revisionNotes": [
            "Mark every weak point with a quick example.",
            "Convert long theory into cause-effect bullets.",
            "End each topic with two likely exam questions.",
        ],
        "onePageSummary": {
            "mustKnow": ["Core definitions", "Common formulas", "Typical mistakes"],
            "examAngle": "Expect scenario questions that test application, not memorization.",
            "lastMinute": "Revise examples and exception cases before attempting MCQs.",
        },
        "mindMap": [
            {"from": title, "to": "Prerequisites"},
            {"from": title, "to": "Core Concepts"},
            {"from": "Core Concepts", "to": "Examples"},
            {"from": "Examples", "to": "Practice"},
            {"from": "Practice", "to": "Exam Strategy"},
        ],
    }


def build_flashcards(payload):
    topic = _topic(payload, "DBMS")
    return {
        "topic": topic,
        "cards": [
            {"front": f"What is the main idea of {topic}?", "back": "State the definition and one practical use case."},
            {"front": "What mistake should you avoid?", "back": "Do not memorize without linking the concept to an example."},
            {"front": "How do you test mastery?", "back": "Solve a new problem and explain your steps aloud."},
        ],
    }


def build_quiz(payload):
    topic = _topic(payload, "Machine Learning")
    difficulty = payload.get("difficulty") or "Medium"
    return {
        "topic": topic,
        "difficulty": difficulty,
        "questions": [
            {
                "type": "MCQ",
                "question": f"Which statement best describes {topic}?",
                "options": ["A memorization method", "A structured concept with inputs and outputs", "Only a coding syntax", "A UI pattern"],
                "answer": "A structured concept with inputs and outputs",
            },
            {
                "type": "Fill in the blank",
                "question": f"The first step in mastering {topic} is identifying its ______.",
                "answer": "prerequisites",
            },
            {
                "type": "Scenario",
                "question": f"A student understands theory in {topic} but fails application questions. What should the AI recommend?",
                "answer": "Worked examples followed by adaptive practice and mistake review.",
            },
            {
                "type": "Coding",
                "question": "Write pseudocode for one checkpoint problem and analyze time complexity.",
                "answer": "A clear loop/decision structure with stated complexity.",
            },
        ],
        "analyticsTemplate": {
            "accuracy": 0,
            "weakAreas": [topic],
            "learningTrend": "Captured after submission",
        },
    }


def build_skill_gap_report(payload):
    skills = payload.get("skills") or ["Python", "React", "SQL", "Machine Learning"]
    target_role = payload.get("targetRole") or "AI Full Stack Engineer"
    gaps = [
        {"skill": "DSA", "gap": 23, "priority": "High"},
        {"skill": "Machine Learning deployment", "gap": 30, "priority": "High"},
        {"skill": "Communication", "gap": 15, "priority": "Medium"},
    ]
    return {
        "targetRole": target_role,
        "detectedSkills": skills,
        "jobReadinessScore": 74,
        "skillGaps": gaps,
        "learningRoadmap": [
            "Week 1: DSA arrays, strings, and hashing",
            "Week 2: ML model evaluation and deployment basics",
            "Week 3: Build one AI web app portfolio project",
            "Week 4: Mock interviews and resume polish",
        ],
        "certificationRoadmap": ["Google AI Essentials", "AWS Cloud Practitioner", "Meta Front-End Developer modules"],
    }


def solve_doubt(payload):
    doubt = payload.get("doubt") or payload.get("message") or "I am stuck on this concept."
    subject = payload.get("subject") or payload.get("topic") or "Computer Science"
    return {
        "subject": subject,
        "doubt": doubt,
        "answer": (
            f"For {subject}, separate the doubt into definition, prerequisite, example, and exam application. "
            "Start with the exact step that fails, then test it with one short question."
        ),
        "teacherExplanation": [
            "Identify the confusing term or step.",
            "Connect it to the prerequisite concept.",
            "Walk through a solved example.",
            "Attempt a similar question independently.",
        ],
        "quickRevision": ["Definition", "Rule or formula", "Worked example", "Common mistake"],
        "practice": ["One easy MCQ", "One medium scenario question", "One 60-second oral explanation"],
    }


def build_career_mentor_report(payload):
    target_role = payload.get("targetRole") or payload.get("role") or "AI Engineer"
    interests = payload.get("interests") or ["AI", "Full Stack", "Data"]
    return {
        "targetRole": target_role,
        "careerRecommendation": [
            "AI Engineer" if "AI" in interests else target_role,
            "Full Stack Developer",
            "Data Analyst",
        ],
        "industryTrendAnalysis": [
            "Generative AI projects with deployment are strong portfolio signals.",
            "Cloud and MLOps skills improve AI engineering readiness.",
            "SQL, DSA, and communication remain important for campus placements.",
        ],
        "salaryInsights": {
            "entryLevelIndia": "4 LPA to 14 LPA depending on company tier and portfolio quality",
            "growthLever": "projects, internships, DSA consistency, and interview communication",
        },
        "internshipSuggestions": ["AI product intern", "Data analyst intern", "Full stack intern"],
        "certificationSuggestions": ["Google AI Essentials", "AWS Cloud Practitioner", "Meta Front-End modules"],
        "nextSteps": [
            "Build one AI web app with real analytics.",
            "Complete 40 DSA problems by pattern.",
            "Polish resume and LinkedIn project bullets.",
            "Schedule two mock interviews.",
        ],
    }


def analyze_resume(payload):
    resume_text = payload.get("resume") or payload.get("text") or ""
    has_projects = "project" in resume_text.lower()
    has_metrics = any(char.isdigit() for char in resume_text)
    score = 68 + (10 if has_projects else 0) + (8 if has_metrics else 0)
    return {
        "atsScore": min(score, 94),
        "resumeStrengths": [
            "Technical stack is visible" if resume_text else "Use a clear technical skills section",
            "Project experience included" if has_projects else "Add 2-3 measurable projects",
            "Metrics present" if has_metrics else "Add numbers such as accuracy, users, runtime, or impact",
        ],
        "missingKeywords": ["DSA", "REST APIs", "MySQL", "Machine Learning", "Deployment"],
        "improvedSummary": "BTech student building AI-powered full stack products with Python, React, MySQL, and ML fundamentals.",
        "actionPlan": [
            "Move strongest project to the top half.",
            "Use impact bullets with action, technology, and result.",
            "Add GitHub and LinkedIn links.",
            "Tailor keywords to the target company role.",
        ],
    }


def predict_placement(payload):
    skill_score = int(payload.get("skillScore") or 74)
    coding_score = int(payload.get("codingScore") or 68)
    interview_score = int(payload.get("interviewScore") or 71)
    aptitude_score = int(payload.get("aptitudeScore") or 76)
    probability = min(96, round(skill_score * 0.3 + coding_score * 0.25 + interview_score * 0.25 + aptitude_score * 0.2))
    return {
        "placementProbability": probability,
        "internshipProbability": min(94, probability - 4 + (6 if skill_score > 80 else 0)),
        "readinessBand": "High" if probability >= 80 else "Medium" if probability >= 60 else "Needs attention",
        "companyFit": [
            {"company": "TCS", "match": min(95, probability + 8)},
            {"company": "Infosys", "match": min(94, probability + 6)},
            {"company": "Accenture", "match": min(92, probability + 4)},
            {"company": "Microsoft", "match": max(45, probability - 8)},
        ],
        "riskFactors": ["DSA consistency", "Mock interview depth", "Project deployment proof"],
        "roadmap": [
            "Complete a DSA pattern sprint.",
            "Revise OS, DBMS, CN, and OOP MCQs.",
            "Run two company-specific mock interviews.",
            "Improve resume ATS score above 85.",
        ],
    }


def build_interview_feedback(payload):
    role = payload.get("role") or "Full Stack Developer"
    answer = payload.get("answer") or ""
    specificity = min(len(answer.split()) * 2, 30)
    return {
        "role": role,
        "scores": {
            "communication": 68 + specificity // 3,
            "confidence": 72,
            "technical": 70 + specificity // 4,
            "problemSolving": 74,
        },
        "feedback": [
            "Open with the final answer, then explain reasoning.",
            "Use one concrete project example to show impact.",
            "Mention tradeoffs, edge cases, and what you would measure.",
        ],
        "improvedAnswerFrame": "Situation -> Action -> Technical choice -> Result -> Learning.",
    }


def simulate_interview(payload):
    role = payload.get("role") or "Software Developer"
    interview_type = payload.get("type") or "Technical"
    return {
        "role": role,
        "type": interview_type,
        "questions": [
            f"Tell me about one project that proves you are ready for a {role} role.",
            "Explain a difficult bug you fixed and how you found the root cause.",
            "What is the difference between process and thread?",
            "Design a simple API for a learning dashboard.",
            "Why should we hire you for this internship?",
        ],
        "evaluationRubric": {
            "communication": "Clear structure, concise examples, confident delivery",
            "technical": "Correct fundamentals with tradeoffs",
            "problemSolving": "Step-by-step reasoning and edge cases",
            "confidence": "Calm voice, direct answers, honest uncertainty",
        },
        "practiceLoop": [
            "Answer in 90 seconds.",
            "Review AI feedback.",
            "Rewrite using STAR format.",
            "Record a second attempt.",
        ],
    }


def review_code(payload):
    code = payload.get("code") or ""
    language = payload.get("language") or "Python"
    issues = []
    if "for" in code and "range" in code:
        issues.append("Check boundary conditions for the loop.")
    if "password" in code.lower():
        issues.append("Avoid storing secrets directly in source code.")
    if not issues:
        issues.append("No critical issue found in the short snippet. Add tests for edge cases.")
    return {
        "language": language,
        "complexity": "O(n) estimated from visible control flow" if "for" in code else "O(1) estimated",
        "issues": issues,
        "optimizationSuggestions": [
            "Name variables by intent.",
            "Add input validation.",
            "Write tests for empty, large, and invalid inputs.",
        ],
        "qualityScore": 78 if code else 65,
    }


def build_study_plan(payload):
    profile = _profile(payload)
    exam = payload.get("exam") or "Semester Exam"
    hours = payload.get("hoursAvailable") or 18
    adaptive = build_adaptive_path(profile)
    return {
        "exam": exam,
        "predictedHoursNeeded": max(8, min(56, 24 + len(profile.get("subjects", [])))),
        "availableHours": hours,
        "plan": [
            {"day": "Today", "focus": "Operating Systems weak concepts", "minutes": 90},
            {"day": "Tomorrow", "focus": "Machine Learning practice quiz", "minutes": 120},
            {"day": "Day 3", "focus": "DBMS revision and flashcards", "minutes": 75},
            {"day": "Day 4", "focus": "Mixed mock test and error log", "minutes": 150},
        ],
        "adaptiveTargets": adaptive["dailyTargets"][:3],
    }


def build_project_ideas(payload):
    skills = payload.get("skills") or ["React", "Python", "Machine Learning"]
    return {
        "skills": skills,
        "ideas": [
            {
                "title": "AI Attendance Risk Predictor",
                "difficulty": "Intermediate",
                "stack": ["React", "Flask", "MySQL", "Scikit-learn"],
                "why": "Matches your analytics and ML growth goals.",
            },
            {
                "title": "Resume Skill Gap Copilot",
                "difficulty": "Advanced",
                "stack": ["React", "Flask", "Gemini API", "PDF parser"],
                "why": "Strong placement portfolio project.",
            },
            {
                "title": "Learning Knowledge Graph",
                "difficulty": "Intermediate",
                "stack": ["React Flow", "Python", "Neo4j optional"],
                "why": "Shows prerequisites and adaptive paths visually.",
            },
        ],
    }


def build_research_summary(payload):
    topic = _topic(payload, "personalized learning")
    return {
        "topic": topic,
        "summary": f"The paper or article about {topic} likely discusses goals, method, evaluation, and limitations.",
        "keyPoints": [
            "Identify the research question before reading details.",
            "Compare dataset, model, and evaluation metrics.",
            "Capture limitations and future work for your literature review.",
        ],
        "citationChecklist": ["Authors", "Year", "Dataset", "Method", "Metrics", "Limitations"],
    }


def build_hackathon_plan(payload):
    theme = payload.get("theme") or "AI for Education"
    return {
        "theme": theme,
        "teamSuggestion": [
            "Frontend storyteller",
            "Backend/API engineer",
            "AI/ML prototype builder",
            "Pitch and research lead",
        ],
        "projectSuggestion": "Digital Twin Student that predicts exam risk and generates an adaptive learning path.",
        "timeline": [
            "Hour 1-2: Define demo story and data model",
            "Hour 3-8: Build core app and AI endpoints",
            "Hour 9-14: Polish analytics dashboard",
            "Hour 15-20: Test, pitch deck, and deployment",
        ],
        "judgingHooks": ["Personalized prediction", "Clear impact metrics", "Live AI workflow", "Faculty/admin angle"],
    }


def voice_tutor_reply(payload):
    result = tutor_reply({**payload, "voiceEnabled": True})
    result["voiceGuide"] = {
        "pace": "slow and clear",
        "chunks": ["Definition", "Example", "Practice checkpoint"],
        "browserHint": "Use browser speech synthesis or your preferred TTS client with the speechScript field.",
    }
    result["speechScript"] = result.get("answer", "")
    return result


def build_resume(payload):
    profile = _profile(payload)
    name = payload.get("name") or "Student"
    target = profile.get("career", {}).get("targetRole") or payload.get("targetRole") or "Software Developer"
    skills = payload.get("skills") or ["Python", "React", "SQL", "Machine Learning"]
    return {
        "name": name,
        "targetRole": target,
        "sections": {
            "summary": f"{name} — {target} candidate with hands-on projects in {', '.join(skills[:3])}.",
            "skills": skills,
            "projects": [
                {
                    "title": payload.get("projectTitle") or "AI Personalized Learning Platform",
                    "bullets": [
                        "Built adaptive dashboards with Flask, React, and MySQL.",
                        "Integrated AI tutor, quiz, and resume tools with role-based access.",
                    ],
                }
            ],
            "education": payload.get("education") or "BTech — Engineering (ongoing)",
        },
        "downloadHint": "Copy sections into your resume template or export from the career hub.",
    }


def compute_ats_score(payload):
    analysis = analyze_resume(payload)
    return {
        "atsScore": analysis["atsScore"],
        "grade": "Excellent" if analysis["atsScore"] >= 85 else "Good" if analysis["atsScore"] >= 70 else "Needs work",
        "missingKeywords": analysis["missingKeywords"],
        "resumeStrengths": analysis["resumeStrengths"],
        "quickWins": analysis["actionPlan"][:3],
    }


def find_internships(payload):
    department = payload.get("department") or "CSE"
    skills = payload.get("skills") or ["Python", "React"]
    return {
        "department": department,
        "matches": [
            {"company": "TCS", "role": "AI Intern", "match": 88, "location": "Pan India", "skills": skills[:3]},
            {"company": "Infosys", "role": "Full Stack Intern", "match": 84, "location": "Bangalore", "skills": skills[:2]},
            {"company": "Accenture", "role": "Data & AI Intern", "match": 81, "location": "Pune", "skills": ["Python", "SQL"]},
            {"company": "Startup — EdTech", "role": "ML Product Intern", "match": 79, "location": "Remote", "skills": ["React", "ML"]},
        ],
        "applicationTips": [
            "Tailor resume keywords to each role.",
            "Link one deployed project in every application.",
            "Prepare a 60-second project pitch.",
        ],
    }


def detect_weak_topics(payload):
    profile = _profile(payload)
    subjects = profile.get("subjects") or [
        {"name": "Operating Systems", "mastery": 62},
        {"name": "Machine Learning", "mastery": 71},
        {"name": "DBMS", "mastery": 78},
    ]
    weak = [subject for subject in subjects if int(subject.get("mastery", 100)) < 70]
    if not weak:
        weak = sorted(subjects, key=lambda item: int(item.get("mastery", 0)))[:2]
    return {
        "weakTopics": [
            {
                "topic": item.get("name") or item.get("topic") or "Topic",
                "mastery": int(item.get("mastery") or 55),
                "priority": "High" if int(item.get("mastery") or 55) < 60 else "Medium",
                "action": "Revise fundamentals, attempt 10 MCQs, then one scenario question.",
            }
            for item in weak
        ],
        "revisionOrder": [item.get("name") or item.get("topic") for item in weak],
        "estimatedHours": max(4, len(weak) * 3),
    }


def build_personalized_roadmap(payload):
    profile = _profile(payload)
    target = payload.get("targetRole") or profile.get("career", {}).get("targetRole") or "AI Engineer"
    adaptive = build_adaptive_path(profile)
    return {
        "targetRole": target,
        "milestones": [
            {"phase": "Foundation", "weeks": "1-2", "focus": "Core CS + DSA patterns"},
            {"phase": "Applied AI", "weeks": "3-4", "focus": "ML projects and deployment"},
            {"phase": "Portfolio", "weeks": "5-6", "focus": "Resume, GitHub, mock interviews"},
        ],
        "weeklyTargets": adaptive.get("dailyTargets", [])[:5],
        "certifications": ["Google AI Essentials", "AWS Cloud Practitioner"],
    }


def learning_recommendations(payload):
    profile = _profile(payload)
    subjects = profile.get("subjects") or []
    weak_names = [s.get("name") for s in subjects if int(s.get("mastery", 100)) < 75][:3]
    return {
        "recommendations": [
            {"type": "Video", "title": f"{name} revision sprint", "reason": "Low mastery detected"}
            for name in (weak_names or ["Operating Systems", "Machine Learning"])
        ]
        + [
            {"type": "Quiz", "title": "Mixed department checkpoint", "reason": "Maintain streak and accuracy"},
            {"type": "Project", "title": "Deploy one portfolio feature", "reason": "Improve placement readiness"},
        ],
        "nextBestAction": f"Start with {weak_names[0] if weak_names else 'your weakest subject'} for 45 minutes today.",
    }


def build_exam_preparation(payload):
    exam = payload.get("exam") or payload.get("topic") or "Semester Exam"
    days = int(payload.get("daysLeft") or 14)
    return {
        "exam": exam,
        "daysLeft": days,
        "strategy": [
            "Days 1-3: Revise weak topics with AI notes and flashcards.",
            "Days 4-7: Topic-wise MCQs and previous-year questions.",
            "Days 8-10: Full-length mock tests with error log.",
            "Days 11-14: Light revision, formulas, and viva prep.",
        ],
        "dailyPlan": build_study_plan({**payload, "exam": exam, "hoursAvailable": payload.get("hoursAvailable") or 16})["plan"],
        "mockTests": [f"{exam} Mock 1", f"{exam} Mock 2", f"{exam} Mixed PYQ Set"],
    }


def build_revision_planner(payload):
    topics = payload.get("topics") or [_topic(payload, "DBMS")]
    if isinstance(topics, str):
        topics = [item.strip() for item in topics.split(",") if item.strip()]
    return {
        "topics": topics,
        "schedule": [
            {"slot": "Morning", "minutes": 45, "method": "Active recall + flashcards", "topic": topics[0]},
            {"slot": "Afternoon", "minutes": 60, "method": "MCQ sprint + mistake log", "topic": topics[min(1, len(topics) - 1)]},
            {"slot": "Evening", "minutes": 30, "method": "One-page summary rewrite", "topic": topics[-1]},
        ],
        "spacedRepetition": ["Review in 1 day", "Review in 3 days", "Review in 7 days"],
    }


def generate_question_paper(payload):
    subject = _topic(payload, "Database Management System")
    difficulty = payload.get("difficulty") or "Mixed"
    marks = int(payload.get("totalMarks") or 50)
    return {
        "subject": subject,
        "difficulty": difficulty,
        "totalMarks": marks,
        "sections": [
            {
                "section": "A — MCQs",
                "marks": marks // 2,
                "questions": build_quiz({**payload, "topic": subject, "difficulty": difficulty})["questions"][:3],
            },
            {
                "section": "B — Short Answer",
                "marks": marks // 4,
                "questions": [
                    {"question": f"Explain a core concept from {subject} with an example.", "marks": 5},
                    {"question": f"Compare two important ideas in {subject}.", "marks": 5},
                ],
            },
            {
                "section": "C — Scenario",
                "marks": marks // 4,
                "questions": [{"question": f"Apply {subject} to a real-world engineering scenario.", "marks": 10}],
            },
        ],
    }


def predict_progress(payload):
    profile = _profile(payload)
    subjects = profile.get("subjects") or []
    avg_mastery = round(sum(int(s.get("mastery", 70)) for s in subjects) / max(len(subjects), 1)) if subjects else 72
    placement = predict_placement(payload)
    return {
        "predictedExamScore": min(95, avg_mastery + 8),
        "predictedSemesterGpa": round(6.5 + avg_mastery / 25, 2),
        "placementProbability": placement["placementProbability"],
        "riskBand": placement["readinessBand"],
        "focusAreas": detect_weak_topics(payload)["weakTopics"][:3],
        "confidence": "High" if avg_mastery >= 75 else "Medium",
    }


def build_performance_dashboard(payload):
    profile = _profile(payload)
    subjects = profile.get("subjects") or []
    return {
        "overview": {
            "subjectsTracked": len(subjects),
            "averageMastery": round(sum(int(s.get("mastery", 0)) for s in subjects) / max(len(subjects), 1)) if subjects else 0,
            "studyMinutesToday": profile.get("dailyStudyMinutes") or 90,
            "streakDays": 12,
        },
        "charts": {
            "masteryBySubject": [{"label": s.get("name", "Subject"), "value": int(s.get("mastery", 0))} for s in subjects[:8]],
            "weeklyActivity": [
                {"week": "W1", "value": 62},
                {"week": "W2", "value": 71},
                {"week": "W3", "value": 78},
                {"week": "W4", "value": 82},
            ],
        },
        "insights": [
            "Students who complete 2 AI quizzes per week improve accuracy by ~12%.",
            "Your weakest topics should be scheduled before high-weight exam units.",
        ],
    }
