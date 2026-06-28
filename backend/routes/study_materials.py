import os
import uuid
from flask import Blueprint, current_app, jsonify, request, send_file
from werkzeug.utils import secure_filename

from services.repository import (
    add_bookmark,
    create_announcement,
    create_assignment,
    create_lecture,
    create_notification,
    create_study_material,
    delete_assignment,
    delete_lecture,
    delete_study_material,
    get_announcements,
    get_assignment_by_id,
    get_assignment_submissions,
    get_assignments,
    get_bookmarks,
    get_lecture_by_id,
    get_lectures,
    get_notifications,
    get_student_progress,
    get_student_subject_progress,
    get_study_material_by_id,
    get_study_materials,
    mark_notification_read,
    remove_bookmark,
    search_learning_resources,
    submit_assignment,
    update_assignment,
    update_lecture,
    update_study_material,
    update_student_progress,
    get_faculty_content_stats,
    get_content_engagement_stats,
)
from utils.cache import invalidate_cache
from utils.errors import error_handler
from utils.logging import log_request
from utils.security import roles_required, token_required

study_materials_bp = Blueprint("study_materials", __name__)

ALLOWED_EXTENSIONS = {"pdf", "ppt", "pptx", "doc", "docx", "jpg", "jpeg", "png", "zip", "mp4"}
ALLOWED_VIDEO_EXTENSIONS = {"mp4"}
ALLOWED_DOCUMENT_EXTENSIONS = {"pdf", "ppt", "pptx", "doc", "docx", "jpg", "jpeg", "png", "zip"}


def allowed_file(filename, allowed_set):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed_set


def get_unique_filename(filename):
    ext = filename.rsplit(".", 1)[1].lower()
    unique_name = f"{uuid.uuid4().hex}.{ext}"
    return unique_name


# Faculty Routes

@study_materials_bp.get("/faculty/lectures")
@roles_required("faculty")
@log_request
@error_handler
def faculty_lectures(current_user):
    subject = request.args.get("subject")
    unit = request.args.get("unit")
    lectures = get_lectures(faculty_id=current_user.get("sub"), subject=subject, unit=unit)
    return jsonify({"lectures": lectures})


@study_materials_bp.post("/faculty/lectures")
@roles_required("faculty")
@log_request
@error_handler
def create_lecture_route(current_user):
    data = request.form
    video_file = request.files.get("video")
    thumbnail = request.files.get("thumbnail")

    subject = data.get("subject")
    unit = data.get("unit")
    topic = data.get("topic")
    title = data.get("title")
    description = data.get("description")
    youtube_url = data.get("youtube_url")
    semester = data.get("semester")
    is_published = data.get("is_published", "false").lower() == "true"

    if not all([subject, topic, title]):
        return jsonify({"message": "Missing required fields"}), 400

    video_url = None
    video_type = "youtube" if youtube_url else "upload"
    thumbnail_url = None

    if video_type == "upload" and video_file:
        if not allowed_file(video_file.filename, ALLOWED_VIDEO_EXTENSIONS):
            return jsonify({"message": "Invalid video file type"}), 400

        filename = get_unique_filename(video_file.filename)
        upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], "lectures")
        os.makedirs(upload_path, exist_ok=True)
        video_file.save(os.path.join(upload_path, filename))
        video_url = f"/uploads/lectures/{filename}"

    if youtube_url:
        video_url = youtube_url

    if thumbnail and allowed_file(thumbnail.filename, {"jpg", "jpeg", "png"}):
        filename = get_unique_filename(thumbnail.filename)
        upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], "thumbnails")
        os.makedirs(upload_path, exist_ok=True)
        thumbnail.save(os.path.join(upload_path, filename))
        thumbnail_url = f"/uploads/thumbnails/{filename}"

    lecture = create_lecture(
        faculty_id=current_user.get("sub"),
        subject=subject,
        unit=unit,
        topic=topic,
        title=title,
        description=description,
        video_url=video_url,
        video_type=video_type,
        thumbnail=thumbnail_url,
        semester=semester,
    )

    if lecture:
        invalidate_cache("lectures")
        return jsonify({"lecture": lecture}), 201
    return jsonify({"message": "Failed to create lecture"}), 500


@study_materials_bp.put("/faculty/lectures/<int:lecture_id>")
@roles_required("faculty")
@log_request
@error_handler
def update_lecture_route(current_user, lecture_id):
    data = request.get_json()
    lecture = get_lecture_by_id(lecture_id)

    if not lecture or lecture.get("faculty_id") != current_user.get("sub"):
        return jsonify({"message": "Lecture not found or unauthorized"}), 404

    success = update_lecture(lecture_id, **data)
    if success:
        invalidate_cache("lectures")
        return jsonify({"message": "Lecture updated successfully"})
    return jsonify({"message": "Failed to update lecture"}), 500


