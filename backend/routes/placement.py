from flask import Blueprint, jsonify

from services.repository import load_placement_prep
from utils.security import token_required

placement_bp = Blueprint("placement", __name__)


@placement_bp.get("/prep")
@token_required
def prep(_current_user):
    return jsonify(load_placement_prep())


@placement_bp.get("/companies")
@token_required
def companies(_current_user):
    return jsonify({"companies": load_placement_prep()["companies"]})
