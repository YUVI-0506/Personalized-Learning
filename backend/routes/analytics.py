from flask import Blueprint, jsonify

from services.digital_twin import build_learning_analytics, build_student_dashboard, build_twin_profile
from services.repository import load_admin_analytics, load_faculty_analytics, load_student_profile
from utils.security import token_required

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.get("/student")
@token_required
def student_analytics(current_user):
    profile = load_student_profile(current_user.get("sub"))
    dashboard = build_student_dashboard(profile)
    twin = build_twin_profile(profile)
    return jsonify(
        {
            "overview": dashboard["scores"],
            "predictions": twin["predictions"],
            "attendanceTrend": dashboard["attendanceTrend"],
            "quizTrend": dashboard["quizTrend"],
            "skillTrend": dashboard["skillTrend"],
            "weakTopics": dashboard["weakTopics"],
            "careerAnalytics": dashboard["careerAnalytics"],
        }
    )


@analytics_bp.get("/learning")
@token_required
def learning_analytics(current_user):
    profile = load_student_profile(current_user.get("sub"))
    return jsonify(build_learning_analytics(profile))


@analytics_bp.get("/faculty")
@token_required
def faculty_analytics(current_user):
    if current_user.get("role") not in {"faculty", "admin"}:
        return jsonify({"message": "Faculty access required"}), 403
    department = current_user.get("department")
    return jsonify(load_faculty_analytics(department_filter=department))


@analytics_bp.get("/admin")
@token_required
def admin_analytics(current_user):
    if current_user.get("role") != "admin":
        return jsonify({"message": "Admin access required"}), 403
    return jsonify(load_admin_analytics())
