from flask import Blueprint, current_app, jsonify, request, send_file

from services.digital_twin import (
    build_adaptive_path,
    build_student_dashboard,
    build_twin_profile,
    generate_recommendations,
)
from services.repository import (
    get_faculty_note_file,
    load_learning_recommendations,
    load_marketplace_items,
    load_student_notes,
    load_student_profile,
)
from utils.cache import cached
from utils.errors import error_handler
from utils.logging import log_request
from utils.security import roles_required

students_bp = Blueprint("students", __name__)


@students_bp.get("/me/dashboard")
@roles_required("student")
@log_request
@error_handler
@cached(ttl=300, key_prefix="dashboard")
def dashboard(current_user):
    profile = load_student_profile(current_user.get("sub"))
    return jsonify(build_student_dashboard(profile))


@students_bp.get("/me/twin")
@roles_required("student")
@log_request
@error_handler
@cached(ttl=600, key_prefix="twin")
def twin(current_user):
    profile = load_student_profile(current_user.get("sub"))
    return jsonify(build_twin_profile(profile))


@students_bp.get("/me/recommendations")
@roles_required("student")
@log_request
@error_handler
@cached(ttl=300, key_prefix="recommendations")
def recommendations(current_user):
    profile = load_student_profile(current_user.get("sub"))
    return jsonify(load_learning_recommendations(profile["id"], generate_recommendations(profile)))


@students_bp.get("/me/learning-path")
@roles_required("student")
@log_request
@error_handler
@cached(ttl=600, key_prefix="learning_path")
def learning_path(current_user):
    profile = load_student_profile(current_user.get("sub"))
    return jsonify(build_adaptive_path(profile))


@students_bp.get("/marketplace")
@roles_required("student")
def marketplace(_current_user):
    return jsonify({"items": load_marketplace_items()})


@students_bp.get("/me/notes")
@roles_required("student")
def notes(current_user):
    search = request.args.get("search")
    subject_id = request.args.get("subject") or request.args.get("subjectId")
    semester = request.args.get("semester")
    sort = request.args.get("sort", "latest")
    notes_list = load_student_notes(current_user, search=search, subject_id=subject_id, semester=semester, sort=sort)
    return jsonify({"notes": notes_list})


@students_bp.get("/me/notes/<int:note_id>/file")
@roles_required("student")
def note_file(current_user, note_id):
    import os

    row, error = get_faculty_note_file(note_id, current_user)
    if error:
        status = 404 if error == "Note not found" else 403
        return jsonify({"message": error}), status

    file_path = os.path.join(
        current_app.config["UPLOAD_FOLDER"],
        "faculty_notes",
        row["department_id"],
        row["stored_filename"],
    )
    if not os.path.isfile(file_path):
        return jsonify({"message": "File not found on server"}), 404

    as_attachment = request.args.get("download") == "1"
    return send_file(
        file_path,
        mimetype=row.get("mime_type") or "application/octet-stream",
        as_attachment=as_attachment,
        download_name=row.get("original_filename") or row.get("stored_filename"),
    )
