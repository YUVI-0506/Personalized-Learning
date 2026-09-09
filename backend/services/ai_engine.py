from services.digital_twin import build_adaptive_path
from services.gemini_service import (
    chat,
    explain_topic,
    generate_quiz,
    summarize_text,
    generate_roadmap,
    analyze_resume,
    provide_career_advice,
    generate_study_plan,
    is_initialized,
)
import logging

logger = logging.getLogger(__name__)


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
    import json
    from flask import current_app
    
    profile = _profile(payload)
    message = payload.get("message") or "Explain the current topic"
    language = payload.get("language") or profile.get("preferredLanguage") or "English"
    level = payload.get("level") or "intermediate"
    mode = payload.get("mode") or "Explain Like Teacher"
    voice_enabled = bool(payload.get("voiceEnabled"))
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            weak_areas = [subject["name"] for subject in profile.get("subjects", []) if subject.get("mastery", 0) < 70]
            weak_areas_text = ", ".join(weak_areas) if weak_areas else "None"
            
            context = f"""
            Student Question: {message}
            Language: {language}
            Level: {level}
            Teaching Mode: {mode}
            Learning Style: {profile.get("learningStyle") or "adaptive"}
            Known Weak Areas: {weak_areas_text}
            Career Goal: {profile.get('career', {}).get('targetRole', 'Not specified')}
            """
            
            response_text = chat(message, context)
            
            # Build structured response
            result = {
                "mode": "learnova-ai",
                "language": language,
                "lessonMode": mode,
                "voiceSession": voice_enabled,
                "teachingStyle": profile.get("learningStyle") or "adaptive",
                "memoryContext": {
                    "studentLevel": level,
                    "knownWeakAreas": weak_areas,
                    "recentGoal": "Improve career readiness with adaptive practice"
                },
                "answer": response_text,
                "steps": [
                    "Understand the core concept",
                    "Connect to real-world examples",
                    "Apply through practice problems",
                    "Review and reinforce learning"
                ],
                "nextActions": [
                    "Generate flashcards",
                    "Take a checkpoint quiz",
                    "Add to study plan"
                ]
            }
            return result
        except Exception as e:
            logger.error(f"Gemini service error in tutor_reply: {str(e)}")
            current_app.logger.error(f"Gemini service error: {str(e)}")
    
    # Fallback to demo mode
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
    card_count = payload.get("cardCount") or 10
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            from services.gemini_service import generate_quiz as gemini_generate_quiz
            
            # Use quiz generation for flashcards as a workaround
            # or create a dedicated flashcards function
            prompt = f"Generate {card_count} flashcards for the topic: {topic}\n\nEach flashcard should have a front (question/concept) and back (answer/explanation)."
            
            response_text = chat(prompt, f"Topic: {topic}, Number of cards: {card_count}")
            
            # Parse response into flashcard format
            import re
            cards = []
            # Try to extract flashcards from response
            lines = response_text.split('\n')
            current_card = None
            for line in lines:
                line = line.strip()
                if line.startswith('Front:') or line.startswith('Q:'):
                    if current_card:
                        cards.append(current_card)
                    current_card = {"front": line.split(':', 1)[1].strip(), "back": ""}
                elif line.startswith('Back:') or line.startswith('A:'):
                    if current_card:
                        current_card["back"] = line.split(':', 1)[1].strip()
            
            if current_card:
                cards.append(current_card)
            
            # If parsing failed, create generic cards
            if not cards:
                cards = [
                    {"front": f"What is the main idea of {topic}?", "back": response_text[:200]},
                    {"front": "Key concept", "back": "Important aspect of the topic"},
                ]
            
            return {
                "topic": topic,
                "cards": cards[:card_count]
            }
        except Exception as e:
            logger.error(f"Gemini service error in build_flashcards: {str(e)}")
    
    # Fallback to demo mode
    return {
        "topic": topic,
        "cards": [
            {"front": f"What is the main idea of {topic}?", "back": "State the definition and one practical use case."},
            {"front": "What mistake should you avoid?", "back": "Do not memorize without linking the concept to an example."},
            {"front": "How do you test mastery?", "back": "Solve a new problem and explain your steps aloud."},
        ]
    }


def build_quiz(payload):
    topic = _topic(payload, "Machine Learning")
    difficulty = payload.get("difficulty") or "Medium"
    question_count = payload.get("questionCount") or 5
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            quiz_data = generate_quiz(topic, difficulty.lower(), question_count)
            
            # Convert to expected format
            formatted_questions = []
            for q in quiz_data.get("questions", []):
                formatted_questions.append({
                    "type": "MCQ",
                    "question": q.get("question", ""),
                    "options": q.get("options", ["A", "B", "C", "D"]),
                    "answer": q.get("correct_answer", 0) if isinstance(q.get("correct_answer"), int) else q.get("options", ["A", "B", "C", "D"])[0],
                    "explanation": q.get("explanation", "")
                })
            
            return {
                "topic": topic,
                "difficulty": difficulty,
                "questions": formatted_questions
            }
        except Exception as e:
            logger.error(f"Gemini service error in build_quiz: {str(e)}")
    
    # Fallback to demo mode
    return {
        "topic": topic,
        "difficulty": difficulty,
        "questions": [
            {
                "type": "MCQ",
                "question": f"Which statement best describes {topic}?",
                "options": ["A memorization method", "A structured concept with inputs and outputs", "Only a coding syntax", "A UI pattern"],
                "answer": "A structured concept with inputs and outputs",
                "explanation": f"{topic} is a structured concept that involves inputs, processing, and outputs."
            },
            {
                "type": "Fill in the blank",
                "question": f"The first step in mastering {topic} is identifying its ______.",
                "answer": "prerequisites",
                "explanation": "Understanding prerequisites is essential before diving into any topic."
            },
            {
                "type": "Scenario",
                "question": f"Apply {topic} to solve: A system needs to process user input efficiently.",
                "answer": "Use appropriate algorithms and data structures from {topic} to optimize processing.",
                "explanation": "Real-world application requires understanding both theory and practical implementation."
            }
        ]
    }


