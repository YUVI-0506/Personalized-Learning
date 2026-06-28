from flask import Blueprint, jsonify, request

from services.repository import load_market_feedback_dashboard, save_market_feedback
from utils.security import roles_required, token_required

feedback_bp = Blueprint("feedback", __name__)

FEATURE_OPTIONS = {
    "AI Tutor",
    "Study Hub",
    "Digital Twin",
    "Career Mentor",
    "Coding Hub",
    "Progress Analytics",
    "Analytics & Reports",
    "Content Studio",
    "Calendar",
    "Other",
}


def _validate_feedback_payload(payload):
    name = (payload.get("name") or "").strip()
    role = (payload.get("role") or "").strip()
    rating = payload.get("rating")
    most_liked_feature = (payload.get("mostLikedFeature") or "").strip()
    improvement_suggestion = (payload.get("improvementSuggestion") or "").strip()
    would_recommend = payload.get("wouldRecommend")

    if not name or len(name) < 2:
        return None, "Name must be at least 2 characters."
    if len(name) > 120:
        return None, "Name must be 120 characters or fewer."
    if role not in {"Student", "Faculty"}:
        return None, "Role must be Student or Faculty."
    try:
        rating = int(rating)
    except (TypeError, ValueError):
        return None, "Rating must be a number between 1 and 5."
    if rating < 1 or rating > 5:
        return None, "Rating must be between 1 and 5."
    if not most_liked_feature:
        return None, "Most liked feature is required."
    if len(most_liked_feature) > 255:
        return None, "Most liked feature must be 255 characters or fewer."
    if not improvement_suggestion or len(improvement_suggestion) < 10:
        return None, "Improvement suggestion must be at least 10 characters."
    if len(improvement_suggestion) > 2000:
        return None, "Improvement suggestion must be 2000 characters or fewer."
    if would_recommend not in {True, False, "yes", "no", "Yes", "No", 1, 0}:
        return None, "Would recommend must be Yes or No."
    recommend = would_recommend in {True, "yes", "Yes", 1}

    return {
        "name": name,
        "role": role,
        "rating": rating,
        "mostLikedFeature": most_liked_feature,
        "improvementSuggestion": improvement_suggestion,
        "wouldRecommend": recommend,
    }, None


@feedback_bp.post("")
@roles_required("student", "faculty")
def submit_feedback(current_user):
    payload, error = _validate_feedback_payload(request.get_json(silent=True) or {})
    if error:
        return jsonify({"message": error}), 400

    if current_user.get("role") == "student" and payload["role"] != "Student":
        return jsonify({"message": "Student accounts must submit feedback as Student."}), 400
    if current_user.get("role") == "faculty" and payload["role"] != "Faculty":
        return jsonify({"message": "Faculty accounts must submit feedback as Faculty."}), 400

    entry = save_market_feedback(current_user.get("sub"), payload)
    if not entry:
        return jsonify({"message": "Unable to save feedback. Database may be unavailable."}), 503
    return jsonify({"message": "Thank you for your feedback!", "entry": entry}), 201


@feedback_bp.get("/dashboard")
@roles_required("admin")
def feedback_dashboard(current_user):
    return jsonify(load_market_feedback_dashboard())


@feedback_bp.get("/features")
@token_required
def feature_options(current_user):
    return jsonify({"features": sorted(FEATURE_OPTIONS)})