@study_materials_bp.delete("/faculty/lectures/<int:lecture_id>")
@roles_required("faculty")
@log_request
@error_handler
def delete_lecture_route(current_user, lecture_id):
    lecture = get_lecture_by_id(lecture_id)

    if not lecture or lecture.get("faculty_id") != current_user.get("sub"):
        return jsonify({"message": "Lecture not found or unauthorized"}), 404

    success = delete_lecture(lecture_id)
    if success:
        invalidate_cache("lectures")
        return jsonify({"message": "Lecture deleted successfully"})
    return jsonify({"message": "Failed to delete lecture"}), 500


@study_materials_bp.get("/faculty/materials")
@roles_required("faculty")
@log_request
@error_handler
def faculty_materials(current_user):
    subject = request.args.get("subject")
    semester = request.args.get("semester")
    materials = get_study_materials(
        faculty_id=current_user.get("sub"), subject=subject, semester=semester
    )
    return jsonify({"materials": materials})


@study_materials_bp.post("/faculty/materials")
@roles_required("faculty")
@log_request
@error_handler
def create_material_route(current_user):
    data = request.form
    file = request.files.get("file")

    subject = data.get("subject")
    unit = data.get("unit")
    topic = data.get("topic")
    title = data.get("title")
    description = data.get("description")
    semester = data.get("semester")
    department = data.get("department")

    if not all([subject, topic, title, semester]) or not file:
        return jsonify({"message": "Missing required fields or file"}), 400

    if not allowed_file(file.filename, ALLOWED_DOCUMENT_EXTENSIONS):
        return jsonify({"message": "Invalid file type"}), 400

    filename = get_unique_filename(file.filename)
    upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], "materials")
    os.makedirs(upload_path, exist_ok=True)
    file.save(os.path.join(upload_path, filename))

    file_url = f"/uploads/materials/{filename}"
    file_type = file.filename.rsplit(".", 1)[1].lower()
    file_size = os.path.getsize(os.path.join(upload_path, filename))

    material = create_study_material(
        faculty_id=current_user.get("sub"),
        subject=subject,
        unit=unit or "",
        topic=topic,
        title=title,
        description=description,
        file_url=file_url,
        file_type=file_type,
        file_size=file_size,
        semester=semester,
        department=department,
    )

    if material:
        invalidate_cache("materials")
        return jsonify({"material": material}), 201
    return jsonify({"message": "Failed to create material"}), 500


@study_materials_bp.put("/faculty/materials/<int:material_id>")
@roles_required("faculty")
@log_request
@error_handler
def update_material_route(current_user, material_id):
    data = request.get_json()
    material = get_study_material_by_id(material_id)

    if not material or material.get("faculty_id") != current_user.get("sub"):
        return jsonify({"message": "Material not found or unauthorized"}), 404

    success = update_study_material(material_id, **data)
    if success:
        invalidate_cache("materials")
        return jsonify({"message": "Material updated successfully"})
    return jsonify({"message": "Failed to update material"}), 500


@study_materials_bp.delete("/faculty/materials/<int:material_id>")
@roles_required("faculty")
@log_request
@error_handler
def delete_material_route(current_user, material_id):
    material = get_study_material_by_id(material_id)

    if not material or material.get("faculty_id") != current_user.get("sub"):
        return jsonify({"message": "Material not found or unauthorized"}), 404

    success = delete_study_material(material_id)
    if success:
        invalidate_cache("materials")
        return jsonify({"message": "Material deleted successfully"})
    return jsonify({"message": "Failed to delete material"}), 500


@study_materials_bp.get("/faculty/assignments")
@roles_required("faculty")
@log_request
@error_handler
def faculty_assignments(current_user):
    subject = request.args.get("subject")
    assignments = get_assignments(faculty_id=current_user.get("sub"), subject=subject)
    return jsonify({"assignments": assignments})