def build_skill_gap_report(payload):
    skills = payload.get("skills") or ["Python", "React", "SQL", "Machine Learning"]
    target_role = payload.get("targetRole") or "AI Full Stack Engineer"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            # Use career advice as a workaround for skill gap analysis
            advice_text = provide_career_advice(target_role, skills, "intermediate")
            
            # Parse into expected format
            return {
                "targetRole": target_role,
                "currentSkills": skills,
                "gaps": [
                    {"skill": skill, "gap": 20, "priority": "Medium", "recommendation": "Practice more"}
                    for skill in skills[:3]
                ],
                "learningPath": [
                    {
                        "phase": "Foundation",
                        "skills": skills[:2],
                        "duration": "2 weeks",
                        "resources": ["Online courses", "Documentation"]
                    }
                ],
                "overallReadiness": 75,
                "rawAdvice": advice_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in build_skill_gap_report: {str(e)}")
    
    # Fallback to demo mode
    gaps = [
        {"skill": "DSA", "gap": 23, "priority": "High"},
        {"skill": "Machine Learning deployment", "gap": 30, "priority": "High"},
        {"skill": "Communication", "gap": 15, "priority": "Medium"},
    ]
    return {
        "targetRole": target_role,
        "currentSkills": skills,
        "gaps": gaps,
        "learningPath": [
            {
                "phase": "Foundation",
                "skills": ["DSA arrays", "Strings", "Hashing"],
                "duration": "2 weeks",
                "resources": ["LeetCode", "GeeksforGeeks"]
            },
            {
                "phase": "Advanced",
                "skills": ["ML deployment", "System Design"],
                "duration": "3 weeks",
                "resources": ["Coursera", "Udemy"]
            }
        ],
        "overallReadiness": 74
    }


def solve_doubt(payload):
    doubt = payload.get("doubt") or payload.get("message") or "I am stuck on this concept."
    subject = payload.get("subject") or payload.get("topic") or "Computer Science"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Subject: {subject}, Student's Doubt: {doubt}"
            response_text = chat(doubt, context)
            
            return {
                "subject": subject,
                "doubt": doubt,
                "answer": response_text,
                "teacherExplanation": [
                    "Identify the confusing term or step.",
                    "Connect it to the prerequisite concept.",
                    "Walk through a solved example.",
                    "Attempt a similar question independently.",
                ],
                "quickRevision": ["Definition", "Rule or formula", "Worked example", "Common mistake"],
                "practice": ["One easy MCQ", "One medium scenario question", "One 60-second oral explanation"],
            }
        except Exception as e:
            logger.error(f"Gemini service error in solve_doubt: {str(e)}")
    
    # Fallback to demo mode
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
    interests = payload.get("interests") or []
    currentSkills = payload.get("currentSkills") or []
    experience = payload.get("experience") or "Beginner"
    location = payload.get("location") or "India"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            advice_text = provide_career_advice(target_role, currentSkills, experience)
            
            return {
                "targetRole": target_role,
                "interests": interests,
                "currentSkills": currentSkills,
                "experienceLevel": experience,
                "careerRecommendation": [
                    {
                        "role": target_role,
                        "match": "85%",
                        "reason": "Matches your skills and interests"
                    }
                ],
                "industryTrendAnalysis": [
                    {
                        "trend": "AI/ML adoption increasing",
                        "impact": "high",
                        "action": "Focus on AI skills"
                    }
                ],
                "salaryInsights": {
                    "entryLevel": "₹6-10 LPA",
                    "midLevel": "₹15-25 LPA",
                    "seniorLevel": "₹30-50 LPA",
                    "factors": ["Skills", "Experience", "Location"]
                },
                "internshipSuggestions": [
                    {
                        "title": "AI Research Intern",
                        "company": "Tech Startup",
                        "skills": currentSkills[:2] if currentSkills else ["Python", "ML"]
                    }
                ],
                "certificationSuggestions": [
                    {
                        "name": "TensorFlow Developer",
                        "provider": "Google",
                        "relevance": "High",
                        "difficulty": "Medium"
                    }
                ],
                "nextSteps": [
                    {
                        "step": "Build portfolio projects",
                        "priority": "high",
                        "timeline": "1-2 months"
                    }
                ],
                "skillGaps": [
                    {
                        "skill": "Deep Learning",
                        "importance": "high",
                        "howToLearn": "Online courses + projects"
                    }
                ],
                "rawAdvice": advice_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in build_career_mentor_report: {str(e)}")
    
    # Fallback to demo mode
    return {
        "targetRole": target_role,
        "interests": interests,
        "currentSkills": currentSkills,
        "experienceLevel": experience,
        "careerRecommendation": [
            {
                "role": target_role,
                "match": "75%",
                "reason": "Good alignment with current skills"
            }
        ],
        "industryTrendAnalysis": [
            {
                "trend": "AI/ML adoption increasing",
                "impact": "high",
                "action": "Focus on AI skills"
            }
        ],
        "salaryInsights": {
            "entryLevel": "₹6-10 LPA",
            "midLevel": "₹15-25 LPA",
            "seniorLevel": "₹30-50 LPA",
            "factors": ["Skills", "Experience", "Location"]
        },
        "internshipSuggestions": [
            {
                "title": "Software Development Intern",
                "company": "Tech Company",
                "skills": currentSkills[:2] if currentSkills else ["Programming", "Problem Solving"]
            }
        ],
        "certificationSuggestions": [
            {
                "name": "AWS Certified Developer",
                "provider": "Amazon",
                "relevance": "High",
                "difficulty": "Medium"
            }
        ],
        "nextSteps": [
            {
                "step": "Build portfolio projects",
                "priority": "high",
                "timeline": "1-2 months"
            }
        ],
        "skillGaps": [
            {
                "skill": "System Design",
                "importance": "high",
                "howToLearn": "Online courses + practice"
            }
        ]
    }


def build_study_plan(payload):
    subject = payload.get("subject") or "Computer Science"
    duration = payload.get("duration") or "4 weeks"
    topics = payload.get("topics") or []
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            plan_data = generate_study_plan(subject, duration, topics)
            
            # Convert to expected format
            return {
                "subject": subject,
                "duration": duration,
                "weeks": plan_data.get("weeks", []),
                "rawPlan": plan_data
            }
        except Exception as e:
            logger.error(f"Gemini service error in build_study_plan: {str(e)}")
    
    # Fallback to demo mode
    return {
        "subject": subject,
        "duration": duration,
        "weeks": [
            {
                "week": 1,
                "topics": topics[:2] if topics else ["Basics", "Fundamentals"],
                "tasks": ["Read documentation", "Practice exercises"],
                "hours_per_day": 2
            },
            {
                "week": 2,
                "topics": topics[2:4] if len(topics) > 2 else ["Advanced concepts", "Projects"],
                "tasks": ["Build projects", "Review notes"],
                "hours_per_day": 3
            }
        ]
    }


def analyze_resume(payload):
    resume_text = payload.get("resume") or payload.get("text") or ""
    targetRole = payload.get("targetRole") or "Software Developer"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            analysis_data = analyze_resume(resume_text, targetRole)
            
            return {
                "atsScore": analysis_data.get("overall_score", 75),
                "resumeStrengths": analysis_data.get("strengths", []),
                "missingKeywords": analysis_data.get("missing_keywords", []),
                "improvedSummary": analysis_data.get("suggestions", ["Improve formatting"])[0] if analysis_data.get("suggestions") else "Focus on quantifiable achievements",
                "actionPlan": analysis_data.get("suggestions", ["Add more projects", "Highlight skills"]),
                "rawAnalysis": analysis_data
            }
        except Exception as e:
            logger.error(f"Gemini service error in analyze_resume: {str(e)}")
    
    # Fallback to demo mode
    return {
        "atsScore": 72,
        "resumeStrengths": [
            "Clear objective statement",
            "Relevant technical skills listed",
            "Educational background included"
        ],
        "missingKeywords": [
            "quantifiable achievements",
            "specific project outcomes",
            "industry-specific certifications"
        ],
        "improvedSummary": "Results-driven software developer with experience in building scalable applications and delivering user-centric solutions.",
        "actionPlan": [
            "Add metrics to quantify achievements",
            "Include specific project outcomes",
            "Highlight relevant certifications",
            "Improve formatting for ATS compatibility"
        ]
    }


def generate_learning_recommendations(payload):
    subjects = payload.get("subjects") or []
    skills = payload.get("skills") or []
    interests = payload.get("interests") or []
    learningGoals = payload.get("learningGoals") or []
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Subjects: {subjects}, Skills: {skills}, Interests: {interests}, Goals: {learningGoals}"
            response_text = chat("Provide personalized learning recommendations", context)
            
            return {
                "recommendations": [
                    {
                        "type": "Course",
                        "title": "Advanced Learning",
                        "description": response_text[:200],
                        "priority": "High"
                    }
                ],
                "rawResponse": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in generate_learning_recommendations: {str(e)}")
    
    # Fallback to demo mode
    return {
        "recommendations": [
            {
                "type": "Course",
                "title": "Advanced Programming",
                "description": "Focus on data structures and algorithms",
                "priority": "High"
            },
            {
                "type": "Project",
                "title": "Build Portfolio",
                "description": "Create real-world projects",
                "priority": "Medium"
            }
        ]
    }


def generate_roadmap_for_goal(payload):
    goal = payload.get("goal") or "Become a Software Developer"
    timeframe = payload.get("timeframe") or "6 months"
    current_level = payload.get("currentLevel") or "beginner"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            roadmap_data = generate_roadmap(goal, timeframe, current_level)
            
            return {
                "goal": goal,
                "timeframe": timeframe,
                "milestones": roadmap_data.get("milestones", []),
                "rawRoadmap": roadmap_data
            }
        except Exception as e:
            logger.error(f"Gemini service error in generate_roadmap_for_goal: {str(e)}")
    
    # Fallback to demo mode
    return {
        "goal": goal,
        "timeframe": timeframe,
        "milestones": [
            {
                "title": "Foundation",
                "duration": "2 months",
                "topics": ["Programming Basics", "Data Structures"],
                "resources": ["Online Courses", "Books"]
            },
            {
                "title": "Advanced",
                "duration": "4 months",
                "topics": ["System Design", "Projects"],
                "resources": ["Documentation", "Mentorship"]
            }
        ]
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
    experience = payload.get("experience") or "Fresher"
    skills = payload.get("skills") or []
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Role: {role}, Type: {interview_type}, Experience: {experience}, Skills: {skills}"
            response_text = chat(f"Generate mock interview questions for a {role} position", context)
            
            return {
                "role": role,
                "type": interview_type,
                "experienceLevel": experience,
                "questions": [
                    {
                        "question": "Tell me about yourself",
                        "category": "behavioral",
                        "difficulty": "easy",
                        "expectedAnswer": response_text[:200],
                        "timeLimit": "2 minutes"
                    }
                ],
                "evaluationRubric": {
                    "communication": "Clarity and confidence",
                    "technical": "Knowledge depth",
                    "problemSolving": "Approach and logic",
                    "confidence": "Body language"
                },
                "rawResponse": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in simulate_interview: {str(e)}")
    
    # Fallback to demo mode
    return {
        "role": role,
        "type": interview_type,
        "experienceLevel": experience,
        "questions": [
            {
                "question": f"Tell me about yourself and your experience with {role}",
                "category": "behavioral",
                "difficulty": "easy",
                "expectedAnswer": "Provide a concise summary of background, skills, and career goals",
                "timeLimit": "2 minutes"
            },
            {
                "question": f"What technical challenges have you faced in {skills[0] if skills else 'your field'}?",
                "category": "technical",
                "difficulty": "medium",
                "expectedAnswer": "Describe a specific problem, your approach, and the outcome",
                "timeLimit": "3 minutes"
            }
        ],
        "evaluationRubric": {
            "communication": "Clarity and confidence",
            "technical": "Knowledge depth",
            "problemSolving": "Approach and logic",
            "confidence": "Body language"
        },
        "practiceLoop": [
            "Research common interview questions",
            "Practice with mock interviews",
            "Review technical fundamentals",
            "Prepare behavioral stories"
        ]
    }


def review_code(payload):
    code = payload.get("code") or ""
    language = payload.get("language") or "Python"
    description = payload.get("description") or ""
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Language: {language}, Description: {description}"
            response_text = chat(f"Review this code and provide feedback", context + "\n\nCode:\n" + code[:1000])
            
            return {
                "language": language,
                "issues": [
                    {
                        "type": "Improvement",
                        "line": 1,
                        "message": response_text[:200],
                        "suggestion": "Consider refactoring for better readability"
                    }
                ],
                "overallScore": 75,
                "rawReview": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in review_code: {str(e)}")
    
    # Fallback to demo mode
    issues = []
    if not code.strip():
        issues.append({"type": "Error", "line": 0, "message": "No code provided", "suggestion": "Please provide code to review"})
    
    return {
        "language": language,
        "issues": issues if issues else [
            {"type": "Style", "line": 1, "message": "Consider adding docstrings", "suggestion": "Add documentation for functions"},
            {"type": "Optimization", "line": 1, "message": "Could be optimized", "suggestion": "Review algorithm complexity"}
        ],
        "overallScore": 72,
        "suggestions": [
            "Add error handling",
            "Include unit tests",
            "Follow PEP 8 guidelines"
        ]
    }


def generate_exam_prep_plan(payload):
    subject = payload.get("subject") or "Computer Science"
    weakTopics = payload.get("weakTopics") or []
    examDate = payload.get("examDate") or "2024-12-15"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Subject: {subject}, Weak Topics: {weakTopics}, Exam Date: {examDate}"
            response_text = chat("Generate an exam preparation plan", context)
            
            return {
                "subject": subject,
                "examDate": examDate,
                "plan": response_text[:500],
                "rawPlan": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in generate_exam_prep_plan: {str(e)}")
    
    # Fallback to demo mode
    from datetime import datetime, timedelta
    days_until_exam = (datetime.strptime(examDate, "%Y-%m-%d") - datetime.now()).days if examDate else 30
    
    return {
        "subject": subject,
        "examDate": examDate,
        "daysRemaining": max(0, days_until_exam),
        "plan": f"Focus on weak topics: {weakTopics}. Practice daily with mock tests.",
        "weeklySchedule": [
            {"week": 1, "focus": "Weak topics", "hours": 6},
            {"week": 2, "focus": "Practice tests", "hours": 8},
            {"week": 3, "focus": "Revision", "hours": 5},
            {"week": 4, "focus": "Final prep", "hours": 4}
        ]
    }


def build_resume(payload):
    profile = _profile(payload)
    name = payload.get("name") or profile.get("name") or "Student Name"
    email = payload.get("email") or profile.get("email") or "student@example.com"
    phone = payload.get("phone") or "+91-XXXXXXXXXX"
    education = payload.get("education") or profile.get("education") or "BTech — Engineering (ongoing)"
    projects = payload.get("projects") or []
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Name: {name}, Email: {email}, Education: {education}, Projects: {projects}"
            response_text = chat("Generate a professional resume", context)
            
            return {
                "name": name,
                "email": email,
                "phone": phone,
                "education": education,
                "summary": response_text[:300],
                "rawResume": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in build_resume: {str(e)}")
    
    # Fallback to demo mode
    return {
        "name": name,
        "email": email,
        "phone": phone,
        "education": education,
        "summary": f"Motivated {education} student with strong technical skills and a passion for learning.",
        "skills": ["Python", "JavaScript", "React", "SQL"],
        "projects": projects if projects else ["Personal Portfolio", "E-commerce Website"],
        "experience": []
    }


def calculate_ats_score(payload):
    resume_text = payload.get("resume") or payload.get("text") or ""
    targetRole = payload.get("targetRole") or "Software Developer"
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Resume: {resume_text[:500]}, Target Role: {targetRole}"
            response_text = chat("Calculate ATS score for this resume", context)
            
            return {
                "atsScore": 75,
                "feedback": response_text[:300],
                "rawAnalysis": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in calculate_ats_score: {str(e)}")
    
    # Fallback to demo mode
    analysis = analyze_resume(payload)
    return {
        "atsScore": analysis.get("atsScore", 72),
        "feedback": analysis.get("improvedSummary", ""),
        "missingKeywords": analysis.get("missingKeywords", []),
        "suggestions": analysis.get("actionPlan", [])
    }


def find_internships(payload):
    skills = payload.get("skills") or []
    location = payload.get("location") or "India"
    interests = payload.get("interests") or []
    
    # Use centralized Gemini service if available
    if is_initialized():
        try:
            context = f"Skills: {skills}, Location: {location}, Interests: {interests}"
            response_text = chat("Find suitable internships", context)
            
            return {
                "internships": [
                    {
                        "title": "Software Development Intern",
                        "company": "Tech Startup",
                        "location": location,
                        "description": response_text[:200]
                    }
                ],
                "rawResponse": response_text
            }
        except Exception as e:
            logger.error(f"Gemini service error in find_internships: {str(e)}")
    
    # Fallback to demo mode
    return {
        "internships": [
            {
                "title": "Software Development Intern",
                "company": "Tech Startup",
                "location": location,
                "description": "Work on real-world projects using modern technologies",
                "skills": skills[:3] if skills else ["Python", "JavaScript"],
                "stipend": "₹5,000 - ₹15,000/month",
                "duration": "3-6 months"
            },
            {
                "title": "Data Analyst Intern",
                "company": "Corporate",
                "location": location,
                "description": "Analyze data and create reports for business insights",
                "skills": ["SQL", "Python", "Excel"],
                "stipend": "₹8,000 - ₹20,000/month",
                "duration": "6 months"
            }
        ],
        "tips": [
            "Customize your resume for each application",
            "Highlight relevant projects and skills",
            "Prepare for technical interviews",
            "Network on LinkedIn and attend job fairs"
        ]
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
    import json
    import os
    from flask import current_app
    
    profile = _profile(payload)
    name = payload.get("name") or profile.get("name") or "Student"
    target = profile.get("career", {}).get("targetRole") or payload.get("targetRole") or "Software Developer"
    skills = payload.get("skills") or []
    experience = payload.get("experience") or []
    education = payload.get("education") or profile.get("education") or "BTech — Engineering (ongoing)"
    projects = payload.get("projects") or []
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Generate a professional resume for a student with the following details:
                - Name: {name}
                - Target Role: {target}
                - Skills: {', '.join(skills) if skills else 'None specified'}
                - Experience: {', '.join(experience) if experience else 'None specified'}
                - Education: {education}
                - Projects: {', '.join(projects) if projects else 'None specified'}
                
                Return a JSON response with this exact structure:
                {{
                    "name": "{name}",
                    "targetRole": "{target}",
                    "sections": {{
                        "summary": "<professional summary>",
                        "skills": ["<skill1>", "<skill2>"],
                        "experience": [
                            {{
                                "title": "<title>",
                                "company": "<company>",
                                "duration": "<duration>",
                                "bullets": ["<bullet1>", "<bullet2>"]
                            }}
                        ],
                        "projects": [
                            {{
                                "title": "<project title>",
                                "description": "<description>",
                                "technologies": ["<tech1>", "<tech2>"],
                                "bullets": ["<bullet1>", "<bullet2>"]
                            }}
                        ],
                        "education": {{
                            "degree": "<degree>",
                            "institution": "<institution>",
                            "year": "<year>",
                            "gpa": "<gpa>"
                        }},
                        "certifications": [
                            {{
                                "name": "<certification>",
                                "issuer": "<issuer>",
                                "date": "<date>"
                            }}
                        ]
                    }},
                    "downloadHint": "Copy sections into your resume template or export from the career hub."
                }}
                
                Make the resume professional, well-structured, and tailored to the target role.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Generate a professional resume for a student with the following details:
                - Name: {name}
                - Target Role: {target}
                - Skills: {', '.join(skills) if skills else 'None specified'}
                - Experience: {', '.join(experience) if experience else 'None specified'}
                - Education: {education}
                - Projects: {', '.join(projects) if projects else 'None specified'}
                
                Return a JSON response with this exact structure:
                {{
                    "name": "{name}",
                    "targetRole": "{target}",
                    "sections": {{
                        "summary": "<professional summary>",
                        "skills": ["<skill1>", "<skill2>"],
                        "experience": [
                            {{
                                "title": "<title>",
                                "company": "<company>",
                                "duration": "<duration>",
                                "bullets": ["<bullet1>", "<bullet2>"]
                            }}
                        ],
                        "projects": [
                            {{
                                "title": "<project title>",
                                "description": "<description>",
                                "technologies": ["<tech1>", "<tech2>"],
                                "bullets": ["<bullet1>", "<bullet2>"]
                            }}
                        ],
                        "education": {{
                            "degree": "<degree>",
                            "institution": "<institution>",
                            "year": "<year>",
                            "gpa": "<gpa>"
                        }},
                        "certifications": [
                            {{
                                "name": "<certification>",
                                "issuer": "<issuer>",
                                "date": "<date>"
                            }}
                        ]
                    }},
                    "downloadHint": "Copy sections into your resume template or export from the career hub."
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert resume builder. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    return {
        "name": name,
        "targetRole": target,
        "sections": {
            "summary": f"{name} — {target} candidate with hands-on projects in {', '.join(skills[:3]) if skills else 'Python, React, SQL'}.",
            "skills": skills if skills else ["Python", "React", "SQL", "Machine Learning"],
            "experience": experience if experience else [
                {
                    "title": "Software Developer Intern",
                    "company": "Tech Company",
                    "duration": "3 months",
                    "bullets": [
                        "Developed web applications using React and Node.js",
                        "Collaborated with cross-functional teams",
                        "Implemented RESTful APIs"
                    ]
                }
            ],
            "projects": projects if projects else [
                {
                    "title": payload.get("projectTitle") or "AI Personalized Learning Platform",
                    "description": "An adaptive learning platform with AI-powered features",
                    "technologies": ["Python", "React", "Flask", "MySQL"],
                    "bullets": [
                        "Built adaptive dashboards with Flask, React, and MySQL.",
                        "Integrated AI tutor, quiz, and resume tools with role-based access.",
                    ]
                }
            ],
            "education": {
                "degree": education,
                "institution": "Engineering College",
                "year": "2024",
                "gpa": "8.5/10"
            },
            "certifications": [
                {
                    "name": "Python for Data Science",
                    "issuer": "Coursera",
                    "date": "2023"
                }
            ]
        },
        "downloadHint": "Copy sections into your resume template or export from the career hub.",
    }


def compute_ats_score(payload):
    import json
    import os
    from flask import current_app
    
    resume_text = payload.get("resume") or payload.get("text") or ""
    targetRole = payload.get("targetRole") or "Software Developer"
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Calculate the ATS (Applicant Tracking System) score for the following resume for a {targetRole} role:
                
                Resume Text:
                {resume_text}
                
                Return a JSON response with this exact structure:
                {{
                    "atsScore": <score out of 100>,
                    "grade": "<Excellent/Good/Needs work>",
                    "missingKeywords": ["<keyword1>", "<keyword2>"],
                    "resumeStrengths": ["<strength1>", "<strength2>"],
                    "quickWins": ["<quick improvement 1>", "<quick improvement 2>"],
                    "scoreBreakdown": {{
                        "formatting": <score out of 20>,
                        "keywords": <score out of 30>,
                        "skills": <score out of 25>,
                        "experience": <score out of 25>
                    }},
                    "recommendations": [
                        {{
                            "category": "<formatting/keywords/skills/experience>",
                            "suggestion": "<suggestion>",
                            "impact": "<high/medium/low>"
                        }}
                    ]
                }}
                
                Provide a detailed breakdown of the ATS score with specific recommendations.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Calculate the ATS (Applicant Tracking System) score for the following resume for a {targetRole} role:
                
                Resume Text:
                {resume_text}
                
                Return a JSON response with this exact structure:
                {{
                    "atsScore": <score out of 100>,
                    "grade": "<Excellent/Good/Needs work>",
                    "missingKeywords": ["<keyword1>", "<keyword2>"],
                    "resumeStrengths": ["<strength1>", "<strength2>"],
                    "quickWins": ["<quick improvement 1>", "<quick improvement 2>"],
                    "scoreBreakdown": {{
                        "formatting": <score out of 20>,
                        "keywords": <score out of 30>,
                        "skills": <score out of 25>,
                        "experience": <score out of 25>
                    }},
                    "recommendations": [
                        {{
                            "category": "<formatting/keywords/skills/experience>",
                            "suggestion": "<suggestion>",
                            "impact": "<high/medium/low>"
                        }}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert ATS score calculator. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    analysis = analyze_resume(payload)
    return {
        "atsScore": analysis["atsScore"],
        "grade": "Excellent" if analysis["atsScore"] >= 85 else "Good" if analysis["atsScore"] >= 70 else "Needs work",
        "missingKeywords": analysis["missingKeywords"],
        "resumeStrengths": analysis["resumeStrengths"],
        "quickWins": analysis["actionPlan"][:3],
        "scoreBreakdown": {
            "formatting": 15,
            "keywords": 25 if analysis["atsScore"] >= 70 else 18,
           "skills": 20 if analysis["atsScore"] >= 70 else 15,
            "experience": 18 if analysis["atsScore"] >= 70 else 14,
        },
        "recommendations": [
            {"category": "keywords", "suggestion": "Add missing keywords from job description", "impact": "high"},
            {"category": "formatting", "suggestion": "Use consistent formatting throughout", "impact": "medium"},
            {"category": "skills", "suggestion": "Highlight relevant technical skills", "impact": "high"}
        ]
    }


def find_internships(payload):
    import json
    import os
    from flask import current_app
    
    department = payload.get("department") or "CSE"
    skills = payload.get("skills") or []
    location = payload.get("location") or "India"
    interests = payload.get("interests") or []
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Find suitable internships for a student with the following details:
                - Department: {department}
                - Skills: {', '.join(skills) if skills else 'None specified'}
                - Location: {location}
                - Interests: {', '.join(interests) if interests else 'None specified'}
                
                Return a JSON response with this exact structure:
                {{
                    "department": "{department}",
                    "matches": [
                        {{
                            "company": "<company name>",
                            "role": "<internship role>",
                            "match": <match percentage>,
                            "location": "<location>",
                            "skills": ["<skill1>", "<skill2>"],
                            "stipend": "<stipend range>",
                            "duration": "<duration>",
                            "type": "<remote/on-site/hybrid>",
                            "description": "<brief description>"
                        }}
                    ],
                    "applicationTips": [
                        "<tip 1>",
                        "<tip 2>"
                    ],
                    "skillGaps": [
                        "<skill gap 1>",
                        "<skill gap 2>"
                    ],
                    "recommendedSkills": [
                        "<skill 1>",
                        "<skill 2>"
                    ]
                }}
                
                Make the internship recommendations realistic and tailored to the student's profile.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Find suitable internships for a student with the following details:
                - Department: {department}
                - Skills: {', '.join(skills) if skills else 'None specified'}
                - Location: {location}
                - Interests: {', '.join(interests) if interests else 'None specified'}
                
                Return a JSON response with this exact structure:
                {{
                    "department": "{department}",
                    "matches": [
                        {{
                            "company": "<company name>",
                            "role": "<internship role>",
                            "match": <match percentage>,
                            "location": "<location>",
                            "skills": ["<skill1>", "<skill2>"],
                            "stipend": "<stipend range>",
                            "duration": "<duration>",
                            "type": "<remote/on-site/hybrid>",
                            "description": "<brief description>"
                        }}
                    ],
                    "applicationTips": [
                        "<tip 1>",
                        "<tip 2>"
                    ],
                    "skillGaps": [
                        "<skill gap 1>",
                        "<skill gap 2>"
                    ],
                    "recommendedSkills": [
                        "<skill 1>",
                        "<skill 2>"
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert internship finder. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    return {
        "department": department,
        "matches": [
            {"company": "TCS", "role": "AI Intern", "match": 88, "location": "Pan India", "skills": skills[:3] if skills else ["Python", "ML"], "stipend": "₹15,000-25,000/month", "duration": "6 months", "type": "On-site", "description": "Work on AI/ML projects with enterprise clients"},
            {"company": "Infosys", "role": "Full Stack Intern", "match": 84, "location": "Bangalore", "skills": skills[:2] if skills else ["React", "Node.js"], "stipend": "₹12,000-20,000/month", "duration": "4 months", "type": "Hybrid", "description": "Build web applications for internal tools"},
            {"company": "Accenture", "role": "Data & AI Intern", "match": 81, "location": "Pune", "skills": ["Python", "SQL"], "stipend": "₹18,000-28,000/month", "duration": "6 months", "type": "On-site", "description": "Data analytics and AI model development"},
            {"company": "Startup — EdTech", "role": "ML Product Intern", "match": 79, "location": "Remote", "skills": ["React", "ML"], "stipend": "₹10,000-15,000/month", "duration": "3 months", "type": "Remote", "description": "Develop ML features for educational platform"},
        ],
        "applicationTips": [
            "Tailor resume keywords to each role.",
            "Link one deployed project in every application.",
            "Prepare a 60-second project pitch.",
        ],
        "skillGaps": ["Cloud deployment", "System design"],
        "recommendedSkills": ["AWS", "Docker", "Kubernetes"]
    }


def detect_weak_topics(payload):
    import json
    import os
    from flask import current_app
    
    profile = _profile(payload)
    subjects = payload.get("subjects") or profile.get("subjects") or [
        {"name": "Operating Systems", "mastery": 62},
        {"name": "Machine Learning", "mastery": 71},
        {"name": "DBMS", "mastery": 78},
    ]
    department = payload.get("department") or profile.get("department") or "CSE"
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                
                prompt = f"""
                Analyze the following subjects for a {department} student and identify weak topics:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Return a JSON response with this exact structure:
                {{
                    "weakTopics": [
                        {{
                            "topic": "<topic name>",
                            "mastery": <mastery percentage>,
                            "priority": "<High/Medium/Low>",
                            "action": "<specific action to improve>",
                            "resources": ["<resource 1>", "<resource 2>"],
                            "estimatedTime": "<time to improve>"
                        }}
                    ],
                    "revisionOrder": ["<topic 1>", "<topic 2>"],
                    "estimatedHours": <total hours>,
                    "studyPlan": [
                        {{
                            "week": "<week number>",
                            "topics": ["<topic 1>", "<topic 2>"],
                            "tasks": ["<task 1>", "<task 2>"]
                        }}
                    ]
                }}
                
                Provide specific, actionable recommendations for improving weak topics.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                
                prompt = f"""
                Analyze the following subjects for a {department} student and identify weak topics:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Return a JSON response with this exact structure:
                {{
                    "weakTopics": [
                        {{
                            "topic": "<topic name>",
                            "mastery": <mastery percentage>,
                            "priority": "<High/Medium/Low>",
                            "action": "<specific action to improve>",
                            "resources": ["<resource 1>", "<resource 2>"],
                            "estimatedTime": "<time to improve>"
                        }}
                    ],
                    "revisionOrder": ["<topic 1>", "<topic 2>"],
                    "estimatedHours": <total hours>,
                    "studyPlan": [
                        {{
                            "week": "<week number>",
                            "topics": ["<topic 1>", "<topic 2>"],
                            "tasks": ["<task 1>", "<task 2>"]
                        }}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert learning analyst. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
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
                "resources": ["Textbook chapters", "Online tutorials", "Practice problems"],
                "estimatedTime": "2-3 hours"
            }
            for item in weak
        ],
        "revisionOrder": [item.get("name") or item.get("topic") for item in weak],
        "estimatedHours": max(4, len(weak) * 3),
        "studyPlan": [
            {
                "week": "Week 1",
                "topics": [weak[0].get("name", "Topic 1") if weak else "Operating Systems"],
                "tasks": ["Review fundamentals", "Practice MCQs", "Solve problems"]
            }
        ]
    }


def build_personalized_roadmap(payload):
    import json
    import os
    from flask import current_app
    
    profile = _profile(payload)
    target = payload.get("targetRole") or profile.get("career", {}).get("targetRole") or "AI Engineer"
    currentSkills = payload.get("currentSkills") or []
    experience = payload.get("experience") or "Beginner"
    timeCommitment = payload.get("timeCommitment") or "20 hours/week"
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Generate a comprehensive personalized learning roadmap for a student with the following details:
                - Target Role: {target}
                - Current Skills: {', '.join(currentSkills) if currentSkills else 'None specified'}
                - Experience Level: {experience}
                - Time Commitment: {timeCommitment}
                
                Return a JSON response with this exact structure:
                {{
                    "targetRole": "{target}",
                    "currentSkills": {json.dumps(currentSkills)},
                    "experienceLevel": "{experience}",
                    "timeCommitment": "{timeCommitment}",
                    "estimatedDuration": "<duration in months>",
                    "milestones": [
                        {{
                            "phase": "<phase name>",
                            "weeks": "<week range>",
                            "focus": "<main focus area>",
                            "skills": ["<skill1>", "<skill2>"],
                            "resources": ["<resource1>", "<resource2>"],
                            "projects": ["<project1>", "<project2>"]
                        }}
                    ],
                    "weeklyTargets": [
                        {{
                            "week": 1,
                            "goal": "<goal>",
                            "tasks": ["<task1>", "<task2>"],
                            "hours": <hours>
                        }}
                    ],
                    "certifications": [
                        {{
                            "name": "<certification name>",
                            "provider": "<provider>",
                            "difficulty": "<difficulty>",
                            "estimatedTime": "<time>"
                        }}
                    ],
                    "skillsRequired": [
                        {{
                            "category": "<category>",
                            "skills": ["<skill1>", "<skill2>"],
                            "importance": "high/medium/low"
                        }}
                    ],
                    "recommendedResources": [
                        {{
                            "type": "<course/book/video>",
                            "title": "<title>",
                            "provider": "<provider>",
                            "url": "<url>",
                            "free": true/false
                        }}
                    ],
                    "progressTracker": [
                        {{
                            "milestone": "<milestone>",
                            "completed": false,
                            "dueDate": "YYYY-MM-DD"
                        }}
                    ]
                }}
                
                Make the roadmap realistic, well-structured, and tailored to the target role and current skill level.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Generate a comprehensive personalized learning roadmap for a student with the following details:
                - Target Role: {target}
                - Current Skills: {', '.join(currentSkills) if currentSkills else 'None specified'}
                - Experience Level: {experience}
                - Time Commitment: {timeCommitment}
                
                Return a JSON response with this exact structure:
                {{
                    "targetRole": "{target}",
                    "currentSkills": {json.dumps(currentSkills)},
                    "experienceLevel": "{experience}",
                    "timeCommitment": "{timeCommitment}",
                    "estimatedDuration": "<duration in months>",
                    "milestones": [
                        {{
                            "phase": "<phase name>",
                            "weeks": "<week range>",
                            "focus": "<main focus area>",
                            "skills": ["<skill1>", "<skill2>"],
                            "resources": ["<resource1>", "<resource2>"],
                            "projects": ["<project1>", "<project2>"]
                        }}
                    ],
                    "weeklyTargets": [
                        {{
                            "week": 1,
                            "goal": "<goal>",
                            "tasks": ["<task1>", "<task2>"],
                            "hours": <hours>
                        }}
                    ],
                    "certifications": [
                        {{
                            "name": "<certification name>",
                            "provider": "<provider>",
                            "difficulty": "<difficulty>",
                            "estimatedTime": "<time>"
                        }}
                    ],
                    "skillsRequired": [
                        {{
                            "category": "<category>",
                            "skills": ["<skill1>", "<skill2>"],
                            "importance": "high/medium/low"
                        }}
                    ],
                    "recommendedResources": [
                        {{
                            "type": "<course/book/video>",
                            "title": "<title>",
                            "provider": "<provider>",
                            "url": "<url>",
                            "free": true/false
                        }}
                    ],
                    "progressTracker": [
                        {{
                            "milestone": "<milestone>",
                            "completed": false,
                            "dueDate": "YYYY-MM-DD"
                        }}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert career and learning path advisor. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    adaptive = build_adaptive_path(profile)
    return {
        "targetRole": target,
        "currentSkills": currentSkills,
        "experienceLevel": experience,
        "timeCommitment": timeCommitment,
        "estimatedDuration": "6 months",
        "milestones": [
            {
                "phase": "Foundation",
                "weeks": "1-8",
                "focus": "Core CS fundamentals and programming basics",
                "skills": ["Data Structures", "Algorithms", "System Design"],
                "resources": ["LeetCode", "GeeksforGeeks", "Coursera"],
                "projects": ["Portfolio Website", "API Development"]
            },
            {
                "phase": "Intermediate",
                "weeks": "9-16",
                "focus": "Advanced concepts and frameworks",
                "skills": ["React", "Node.js", "Database Design"],
                "resources": ["React Documentation", "MDN", "freeCodeCamp"],
                "projects": ["Full-stack Application", "E-commerce Platform"]
            },
            {
                "phase": "Advanced",
                "weeks": "17-24",
                "focus": "Specialization and production-ready skills",
                "skills": ["Cloud Services", "DevOps", "Performance Optimization"],
                "resources": ["AWS Documentation", "Docker", "Kubernetes"],
                "projects": ["Microservices Architecture", "CI/CD Pipeline"]
            }
        ],
        "weeklyTargets": [
            {"week": 1, "goal": "Complete Data Structures basics", "tasks": ["Arrays", "Linked Lists", "Stacks"], "hours": 15},
            {"week": 2, "goal": "Master Algorithms", "tasks": ["Sorting", "Searching", "Recursion"], "hours": 15},
            {"week": 3, "goal": "Build first project", "tasks": ["Setup", "Development", "Deployment"], "hours": 20},
            {"week": 4, "goal": "Learn React basics", "tasks": ["Components", "State", "Props"], "hours": 15},
            {"week": 5, "goal": "Advanced React", "tasks": ["Hooks", "Context", "Redux"], "hours": 15}
        ],
        "certifications": [
            {"name": "AWS Cloud Practitioner", "provider": "Amazon", "difficulty": "Beginner", "estimatedTime": "2 weeks"},
            {"name": "Meta Front-End Developer", "provider": "Meta", "difficulty": "Intermediate", "estimatedTime": "4 weeks"}
        ],
        "skillsRequired": [
            {"category": "Programming", "skills": ["JavaScript", "Python", "TypeScript"], "importance": "high"},
            {"category": "Frontend", "skills": ["React", "HTML/CSS", "Tailwind"], "importance": "high"},
            {"category": "Backend", "skills": ["Node.js", "Express", "Databases"], "importance": "high"},
            {"category": "DevOps", "skills": ["Git", "Docker", "AWS"], "importance": "medium"}
        ],
        "recommendedResources": [
            {"type": "course", "title": "Full-Stack Web Development", "provider": "freeCodeCamp", "url": "https://freecodecamp.org", "free": true},
            {"type": "course", "title": "React - The Complete Guide", "provider": "Udemy", "url": "https://udemy.com", "free": false},
            {"type": "book", "title": "Clean Code", "provider": "Robert C. Martin", "url": "", "free": false}
        ],
        "progressTracker": [
            {"milestone": "Complete Foundation Phase", "completed": false, "dueDate": "2024-03-01"},
            {"milestone": "Build 3 Projects", "completed": false, "dueDate": "2024-04-15"},
            {"milestone": "Get First Certification", "completed": false, "dueDate": "2024-05-01"}
        ],
        "adaptiveTargets": adaptive.get("dailyTargets", [])[:5]
    }


def learning_recommendations(payload):
    import json
    import os
    from flask import current_app
    
    profile = _profile(payload)
    subjects = payload.get("subjects") or profile.get("subjects") or []
    skills = payload.get("skills") or profile.get("skills") or []
    interests = payload.get("interests") or []
    learningGoals = payload.get("learningGoals") or []
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                
                prompt = f"""
                Generate personalized learning recommendations for a student with the following details:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Skills: {', '.join(skills) if skills else 'None specified'}
                Interests: {', '.join(interests) if interests else 'None specified'}
                Learning Goals: {', '.join(learningGoals) if learningGoals else 'None specified'}
                
                Return a JSON response with this exact structure:
                {{
                    "recommendations": [
                        {{
                            "type": "<Video/Quiz/Project/Article/Course>",
                            "title": "<title>",
                            "reason": "<reason>",
                            "priority": "<High/Medium/Low>",
                            "estimatedTime": "<time>",
                            "platform": "<platform name>"
                        }}
                    ],
                    "nextBestAction": "<specific next action>",
                    "studySchedule": [
                        {{
                            "day": "<day>",
                            "tasks": ["<task 1>", "<task 2>"],
                            "duration": "<duration>"
                        }}
                    ],
                    "skillDevelopment": [
                        {{
                            "skill": "<skill>",
                            "resources": ["<resource 1>", "<resource 2>"],
                            "timeline": "<timeline>"
                        }}
                    ]
                }}
                
                Provide specific, actionable learning recommendations.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                
                prompt = f"""
                Generate personalized learning recommendations for a student with the following details:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Skills: {', '.join(skills) if skills else 'None specified'}
                Interests: {', '.join(interests) if interests else 'None specified'}
                Learning Goals: {', '.join(learningGoals) if learningGoals else 'None specified'}
                
                Return a JSON response with this exact structure:
                {{
                    "recommendations": [
                        {{
                            "type": "<Video/Quiz/Project/Article/Course>",
                            "title": "<title>",
                            "reason": "<reason>",
                            "priority": "<High/Medium/Low>",
                            "estimatedTime": "<time>",
                            "platform": "<platform name>"
                        }}
                    ],
                    "nextBestAction": "<specific next action>",
                    "studySchedule": [
                        {{
                            "day": "<day>",
                            "tasks": ["<task 1>", "<task 2>"],
                            "duration": "<duration>"
                        }}
                    ],
                    "skillDevelopment": [
                        {{
                            "skill": "<skill>",
                            "resources": ["<resource 1>", "<resource 2>"],
                            "timeline": "<timeline>"
                        }}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert learning recommender. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    weak_names = [s.get("name") for s in subjects if int(s.get("mastery", 100)) < 75][:3]
    
    return {
        "recommendations": [
            {"type": "Video", "title": f"{name} revision sprint", "reason": "Low mastery detected", "priority": "High", "estimatedTime": "45 min", "platform": "YouTube"}
            for name in (weak_names or ["Operating Systems", "Machine Learning"])
        ]
        + [
            {"type": "Quiz", "title": "Mixed department checkpoint", "reason": "Maintain streak and accuracy", "priority": "Medium", "estimatedTime": "30 min", "platform": "Platform"},
            {"type": "Project", "title": "Deploy one portfolio feature", "reason": "Improve placement readiness", "priority": "High", "estimatedTime": "2 hours", "platform": "GitHub"},
        ],
        "nextBestAction": f"Start with {weak_names[0] if weak_names else 'your weakest subject'} for 45 minutes today.",
        "studySchedule": [
            {"day": "Today", "tasks": ["Review weak topics", "Practice MCQs"], "duration": "2 hours"},
            {"day": "Tomorrow", "tasks": ["Work on project", "Learn new skill"], "duration": "3 hours"},
        ],
        "skillDevelopment": [
            {"skill": "Python", "resources": ["Coursera", "YouTube"], "timeline": "2 weeks"},
            {"skill": "React", "resources": ["Meta Front-End", "Udemy"], "timeline": "3 weeks"},
        ]
    }


def build_exam_preparation(payload):
    import json
    import os
    from flask import current_app
    
    exam = payload.get("exam") or payload.get("topic") or "Semester Exam"
    days = int(payload.get("daysLeft") or 14)
    subjects = payload.get("subjects") or []
    weakTopics = payload.get("weakTopics") or []
    hoursAvailable = payload.get("hoursAvailable") or 8
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Generate a comprehensive exam preparation plan for a student with the following details:
                - Exam: {exam}
                - Days Left: {days}
                - Subjects: {', '.join(subjects) if subjects else 'None specified'}
                - Weak Topics: {', '.join(weakTopics) if weakTopics else 'None specified'}
                - Available Hours Per Day: {hoursAvailable}
                
                Return a JSON response with this exact structure:
                {{
                    "exam": "{exam}",
                    "daysLeft": {days},
                    "subjects": {json.dumps(subjects)},
                    "weakTopics": {json.dumps(weakTopics)},
                    "hoursAvailable": {hoursAvailable},
                    "strategy": [
                        {{
                            "phase": "<phase name>",
                            "days": "<day range>",
                            "focus": "<main focus>",
                            "activities": ["<activity1>", "<activity2>"]
                        }}
                    ],
                    "dailyPlan": [
                        {{
                            "day": "Day 1",
                            "date": "YYYY-MM-DD",
                            "topics": ["<topic1>", "<topic2>"],
                            "tasks": ["<task1>", "<task2>"],
                            "hours": <hours>,
                            "priority": "high/medium/low"
                        }}
                    ],
                    "mockTests": [
                        {{
                            "name": "<test name>",
                            "topics": ["<topic1>", "<topic2>"],
                            "duration": "<duration>",
                            "questions": <number>
                        }}
                    ],
                    "importantTopics": [
                        {{
                            "topic": "<topic>",
                            "weightage": "<percentage>",
                            "difficulty": "<difficulty>"
                        }}
                    ],
                    "revisionChecklist": [
                        "<checklist item 1>",
                        "<checklist item 2>"
                    ],
                    "examDayTips": [
                        "<tip 1>",
                        "<tip 2>"
                    ]
                }}
                
                Make the plan realistic, well-structured, and focused on the weak topics and time remaining.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Generate a comprehensive exam preparation plan for a student with the following details:
                - Exam: {exam}
                - Days Left: {days}
                - Subjects: {', '.join(subjects) if subjects else 'None specified'}
                - Weak Topics: {', '.join(weakTopics) if weakTopics else 'None specified'}
                - Available Hours Per Day: {hoursAvailable}
                
                Return a JSON response with this exact structure:
                {{
                    "exam": "{exam}",
                    "daysLeft": {days},
                    "subjects": {json.dumps(subjects)},
                    "weakTopics": {json.dumps(weakTopics)},
                    "hoursAvailable": {hoursAvailable},
                    "strategy": [
                        {{
                            "phase": "<phase name>",
                            "days": "<day range>",
                            "focus": "<main focus>",
                            "activities": ["<activity1>", "<activity2>"]
                        }}
                    ],
                    "dailyPlan": [
                        {{
                            "day": "Day 1",
                            "date": "YYYY-MM-DD",
                            "topics": ["<topic1>", "<topic2>"],
                            "tasks": ["<task1>", "<task2>"],
                            "hours": <hours>,
                            "priority": "high/medium/low"
                        }}
                    ],
                    "mockTests": [
                        {{
                            "name": "<test name>",
                            "topics": ["<topic1>", "<topic2>"],
                            "duration": "<duration>",
                            "questions": <number>
                        }}
                    ],
                    "importantTopics": [
                        {{
                            "topic": "<topic>",
                            "weightage": "<percentage>",
                            "difficulty": "<difficulty>"
                        }}
                    ],
                    "revisionChecklist": [
                        "<checklist item 1>",
                        "<checklist item 2>"
                    ],
                    "examDayTips": [
                        "<tip 1>",
                        "<tip 2>"
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert exam preparation advisor. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    from datetime import datetime, timedelta
    
    dailyPlan = []
    start_date = datetime.now()
    for i in range(min(days, 7)):
        date = start_date + timedelta(days=i)
        subject = subjects[i % len(subjects)] if subjects else "General"
        dailyPlan.append({
            "day": f"Day {i + 1}",
            "date": date.strftime("%Y-%m-%d"),
            "topics": [subject],
            "tasks": [
                f"Study {subject} notes",
                f"Solve {subject} problems",
                f"Revise formulas"
            ],
            "hours": hoursAvailable,
            "priority": "high" if i < 3 else "medium"
        })
    
    return {
        "exam": exam,
        "daysLeft": days,
        "subjects": subjects,
        "weakTopics": weakTopics,
        "hoursAvailable": hoursAvailable,
        "strategy": [
            {
                "phase": "Foundation",
                "days": f"1-{days // 3}",
                "focus": "Revise weak topics and fundamentals",
                "activities": ["AI notes", "Flashcards", "Basic problems"]
            },
            {
                "phase": "Practice",
                "days": f"{days // 3 + 1}-{2 * days // 3}",
                "focus": "Topic-wise MCQs and previous-year questions",
                "activities": ["MCQ practice", "PYQ solving", "Error logging"]
            },
            {
                "phase": "Mock Tests",
                "days": f"{2 * days // 3 + 1}-{days}",
                "focus": "Full-length mock tests and revision",
                "activities": ["Mock tests", "Light revision", "Formula review"]
            }
        ],
        "dailyPlan": dailyPlan,
        "mockTests": [
            {"name": f"{exam} Mock 1", "topics": subjects[:2] if subjects else ["General"], "duration": "2 hours", "questions": 50},
            {"name": f"{exam} Mock 2", "topics": subjects[2:4] if len(subjects) > 2 else ["General"], "duration": "2 hours", "questions": 50},
            {"name": f"{exam} Mixed PYQ Set", "topics": subjects, "duration": "2.5 hours", "questions": 75}
        ],
        "importantTopics": [
            {"topic": subjects[0] if subjects else "Core Concepts", "weightage": "30%", "difficulty": "Medium"},
            {"topic": subjects[1] if len(subjects) > 1 else "Applications", "weightage": "25%", "difficulty": "High"},
            {"topic": subjects[2] if len(subjects) > 2 else "Theory", "weightage": "20%", "difficulty": "Low"}
        ],
        "revisionChecklist": [
            "Complete all weak topic revisions",
            "Solve at least 3 mock tests",
            "Review all formulas and key concepts",
            "Practice previous year questions",
            "Prepare one-page summary for each subject"
        ],
        "examDayTips": [
            "Get good sleep the night before",
            "Reach exam center early",
            "Read all questions carefully",
            "Manage time effectively",
            "Stay calm and focused"
        ]
    }


def build_revision_planner(payload):
    import json
    import os
    from flask import current_app
    
    topics = payload.get("topics") or [_topic(payload, "DBMS")]
    if isinstance(topics, str):
        topics = [item.strip() for item in topics.split(",") if item.strip()]
    difficulty = payload.get("difficulty") or "Medium"
    daysAvailable = int(payload.get("daysAvailable") or 7)
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Generate a comprehensive smart revision planner for a student with the following details:
                - Topics: {', '.join(topics)}
                - Difficulty Level: {difficulty}
                - Days Available: {daysAvailable}
                
                Return a JSON response with this exact structure:
                {{
                    "topics": {json.dumps(topics)},
                    "difficulty": "{difficulty}",
                    "daysAvailable": {daysAvailable},
                    "schedule": [
                        {{
                            "day": "Day 1",
                            "date": "YYYY-MM-DD",
                            "slots": [
                                {{
                                    "slot": "Morning",
                                    "time": "9:00 AM - 10:00 AM",
                                    "minutes": 60,
                                    "method": "<revision method>",
                                    "topic": "<topic>",
                                    "activities": ["<activity1>", "<activity2>"]
                                }}
                            ]
                        }}
                    ],
                    "spacedRepetition": [
                        {{
                            "topic": "<topic>",
                            "reviewIntervals": ["1 day", "3 days", "7 days", "14 days"],
                            "method": "<method>"
                        }}
                    ],
                    "revisionTechniques": [
                        {{
                            "technique": "<technique name>",
                            "description": "<description>",
                            "bestFor": "<topic type>"
                        }}
                    ],
                    "dailyChecklist": [
                        "<checklist item 1>",
                        "<checklist item 2>"
                    ],
                    "progressTracking": [
                        {{
                            "topic": "<topic>",
                            "masteryLevel": "<percentage>",
                            "lastRevised": "YYYY-MM-DD"
                        }}
                    ]
                }}
                
                Make the plan realistic, well-structured, and focused on effective revision techniques.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Generate a comprehensive smart revision planner for a student with the following details:
                - Topics: {', '.join(topics)}
                - Difficulty Level: {difficulty}
                - Days Available: {daysAvailable}
                
                Return a JSON response with this exact structure:
                {{
                    "topics": {json.dumps(topics)},
                    "difficulty": "{difficulty}",
                    "daysAvailable": {daysAvailable},
                    "schedule": [
                        {{
                            "day": "Day 1",
                            "date": "YYYY-MM-DD",
                            "slots": [
                                {{
                                    "slot": "Morning",
                                    "time": "9:00 AM - 10:00 AM",
                                    "minutes": 60,
                                    "method": "<revision method>",
                                    "topic": "<topic>",
                                    "activities": ["<activity1>", "<activity2>"]
                                }}
                            ]
                        }}
                    ],
                    "spacedRepetition": [
                        {{
                            "topic": "<topic>",
                            "reviewIntervals": ["1 day", "3 days", "7 days", "14 days"],
                            "method": "<method>"
                        }}
                    ],
                    "revisionTechniques": [
                        {{
                            "technique": "<technique name>",
                            "description": "<description>",
                            "bestFor": "<topic type>"
                        }}
                    ],
                    "dailyChecklist": [
                        "<checklist item 1>",
                        "<checklist item 2>"
                    ],
                    "progressTracking": [
                        {{
                            "topic": "<topic>",
                            "masteryLevel": "<percentage>",
                            "lastRevised": "YYYY-MM-DD"
                        }}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert revision planner. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    from datetime import datetime, timedelta
    
    schedule = []
    start_date = datetime.now()
    for i in range(min(daysAvailable, 7)):
        date = start_date + timedelta(days=i)
        topic = topics[i % len(topics)]
        schedule.append({
            "day": f"Day {i + 1}",
            "date": date.strftime("%Y-%m-%d"),
            "slots": [
                {
                    "slot": "Morning",
                    "time": "9:00 AM - 10:00 AM",
                    "minutes": 60,
                    "method": "Active recall + flashcards",
                    "topic": topic,
                    "activities": ["Review notes", "Practice flashcards", "Quick quiz"]
                },
                {
                    "slot": "Afternoon",
                    "time": "2:00 PM - 3:00 PM",
                    "minutes": 60,
                    "method": "MCQ sprint + mistake log",
                    "topic": topic,
                    "activities": ["Solve MCQs", "Log mistakes", "Review errors"]
                },
                {
                    "slot": "Evening",
                    "time": "7:00 PM - 7:30 PM",
                    "minutes": 30,
                    "method": "One-page summary rewrite",
                    "topic": topic,
                    "activities": ["Write summary", "Key formulas", "Important points"]
                }
            ]
        })
    
    return {
        "topics": topics,
        "difficulty": difficulty,
        "daysAvailable": daysAvailable,
        "schedule": schedule,
        "spacedRepetition": [
            {
                "topic": topic,
                "reviewIntervals": ["1 day", "3 days", "7 days", "14 days"],
                "method": "Spaced repetition with flashcards"
            }
            for topic in topics
        ],
        "revisionTechniques": [
            {
                "technique": "Active Recall",
                "description": "Test yourself instead of just re-reading",
                "bestFor": "All subjects"
            },
            {
                "technique": "Spaced Repetition",
                "description": "Review material at increasing intervals",
                "bestFor": "Long-term retention"
            },
            {
                "technique": "Feynman Technique",
                "description": "Explain concepts in simple terms",
                "bestFor": "Complex topics"
            }
        ],
        "dailyChecklist": [
            "Complete morning revision slot",
            "Solve practice problems",
            "Update mistake log",
            "Review flashcards",
            "Write one-page summary"
        ],
        "progressTracking": [
            {
                "topic": topic,
                "masteryLevel": "0%",
                "lastRevised": "Not yet"
            }
            for topic in topics
        ]
    }


def generate_question_paper(payload):
    import json
    import os
    from flask import current_app
    
    subject = _topic(payload, "Database Management System")
    difficulty = payload.get("difficulty") or "Mixed"
    marks = int(payload.get("totalMarks") or 50)
    topics = payload.get("topics") or []
    questionType = payload.get("questionType") or "Mixed"
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                prompt = f"""
                Generate a comprehensive question paper for a subject with the following details:
                - Subject: {subject}
                - Difficulty: {difficulty}
                - Total Marks: {marks}
                - Topics: {', '.join(topics) if topics else 'All topics'}
                - Question Type: {questionType}
                
                Return a JSON response with this exact structure:
                {{
                    "subject": "{subject}",
                    "difficulty": "{difficulty}",
                    "totalMarks": {marks},
                    "topics": {json.dumps(topics)},
                    "questionType": "{questionType}",
                    "sections": [
                        {{
                            "section": "<section name>",
                            "marks": <marks>,
                            "instructions": "<instructions>",
                            "questions": [
                                {{
                                    "question": "<question text>",
                                    "marks": <marks>,
                                    "options": ["<option1>", "<option2>", "<option3>", "<option4>"],
                                    "correctAnswer": "<correct option>",
                                    "type": "mcq/short/long"
                                }}
                            ]
                        }}
                    ],
                    "answerKey": [
                        {{
                            "questionNumber": <number>,
                            "answer": "<answer>",
                            "explanation": "<explanation>"
                        }}
                    ],
                    "markingScheme": "<marking scheme description>"
                }}
                
                Make the questions realistic, well-structured, and appropriate for the difficulty level.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                prompt = f"""
                Generate a comprehensive question paper for a subject with the following details:
                - Subject: {subject}
                - Difficulty: {difficulty}
                - Total Marks: {marks}
                - Topics: {', '.join(topics) if topics else 'All topics'}
                - Question Type: {questionType}
                
                Return a JSON response with this exact structure:
                {{
                    "subject": "{subject}",
                    "difficulty": "{difficulty}",
                    "totalMarks": {marks},
                    "topics": {json.dumps(topics)},
                    "questionType": "{questionType}",
                    "sections": [
                        {{
                            "section": "<section name>",
                            "marks": <marks>,
                            "instructions": "<instructions>",
                            "questions": [
                                {{
                                    "question": "<question text>",
                                    "marks": <marks>,
                                    "options": ["<option1>", "<option2>", "<option3>", "<option4>"],
                                    "correctAnswer": "<correct option>",
                                    "type": "mcq/short/long"
                                }}
                            ]
                        }}
                    ],
                    "answerKey": [
                        {{
                            "questionNumber": <number>,
                            "answer": "<answer>",
                            "explanation": "<explanation>"
                        }}
                    ],
                    "markingScheme": "<marking scheme description>"
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert question paper generator. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    return {
        "subject": subject,
        "difficulty": difficulty,
        "totalMarks": marks,
        "topics": topics,
        "questionType": questionType,
        "sections": [
            {
                "section": "A — MCQs",
                "marks": marks // 2,
                "instructions": "Choose the correct option for each question.",
                "questions": [
                    {
                        "question": f"What is the primary function of {subject}?",
                        "marks": 2,
                        "options": ["Option A", "Option B", "Option C", "Option D"],
                        "correctAnswer": "Option A",
                        "type": "mcq"
                    },
                    {
                        "question": f"Which of the following is a key concept in {subject}?",
                        "marks": 2,
                        "options": ["Option A", "Option B", "Option C", "Option D"],
                        "correctAnswer": "Option B",
                        "type": "mcq"
                    }
                ]
            },
            {
                "section": "B — Short Answer",
                "marks": marks // 4,
                "instructions": "Answer briefly in 2-3 sentences.",
                "questions": [
                    {
                        "question": f"Explain a core concept from {subject} with an example.",
                        "marks": 5,
                        "type": "short"
                    },
                    {
                        "question": f"Compare two important ideas in {subject}.",
                        "marks": 5,
                        "type": "short"
                    }
                ]
            },
            {
                "section": "C — Long Answer",
                "marks": marks // 4,
                "instructions": "Answer in detail with examples.",
                "questions": [
                    {
                        "question": f"Apply {subject} to a real-world engineering scenario.",
                        "marks": 10,
                        "type": "long"
                    }
                ]
            }
        ],
        "answerKey": [
            {"questionNumber": 1, "answer": "Option A", "explanation": "Primary function explanation"},
            {"questionNumber": 2, "answer": "Option B", "explanation": "Key concept explanation"}
        ],
        "markingScheme": "MCQs: 2 marks each, Short answers: 5 marks each, Long answers: 10 marks each"
    }


def predict_progress(payload):
    import json
    import os
    from flask import current_app
    
    profile = _profile(payload)
    subjects = payload.get("subjects") or profile.get("subjects") or []
    skills = payload.get("skills") or profile.get("skills") or []
    studyHours = payload.get("studyHours") or profile.get("dailyStudyMinutes", 90) / 60
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                
                prompt = f"""
                Predict academic and placement progress for a student with the following details:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Skills: {', '.join(skills) if skills else 'None specified'}
                Daily Study Hours: {studyHours}
                
                Return a JSON response with this exact structure:
                {{
                    "predictedExamScore": <predicted score out of 100>,
                    "predictedSemesterGpa": <predicted GPA out of 10>,
                    "placementProbability": <probability percentage>,
                    "placementReadiness": "<High/Medium/Low>",
                    "skillGrowth": [
                        {{
                            "skill": "<skill>",
                            "currentLevel": "<current level>",
                            "predictedLevel": "<predicted level>",
                            "growthRate": "<growth rate>"
                        }}
                    ],
                    "confidenceScore": <confidence score out of 100>,
                    "riskFactors": [
                        "<risk factor 1>",
                        "<risk factor 2>"
                    ],
                    "improvementSuggestions": [
                        "<suggestion 1>",
                        "<suggestion 2>"
                    ],
                    "focusAreas": [
                        {{
                            "area": "<area>",
                            "priority": "<High/Medium/Low>",
                            "action": "<action>"
                        }}
                    ]
                }}
                
                Provide realistic predictions based on current performance.
                """
                
                response = model.generate_content(prompt)
                result_text = response.text
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                
                prompt = f"""
                Predict academic and placement progress for a student with the following details:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Skills: {', '.join(skills) if skills else 'None specified'}
                Daily Study Hours: {studyHours}
                
                Return a JSON response with this exact structure:
                {{
                    "predictedExamScore": <predicted score out of 100>,
                    "predictedSemesterGpa": <predicted GPA out of 10>,
                    "placementProbability": <probability percentage>,
                    "placementReadiness": "<High/Medium/Low>",
                    "skillGrowth": [
                        {{
                            "skill": "<skill>",
                            "currentLevel": "<current level>",
                            "predictedLevel": "<predicted level>",
                            "growthRate": "<growth rate>"
                        }}
                    ],
                    "confidenceScore": <confidence score out of 100>,
                    "riskFactors": [
                        "<risk factor 1>",
                        "<risk factor 2>"
                    ],
                    "improvementSuggestions": [
                        "<suggestion 1>",
                        "<suggestion 2>"
                    ],
                    "focusAreas": [
                        {{
                            "area": "<area>",
                            "priority": "<High/Medium/Low>",
                            "action": "<action>"
                        }}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert academic predictor. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    avg_mastery = round(sum(int(s.get("mastery", 70)) for s in subjects) / max(len(subjects), 1)) if subjects else 72
    placement = predict_placement(payload)
    weak_topics = detect_weak_topics(payload)["weakTopics"][:3]
    
    return {
        "predictedExamScore": min(95, avg_mastery + 8),
        "predictedSemesterGpa": round(6.5 + avg_mastery / 25, 2),
        "placementProbability": placement["placementProbability"],
        "placementReadiness": placement["readinessBand"],
        "skillGrowth": [
            {"skill": "Python", "currentLevel": "Intermediate", "predictedLevel": "Advanced", "growthRate": "+20%"},
            {"skill": "Problem Solving", "currentLevel": "Intermediate", "predictedLevel": "Advanced", "growthRate": "+15%"},
        ],
        "confidenceScore": 78,
        "riskFactors": ["Inconsistent study schedule", "Weak fundamentals in core subjects"],
        "improvementSuggestions": ["Maintain consistent study schedule", "Focus on weak areas", "Practice more problems"],
        "focusAreas": [
            {
                "area": t["topic"],
                "priority": t["priority"],
                "action": t["action"]
            }
            for t in weak_topics
        ]
    }


def build_performance_dashboard(payload):
    import json
    import os
    from flask import current_app
    
    profile = _profile(payload)
    subjects = payload.get("subjects") or profile.get("subjects") or []
    quizScores = payload.get("quizScores") or profile.get("quizScores") or []
    attendance = payload.get("attendance") or profile.get("attendance") or 85
    
    ai_provider = os.getenv("AI_PROVIDER", "demo")
    
    if ai_provider == "gemini":
        try:
            import google.generativeai as genai
            api_key = os.getenv("GEMINI_API_KEY")
            if api_key:
                genai.configure(api_key=api_key)
                model = genai.GenerativeModel('gemini-pro')
                
            subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
            quiz_text = ", ".join([f"{q.get('topic')}: {q.get('score')}%" for q in quizScores[:5]])
                
            prompt = f"""
                Build a comprehensive performance dashboard for a student with the following details:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Quiz Scores: {quiz_text if quiz_text else 'None'}
                Attendance: {attendance}%
                
                Return a JSON response with this exact structure:
                {{
                    "overview": {{
                        "subjectsTracked": <number>,
                        "averageMastery": <average mastery percentage>,
                        "studyMinutesToday": <minutes>,
                        "streakDays": <streak days>,
                        "attendanceRate": <attendance percentage>
                    }},
                    "charts": {{
                        "masteryBySubject": [
                            {{"label": "<subject>", "value": <mastery>}}
                        ],
                        "weeklyActivity": [
                            {{"week": "W1", "value": <activity>}},
                            {{"week": "W2", "value": <activity>}},
                            {{"week": "W3", "value": <activity>}},
                            {{"week": "W4", "value": <activity>}}
                        ],
                        "quizPerformance": [
                            {{"date": "<date>", "score": <score>}}
                        ]
                    }},
                    "insights": [
                        "<insight 1>",
                        "<insight 2>"
                    ],
                    "recommendations": [
                        "<recommendation 1>",
                        "<recommendation 2>"
                    ],
                    "achievements": [
                        {{"title": "<achievement>", "date": "<date>"}}
                    ]
                }}
                
                Provide detailed analytics and actionable insights.
                """
                
            response = model.generate_content(prompt)
            result_text = response.text
            
            if "```json" in result_text:
                result_text = result_text.split("```json")[1].split("```")[0].strip()
            elif "```" in result_text:
                result_text = result_text.split("```")[1].split("```")[0].strip()
            
            result = json.loads(result_text)
            return result
        except Exception as e:
            current_app.logger.error(f"Gemini API error: {str(e)}")
    
    elif ai_provider == "openai":
        try:
            import openai
            api_key = os.getenv("OPENAI_API_KEY")
            if api_key:
                openai.api_key = api_key
                
                subjects_text = ", ".join([f"{s.get('name')} (mastery: {s.get('mastery')}%)" for s in subjects])
                quiz_text = ", ".join([f"{q.get('topic')}: {q.get('score')}%" for q in quizScores[:5]])
                
                prompt = f"""
                Build a comprehensive performance dashboard for a student with the following details:
                
                Subjects with mastery levels:
                {subjects_text}
                
                Quiz Scores: {quiz_text if quiz_text else 'None'}
                Attendance: {attendance}%
                
                Return a JSON response with this exact structure:
                {{
                    "overview": {{
                        "subjectsTracked": <number>,
                        "averageMastery": <average mastery percentage>,
                        "studyMinutesToday": <minutes>,
                        "streakDays": <streak days>,
                        "attendanceRate": <attendance percentage>
                    }},
                    "charts": {{
                        "masteryBySubject": [
                            {{"label": "<subject>", "value": <mastery>}}
                        ],
                        "weeklyActivity": [
                            {{"week": "W1", "value": <activity>}},
                            {{"week": "W2", "value": <activity>}},
                            {{"week": "W3", "value": <activity>}},
                            {{"week": "W4", "value": <activity>}}
                        ],
                        "quizPerformance": [
                            {{"date": "<date>", "score": <score>}}
                        ]
                    }},
                    "insights": [
                        "<insight 1>",
                        "<insight 2>"
                    ],
                    "recommendations": [
                        "<recommendation 1>",
                        "<recommendation 2>"
                    ],
                    "achievements": [
                        {{"title": "<achievement>", "date": "<date>"}}
                    ]
                }}
                """
                
                response = openai.ChatCompletion.create(
                    model="gpt-3.5-turbo",
                    messages=[
                        {"role": "system", "content": "You are an expert learning analyst. Generate valid JSON responses only."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7
                )
                
                result_text = response.choices[0].message.content
                
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                result = json.loads(result_text)
                return result
        except Exception as e:
            current_app.logger.error(f"OpenAI API error: {str(e)}")
    
    # Fallback to demo mode
    return {
        "overview": {
            "subjectsTracked": len(subjects),
            "averageMastery": round(sum(int(s.get("mastery", 0)) for s in subjects) / max(len(subjects), 1)) if subjects else 0,
            "studyMinutesToday": profile.get("dailyStudyMinutes") or 90,
            "streakDays": 12,
            "attendanceRate": attendance
        },
        "charts": {
            "masteryBySubject": [{"label": s.get("name", "Subject"), "value": int(s.get("mastery", 0))} for s in subjects[:8]],
            "weeklyActivity": [
                {"week": "W1", "value": 62},
                {"week": "W2", "value": 71},
                {"week": "W3", "value": 78},
                {"week": "W4", "value": 82},
            ],
            "quizPerformance": [
                {"date": "2024-01-15", "score": 75},
                {"date": "2024-01-22", "score": 82},
                {"date": "2024-01-29", "score": 88},
            ]
        },
        "insights": [
            "Students who complete 2 AI quizzes per week improve accuracy by ~12%.",
            "Your weakest topics should be scheduled before high-weight exam units.",
            "Consistent daily study of 90+ minutes correlates with 15% better exam performance."
        ],
        "recommendations": [
            "Increase daily study time to 2 hours for better retention",
            "Focus on subjects with mastery below 70%",
            "Take at least 2 quizzes per week to track progress"
        ],
        "achievements": [
            {"title": "7-Day Streak", "date": "2024-01-20"},
            {"title": "Quiz Master", "date": "2024-01-25"}
        ]
    }
