def clamp(value, low=0, high=100):
    return max(low, min(high, round(value)))


def average(values):
    values = list(values)
    return round(sum(values) / len(values), 1) if values else 0


def skill_readiness(student):
    return average((skill["current"] / skill["target"]) * 100 for skill in student["skills"])


def build_scores(student):
    wellness = student["wellness"]
    learning_score = clamp(
        student["quizAccuracy"] * 0.3
        + student["assignmentScore"] * 0.25
        + student["learningSpeed"] * 0.2
        + student["screenFocus"] * 0.15
        + min(student["streakDays"] * 3, 100) * 0.1
    )
    health_score = clamp(
        student["attendance"] * 0.25
        + wellness["mood"] * 0.2
        + wellness["focus"] * 0.2
        + wellness["productivity"] * 0.2
        + (100 - wellness["burnoutRisk"]) * 0.15
    )
    career_score = clamp(
        skill_readiness(student) * 0.35
        + student["career"]["projects"] * 8
        + student["career"]["githubActivity"] * 0.15
        + student["career"]["resumeScore"] * 0.25
    )
    placement_score = clamp(
        career_score * 0.35
        + student["codingScore"] * 0.25
        + student["career"]["mockInterviewScore"] * 0.2
        + skill_readiness(student) * 0.2
    )
    return {
        "studentHealthScore": health_score,
        "learningScore": learning_score,
        "careerReadinessScore": career_score,
        "placementReadinessScore": placement_score,
    }


def build_predictions(student):
    scores = build_scores(student)
    weak_subject_penalty = len([s for s in student["subjects"] if s["status"] == "weak"]) * 3
    semester_gpa = clamp((scores["learningScore"] * 0.06) + 3.2 - weak_subject_penalty * 0.03, 0, 10)
    expected_exam_score = clamp(scores["learningScore"] * 0.72 + student["attendance"] * 0.18)
    backlog_risk = clamp(100 - scores["learningScore"] + weak_subject_penalty + max(0, 75 - student["attendance"]))
    placement_chance = scores["placementReadinessScore"]
    internship_probability = clamp(placement_chance * 0.72 + student["career"]["githubActivity"] * 0.18)
    study_hours_needed = clamp((100 - expected_exam_score) * 1.5 + weak_subject_penalty, 8, 56)
    return {
        "semesterGpa": round(semester_gpa / 10, 2),
        "examScore": expected_exam_score,
        "backlogRisk": backlog_risk,
        "placementChance": placement_chance,
        "internshipProbability": internship_probability,
        "studyHoursNeeded": study_hours_needed,
        "riskTopics": [subject["name"] for subject in student["subjects"] if subject["mastery"] < 70],
    }


def build_alerts(student):
    alerts = []
    predictions = build_predictions(student)
    if student["attendance"] < 75:
        alerts.append(
            {
                "severity": "high",
                "title": "Attendance risk",
                "message": "Attendance is below the safe threshold for exam eligibility.",
            }
        )
    if predictions["backlogRisk"] > 35:
        alerts.append(
            {
                "severity": "medium",
                "title": "Backlog watch",
                "message": "Weak topics and recent quiz patterns indicate backlog risk.",
            }
        )
    if student["wellness"]["burnoutRisk"] > 45:
        alerts.append(
            {
                "severity": "medium",
                "title": "Burnout signal",
                "message": "Study sessions are long but focus quality is dipping.",
            }
        )
    if not alerts:
        alerts.append(
            {
                "severity": "positive",
                "title": "Momentum is healthy",
                "message": "Learning, attendance, and wellness signals are within a stable range.",
            }
        )
    return alerts


def generate_recommendations(student):
    weak_topics = [subject for subject in student["subjects"] if subject["mastery"] < 70]
    skill_gaps = sorted(
        student["skills"],
        key=lambda skill: skill["target"] - skill["current"],
        reverse=True,
    )[:3]
    recommendations = [
        {
            "type": "adaptive_learning",
            "title": f"Repair {topic['name']} foundations",
            "reason": f"Mastery is {topic['mastery']}% and trend is {topic['trend']} points.",
            "action": "Open a simplified concept path with practice checkpoints.",
        }
        for topic in weak_topics
    ]
    recommendations.extend(
        {
            "type": "skill_gap",
            "title": f"Close the {skill['name']} skill gap",
            "reason": f"Current {skill['current']}% vs target {skill['target']}%.",
            "action": "Start a 7-day micro roadmap with daily tasks.",
        }
        for skill in skill_gaps
    )
    recommendations.append(
        {
            "type": "career",
            "title": "Prepare for AI Full Stack internships",
            "reason": "Your React, SQL, and Python signals match early product engineering roles.",
            "action": "Build one portfolio project and schedule two mock interviews.",
        }
    )
    return recommendations[:6]