@study_materials_bp.post("/faculty/assignments")
@roles_required("faculty")
@log_request
@error_handler
def create_assignment_route(current_user):
    data = request.form
    attachment = request.files.get("attachment")

    title = data.get("title")
    subject = data.get("subject")
    description = data.get("description")
    due_date = data.get("due_date")
    marks = data.get("marks", 0)
    semester = data.get("semester")

    if not all([title, subject, due_date, semester]):
        return jsonify({"message": "Missing required fields"}), 400

    attachment_url = None
    if attachment and allowed_file(attachment.filename, ALLOWED_DOCUMENT_EXTENSIONS):
        filename = get_unique_filename(attachment.filename)
        upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], "assignments")
        os.makedirs(upload_path, exist_ok=True)
        attachment.save(os.path.join(upload_path, filename))
        attachment_url = f"/uploads/assignments/{filename}"

    assignment = create_assignment(
        faculty_id=current_user.get("sub"),
        title=title,
        subject=subject,
        description=description,
        due_date=due_date,
        attachment=attachment_url,
        marks=int(marks),
        semester=semester,
    )

    if assignment:
        invalidate_cache("assignments")
        return jsonify({"assignment": assignment}), 201
    return jsonify({"message": "Failed to create assignment"}), 500


@study_materials_bp.get("/faculty/assignments/<int:assignment_id>/submissions")
@roles_required("faculty")
@log_request
@error_handler
def assignment_submissions(current_user, assignment_id):
    assignment = get_assignment_by_id(assignment_id)

    if not assignment or assignment.get("faculty_id") != current_user.get("sub"):
        return jsonify({"message": "Assignment not found or unauthorized"}), 404

    submissions = get_assignment_submissions(assignment_id=assignment_id)
    return jsonify({"submissions": submissions})


@study_materials_bp.post("/faculty/announcements")
@roles_required("faculty")
@log_request
@error_handler
def create_announcement_route(current_user):
    data = request.get_json()

    title = data.get("title")
    content = data.get("content")
    target_audience = data.get("target_audience", "all")
    target_value = data.get("target_value")
    priority = data.get("priority", "medium")

    if not all([title, content]):
        return jsonify({"message": "Missing required fields"}), 400

    announcement = create_announcement(
        faculty_id=current_user.get("sub"),
        title=title,
        content=content,
        target_audience=target_audience,
        target_value=target_value,
        priority=priority,
    )

    if announcement:
        return jsonify({"announcement": announcement}), 201
    return jsonify({"message": "Failed to create announcement"}), 500


@study_materials_bp.get("/faculty/announcements")
@roles_required("faculty")
@log_request
@error_handler
def faculty_announcements(current_user):
    announcements = get_announcements(faculty_id=current_user.get("sub"))
    return jsonify({"announcements": announcements})


@study_materials_bp.get("/faculty/stats")
@roles_required("faculty")
@log_request
@error_handler
def faculty_stats(current_user):
    stats = get_faculty_content_stats(current_user.get("sub"))
    engagement = get_content_engagement_stats(current_user.get("sub"))
    return jsonify({"stats": stats, "engagement": engagement})


# Student Routes

@study_materials_bp.get("/student/lectures")
@roles_required("student")
@log_request
@error_handler
def student_lectures(current_user):
    subject = request.args.get("subject")
    unit = request.args.get("unit")
    lectures = get_lectures(subject=subject, unit=unit, published_only=True)
    return jsonify({"lectures": lectures})


@study_materials_bp.get("/student/lectures/<int:lecture_id>")
@roles_required("student")
@log_request
@error_handler
def student_lecture_detail(current_user, lecture_id):
    lecture = get_lecture_by_id(lecture_id)
    if not lecture or not lecture.get("is_published"):
        return jsonify({"message": "Lecture not found"}), 404

    progress = get_student_progress(current_user.get("sub"), lecture_id)
    return jsonify({"lecture": lecture, "progress": progress})


@study_materials_bp.post("/student/lectures/<int:lecture_id>/progress")
@roles_required("student")
@log_request
@error_handler
def update_lecture_progress(current_user, lecture_id):
    data = request.get_json()
    watch_time = data.get("watch_time", 0)
    percentage = data.get("percentage", 0)
    last_position = data.get("last_position", 0)

    success = update_student_progress(
        current_user.get("sub"), lecture_id, watch_time, percentage, last_position
    )
    if success:
        return jsonify({"message": "Progress updated"})
    return jsonify({"message": "Failed to update progress"}), 500


@study_materials_bp.get("/student/materials")
@roles_required("student")
@log_request
@error_handler
def student_materials(current_user):
    subject = request.args.get("subject")
    semester = request.args.get("semester")
    department = request.args.get("department")
    materials = get_study_materials(
        subject=subject, semester=semester, department=department, published_only=True
    )
    return jsonify({"materials": materials})


