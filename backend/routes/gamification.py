from flask import Blueprint, jsonify

from services.repository import load_gamification, resolve_student_id
from utils.security import roles_required

gamification_bp = Blueprint("gamification", __name__)


@gamification_bp.get("/profile")
@roles_required("student")
def profile(current_user):
    student_id = resolve_student_id(current_user.get("sub"))
    if not student_id:
        return jsonify({"message": "Student profile not found"}), 404
    return jsonify(load_gamification(student_id))