def build_adaptive_path(student):
    weak_topics = [subject for subject in student["subjects"] if subject["mastery"] < 70]
    path = []
    for index, topic in enumerate(weak_topics, start=1):
        path.append(
            {
                "day": index,
                "topic": topic["name"],
                "target": "Raise mastery by 8 points",
                "aiAction": "Simplify content, generate extra practice, recommend videos, and create revision notes.",
                "tasks": [
                    "Watch one concept explainer",
                    "Solve 8 adaptive questions",
                    "Create a one-page revision sheet",
                    "Take a checkpoint quiz",
                ],
            }
        )
    path.append(
        {
            "day": len(path) + 1,
            "topic": "Placement readiness sprint",
            "target": "Improve DSA and communication confidence",
            "aiAction": "Generate coding drills and mock interview feedback.",
            "tasks": [
                "Solve two DSA problems",
                "Record one HR answer",
                "Update resume project bullets",
                "Review confidence score",
            ],
        }
    )
    return {"dailyTargets": path, "focusMinutes": student["dailyStudyMinutes"], "learningStyle": student["learningStyle"]}


def build_learning_dna(student):
    return [
        {"label": "Consistency", "value": clamp(student["streakDays"] * 7)},
        {"label": "Concept Depth", "value": average(subject["mastery"] for subject in student["subjects"])},
        {"label": "Practice Bias", "value": clamp(student["codingScore"] * 0.7 + student["quizAccuracy"] * 0.3)},
        {"label": "Career Clarity", "value": clamp(len(student["interests"]) * 18 + student["career"]["resumeScore"] * 0.25)},
        {"label": "Focus Rhythm", "value": student["screenFocus"]},
    ]


def build_twin_profile(student):
    scores = build_scores(student)
    predictions = build_predictions(student)
    weak_subjects = [subject for subject in student["subjects"] if subject["status"] == "weak"]
    strong_subjects = [subject for subject in student["subjects"] if subject["status"] == "strong"]
    return {
        "student": {
            "id": student["id"],
            "name": student["name"],
            "branch": student["branch"],
            "semester": student["semester"],
            "preferredLanguage": student["preferredLanguage"],
            "learningStyle": student["learningStyle"],
        },
        "scores": scores,
        "predictions": predictions,
        "alerts": build_alerts(student),
        "weakSubjects": weak_subjects,
        "strongSubjects": strong_subjects,
        "interests": student["interests"],
        "learningDna": build_learning_dna(student),
        "skillGaps": [
            {
                "name": skill["name"],
                "gap": skill["target"] - skill["current"],
                "current": skill["current"],
                "target": skill["target"],
            }
            for skill in student["skills"]
        ],
    }


def build_student_dashboard(student):
    scores = build_scores(student)
    return {
        "student": {
            "name": student["name"],
            "branch": student["branch"],
            "semester": student["semester"],
            "targetRole": student["career"]["targetRole"],
        },
        "scores": scores,
        "attendanceTrend": student["attendanceTrend"],
        "quizTrend": student["quizHistory"],
        "skillTrend": student["skills"],
        "codingTrend": student["codingHistory"],
        "weakTopics": [subject for subject in student["subjects"] if subject["mastery"] < 70],
        "careerAnalytics": student["career"],
        "wellness": student["wellness"],
        "recommendations": generate_recommendations(student),
    }


def build_learning_analytics(student):
    dashboard = build_student_dashboard(student)
    twin = build_twin_profile(student)
    weekly_progress = [
        {
            "week": row["week"],
            "learning": row["accuracy"],
            "coding": student["codingHistory"][index]["score"] if index < len(student["codingHistory"]) else row["accuracy"] - 5,
        }
        for index, row in enumerate(student["quizHistory"])
    ]
    monthly_progress = [
        {
            "month": row["month"],
            "attendance": row["value"],
            "learning": min(100, row["value"] - 6 + index * 3),
        }
        for index, row in enumerate(student["attendanceTrend"])
    ]
    return {
        "scores": dashboard["scores"],
        "weeklyProgress": weekly_progress,
        "monthlyProgress": monthly_progress,
        "subjectMastery": student["subjects"],
        "skillRadar": [
            {"label": skill["name"], "value": skill["current"], "target": skill["target"]}
            for skill in student["skills"]
        ],
        "predictions": twin["predictions"],
        "aiInsights": [
            "Increase DSA practice frequency to improve placement readiness.",
            "Operating Systems needs concept repair before the next mock test.",
            "Machine Learning progress is improving, but evaluation metrics need revision.",
            "Attendance and wellness are stable enough for a higher intensity weekly sprint.",
        ],
    }
