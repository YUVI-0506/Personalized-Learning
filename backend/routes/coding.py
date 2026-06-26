from flask import Blueprint, jsonify

from services.repository import load_coding_challenge, load_coding_hub
from utils.security import token_required

coding_bp = Blueprint("coding", __name__)


@coding_bp.get("/hub")
@token_required
def hub(_current_user):
    return jsonify(load_coding_hub())


@coding_bp.get("/challenges/<challenge_id>")
@token_required
def challenge(_current_user, challenge_id):
    result = load_coding_challenge(challenge_id)
    if not result:
        return jsonify({"message": "Challenge not found"}), 404
    return jsonify(result)
