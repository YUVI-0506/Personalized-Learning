import os

from flask import Blueprint, current_app, jsonify, request, send_file

from services.repository import (
    get_faculty_note_file,
    load_faculty_dashboard,
    load_faculty_notes,
    save_faculty_note,
)
from utils.security import roles_required

faculty_bp = Blueprint("faculty", __name__)


@faculty_bp.get("/dashboard")
@roles_required("faculty")
def dashboard(current_user):
    department = current_user.get("department")
    return jsonify(load_faculty_dashboard(department_filter=department, faculty_id=current_user.get("sub")))


@faculty_bp.get("/notes")
@roles_required("faculty")
def list_notes(current_user):
    notes = load_faculty_notes(current_user.get("sub"), current_user.get("department"))
    return jsonify({"notes": notes})


@faculty_bp.post("/notes")
@roles_required("faculty")
def upload_note(current_user):
    payload = request.form.to_dict()
    uploaded_file = request.files.get("file")
    try:
        note = save_faculty_note(current_user.get("sub"), current_user.get("department"), payload, uploaded_file)
        return jsonify({"message": "Note uploaded successfully", "note": note}), 201
    except ValueError as error:
        return jsonify({"message": str(error)}), 400
    except Exception as error:
        return jsonify({"message": f"Upload failed: {error}"}), 500


@faculty_bp.get("/notes/<int:note_id>/file")
@roles_required("faculty")
def download_note(current_user, note_id):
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
