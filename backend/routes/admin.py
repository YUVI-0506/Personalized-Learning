from flask import Blueprint, jsonify

from services.repository import load_admin_dashboard
from utils.security import roles_required

admin_bp = Blueprint("admin", __name__)


@admin_bp.get("/dashboard")
@roles_required("admin")
def dashboard(current_user):
    return jsonify(load_admin_dashboard())
