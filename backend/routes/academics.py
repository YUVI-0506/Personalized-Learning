from flask import Blueprint, jsonify, request

from services.repository import (
    crud_create,
    crud_delete,
    crud_get,
    crud_list,
    crud_update,
    find_department,
    load_academic_overview,
    load_departments,
    load_material_pack,
    load_subjects,
)
from utils.security import roles_required, token_required

academics_bp = Blueprint("academics", __name__)


@academics_bp.get("/overview")
@token_required
def overview(current_user):
    department_filter = request.args.get("department_id") or request.args.get("department")
    if not department_filter and current_user.get("role") == "student":
        department_filter = current_user.get("department")
    return jsonify(load_academic_overview(department_filter=department_filter))


@academics_bp.get("/departments")
@token_required
def departments(_current_user):
    return jsonify({"departments": load_departments()})


@academics_bp.get("/departments/<department_id>")
@token_required
def department(_current_user, department_id):
    result = find_department(department_id)
    if not result:
        return jsonify({"message": "Department not found"}), 404
    return jsonify(result)


@academics_bp.get("/subjects")
@token_required
def subjects(_current_user):
    return jsonify({"subjects": load_subjects()})


@academics_bp.get("/materials")
@token_required
def materials(_current_user):
    subject = request.args.get("subject") or "Machine Learning"
    result = load_material_pack(subject)
    if not result:
        return jsonify({"message": "Subject not found"}), 404
    return jsonify(result)


@academics_bp.get("/crud/<entity>")
@roles_required("faculty", "admin")
def crud_index(_current_user, entity):
    filters = {key: value for key, value in request.args.items()}
    try:
        return jsonify({"items": crud_list(entity, filters)})
    except ValueError as error:
        return jsonify({"message": str(error)}), 404


@academics_bp.get("/crud/<entity>/<entity_id>")
@roles_required("faculty", "admin")
def crud_show(_current_user, entity, entity_id):
    try:
        item = crud_get(entity, entity_id)
    except ValueError as error:
        return jsonify({"message": str(error)}), 404
    if not item:
        return jsonify({"message": "Item not found"}), 404
    return jsonify({"item": item})


@academics_bp.post("/crud/<entity>")
@roles_required("faculty", "admin")
def crud_store(current_user, entity):
    payload = request.get_json(silent=True) or {}
    try:
        return jsonify({"item": crud_create(entity, payload, current_user["sub"])}), 201
    except ValueError as error:
        return jsonify({"message": str(error)}), 400


@academics_bp.put("/crud/<entity>/<entity_id>")
@roles_required("faculty", "admin")
def crud_replace(current_user, entity, entity_id):
    payload = request.get_json(silent=True) or {}
    try:
        item = crud_update(entity, entity_id, payload, current_user["sub"])
    except ValueError as error:
        return jsonify({"message": str(error)}), 400
    if not item:
        return jsonify({"message": "Item not found"}), 404
    return jsonify({"item": item})


@academics_bp.delete("/crud/<entity>/<entity_id>")
@roles_required("admin")
def crud_destroy(current_user, entity, entity_id):
    try:
        deleted = crud_delete(entity, entity_id, current_user["sub"])
    except ValueError as error:
        return jsonify({"message": str(error)}), 400
    if not deleted:
        return jsonify({"message": "Item not found"}), 404
    return jsonify({"deleted": True})