@study_materials_bp.get("/student/materials/<int:material_id>")
@roles_required("student")
@log_request
@error_handler
def student_material_detail(current_user, material_id):
    material = get_study_material_by_id(material_id)
    if not material or not material.get("is_published"):
        return jsonify({"message": "Material not found"}), 404

    return jsonify({"material": material})


@study_materials_bp.get("/student/assignments")
@roles_required("student")
@log_request
@error_handler
def student_assignments(current_user):
    subject = request.args.get("subject")
    assignments = get_assignments(subject=subject, published_only=True)
    submissions = get_assignment_submissions(student_id=current_user.get("sub"))
    submission_map = {s["assignment_id"]: s for s in submissions}

    for assignment in assignments:
        assignment["submission"] = submission_map.get(assignment["id"])

    return jsonify({"assignments": assignments})


@study_materials_bp.post("/student/assignments/<int:assignment_id>/submit")
@roles_required("student")
@log_request
@error_handler
def submit_assignment_route(current_user, assignment_id):
    attachment = request.files.get("attachment")

    if not attachment:
        return jsonify({"message": "No attachment provided"}), 400

    if not allowed_file(attachment.filename, ALLOWED_DOCUMENT_EXTENSIONS):
        return jsonify({"message": "Invalid file type"}), 400

    filename = get_unique_filename(attachment.filename)
    upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], "submissions")
    os.makedirs(upload_path, exist_ok=True)
    attachment.save(os.path.join(upload_path, filename))

    attachment_url = f"/uploads/submissions/{filename}"

    submission = submit_assignment(assignment_id, current_user.get("sub"), attachment_url)
    if submission:
        return jsonify({"submission": submission}), 201
    return jsonify({"message": "Failed to submit assignment"}), 500


@study_materials_bp.get("/student/progress")
@roles_required("student")
@log_request
@error_handler
def student_progress(current_user):
    progress = get_student_subject_progress(current_user.get("sub"))
    return jsonify({"progress": progress})


@study_materials_bp.post("/student/bookmarks")
@roles_required("student")
@log_request
@error_handler
def add_bookmark_route(current_user):
    data = request.get_json()
    material_type = data.get("material_type")
    material_id = data.get("material_id")

    if not all([material_type, material_id]):
        return jsonify({"message": "Missing required fields"}), 400

    bookmark = add_bookmark(current_user.get("sub"), material_type, material_id)
    if bookmark:
        return jsonify({"bookmark": bookmark}), 201
    return jsonify({"message": "Failed to add bookmark"}), 500


@study_materials_bp.get("/student/bookmarks")
@roles_required("student")
@log_request
@error_handler
def student_bookmarks(current_user):
    material_type = request.args.get("material_type")
    bookmarks = get_bookmarks(current_user.get("sub"), material_type)
    return jsonify({"bookmarks": bookmarks})


@study_materials_bp.delete("/student/bookmarks")
@roles_required("student")
@log_request
@error_handler
def remove_bookmark_route(current_user):
    data = request.get_json()
    material_type = data.get("material_type")
    material_id = data.get("material_id")

    if not all([material_type, material_id]):
        return jsonify({"message": "Missing required fields"}), 400

    success = remove_bookmark(current_user.get("sub"), material_type, material_id)
    if success:
        return jsonify({"message": "Bookmark removed"})
    return jsonify({"message": "Failed to remove bookmark"}), 500


@study_materials_bp.get("/student/notifications")
@roles_required("student")
@log_request
@error_handler
def student_notifications(current_user):
    unread_only = request.args.get("unread_only", "false").lower() == "true"
    notifications = get_notifications(current_user.get("sub"), unread_only)
    return jsonify({"notifications": notifications})


@study_materials_bp.put("/student/notifications/<int:notification_id>/read")
@roles_required("student")
@log_request
@error_handler
def mark_notification_read_route(current_user, notification_id):
    success = mark_notification_read(notification_id)
    if success:
        return jsonify({"message": "Notification marked as read"})
    return jsonify({"message": "Failed to mark notification as read"}), 500


@study_materials_bp.get("/student/announcements")
@roles_required("student")
@log_request
@error_handler
def student_announcements(current_user):
    announcements = get_announcements(active_only=True)
    return jsonify({"announcements": announcements})


@study_materials_bp.get("/student/search")
@roles_required("student")
@log_request
@error_handler
def search_resources(current_user):
    search_term = request.args.get("q", "")
    resource_type = request.args.get("type")
    subject = request.args.get("subject")
    semester = request.args.get("semester")

    if not search_term:
        return jsonify({"message": "Search term required"}), 400

    results = search_learning_resources(search_term, resource_type, subject, semester)
    return jsonify({"results": results})
