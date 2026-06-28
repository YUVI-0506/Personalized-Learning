from flask import Blueprint, current_app, jsonify, request

from services.ai_engine import (
    analyze_resume,
    build_career_mentor_report,
    build_exam_preparation,
    build_flashcards,
    build_hackathon_plan,
    build_interview_feedback,
    build_performance_dashboard,
    build_personalized_roadmap,
    build_project_ideas,
    build_quiz,
    build_research_summary,
    build_resume,
    build_revision_planner,
    build_skill_gap_report,
    build_study_plan,
    compute_ats_score,
    detect_weak_topics,
    find_internships,
    generate_notes,
    generate_question_paper,
    learning_recommendations,
    predict_placement,
    predict_progress,
    review_code,
    simulate_interview,
    solve_doubt,
    tutor_reply,
    voice_tutor_reply,
)
from services.repository import (
    get_user_subscription_row,
    increment_ai_chat_usage,
    list_ai_artifacts,
    record_ai_usage_event,
    save_ai_artifact,
)
from services.subscription import API_COST_PER_CALL_INR, check_ai_access, endpoint_requires_chat_increment
from utils.cache import cached
from utils.errors import error_handler
from utils.logging import log_request
from utils.security import token_required, verify_token

ai_bp = Blueprint("ai", __name__)


def _resolve_current_user():
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.replace("Bearer ", "", 1).strip()
    if not token:
        return None
    return verify_token(token, current_app.config["SECRET_KEY"])


@ai_bp.before_request
def enforce_subscription():
    if request.method != "POST":
        return None
    endpoint = request.path.rstrip("/").split("/")[-1]
    if not endpoint or endpoint == "ai":
        return None

    current_user = _resolve_current_user()
    if not current_user:
        return None

    subscription_row = get_user_subscription_row(current_user.get("sub"))
    access = check_ai_access(subscription_row, current_user.get("role"), endpoint)
    if not access["allowed"]:
        return (
            jsonify(
                {
                    "message": access["message"],
                    "upgradeRequired": True,
                    "upgradePlan": access.get("upgradePlan"),
                    "plan": access.get("plan"),
                }
            ),
            402,
        )
    return None


def _save(current_user, artifact_type, title, result):
    endpoint = request.path.rstrip("/").split("/")[-1]
    subscription_row = get_user_subscription_row(current_user.get("sub"))
    plan = (subscription_row or {}).get("plan") or "free"
    if endpoint_requires_chat_increment(endpoint):
        increment_ai_chat_usage(current_user.get("sub"))
    record_ai_usage_event(current_user.get("sub"), endpoint, plan, API_COST_PER_CALL_INR)
    save_ai_artifact(current_user.get("sub"), artifact_type, title, result)
    return jsonify(result)


@ai_bp.post("/tutor")
@token_required
def tutor(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "tutor", "AI Tutor Session", tutor_reply(payload))


@ai_bp.post("/voice-tutor")
@token_required
def voice_tutor(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "tutor", "AI Voice Tutor Session", voice_tutor_reply(payload))


@ai_bp.post("/notes")
@token_required
def notes(current_user):
    payload = request.get_json(silent=True) or {}
    result = generate_notes(payload)
    return _save(current_user, "notes", result.get("title", "Smart Notes"), result)


@ai_bp.post("/flashcards")
@token_required
def flashcards(current_user):
    payload = request.get_json(silent=True) or {}
    result = build_flashcards(payload)
    return _save(current_user, "flashcards", f"{result.get('topic', 'Subject')} Flashcards", result)


@ai_bp.post("/quiz")
@token_required
@log_request
@error_handler
@cached(ttl=600, key_prefix="quiz")
def quiz(current_user):
    payload = request.get_json(silent=True) or {}
    result = build_quiz(payload)
    return _save(current_user, "quiz", f"{result.get('topic', 'Subject')} Quiz", result)


@ai_bp.post("/skill-gap")
@token_required
@log_request
@error_handler
@cached(ttl=900, key_prefix="skill_gap")
def skill_gap(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "skill_gap", "Skill Gap Report", build_skill_gap_report(payload))


@ai_bp.post("/doubt-solver")
@token_required
def doubt_solver(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "notes", "AI Doubt Solver", solve_doubt(payload))


@ai_bp.post("/career-mentor")
@token_required
def career_mentor(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "career", "AI Career Mentor", build_career_mentor_report(payload))


@ai_bp.post("/resume-analyzer")
@token_required
def resume_analyzer(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "resume", "AI Resume Analyzer", analyze_resume(payload))


@ai_bp.post("/resume-builder")
@token_required
def resume_builder(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "resume", "AI Resume Builder", build_resume(payload))


@ai_bp.post("/ats-score")
@token_required
def ats_score(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "resume", "AI ATS Score", compute_ats_score(payload))


@ai_bp.post("/internship-finder")
@token_required
def internship_finder(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "career", "AI Internship Finder", find_internships(payload))


@ai_bp.post("/placement-predictor")
@token_required
def placement_predictor(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "analytics", "AI Placement Predictor", predict_placement(payload))


@ai_bp.post("/interview")
@token_required
def interview(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "interview", "Interview Feedback", build_interview_feedback(payload))


@ai_bp.post("/interview-simulator")
@token_required
def interview_simulator(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "interview", "AI Interview Simulator", simulate_interview(payload))


@ai_bp.post("/interview-coach")
@token_required
def interview_coach(current_user):
    payload = request.get_json(silent=True) or {}
    feedback = build_interview_feedback(payload)
    simulation = simulate_interview(payload)
    result = {**feedback, "practiceQuestions": simulation.get("questions", []), "practiceLoop": simulation.get("practiceLoop", [])}
    return _save(current_user, "interview", "AI Interview Coach", result)


@ai_bp.post("/code-review")
@token_required
def code_review(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "code_review", "AI Code Review", review_code(payload))


@ai_bp.post("/coding-assistant")
@token_required
def coding_assistant(current_user):
    payload = request.get_json(silent=True) or {}
    review = review_code(payload)
    result = {
        **review,
        "assistantTips": [
            "Explain your approach before optimizing.",
            "Add tests for edge cases and empty inputs.",
            "Compare time and space complexity tradeoffs aloud.",
        ],
    }
    return _save(current_user, "code_review", "AI Coding Assistant", result)


@ai_bp.post("/study-plan")
@token_required
def study_plan(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "study_plan", "AI Study Plan", build_study_plan(payload))


@ai_bp.post("/weak-topics")
@token_required
def weak_topics(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "analytics", "Weak Topic Detection", detect_weak_topics(payload))


@ai_bp.post("/roadmap")
@token_required
def roadmap(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "study_plan", "Personalized Roadmap", build_personalized_roadmap(payload))


@ai_bp.post("/recommendations")
@token_required
def recommendations(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "analytics", "Learning Recommendations", learning_recommendations(payload))


@ai_bp.post("/exam-prep")
@token_required
def exam_prep(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "study_plan", "Exam Preparation Plan", build_exam_preparation(payload))


@ai_bp.post("/revision-planner")
@token_required
def revision_planner(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "study_plan", "Smart Revision Planner", build_revision_planner(payload))


@ai_bp.post("/question-paper")
@token_required
def question_paper(current_user):
    payload = request.get_json(silent=True) or {}
    result = generate_question_paper(payload)
    return _save(current_user, "quiz", f"{result.get('subject', 'Subject')} Question Paper", result)


@ai_bp.post("/progress-prediction")
@token_required
def progress_prediction(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "analytics", "Progress Prediction", predict_progress(payload))


@ai_bp.post("/performance-dashboard")
@token_required
def performance_dashboard(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "analytics", "Performance Dashboard", build_performance_dashboard(payload))


@ai_bp.post("/project-ideas")
@token_required
def project_ideas(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "notes", "AI Project Ideas", build_project_ideas(payload))


@ai_bp.post("/research-summary")
@token_required
def research_summary(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "notes", "AI Research Summary", build_research_summary(payload))


@ai_bp.post("/hackathon-mentor")
@token_required
def hackathon_mentor(current_user):
    payload = request.get_json(silent=True) or {}
    return _save(current_user, "notes", "AI Hackathon Mentor", build_hackathon_plan(payload))


@ai_bp.get("/artifacts")
@token_required
def artifacts(current_user):
    return jsonify({"artifacts": list_ai_artifacts(current_user.get("sub"))})
