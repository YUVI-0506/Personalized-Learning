from flask import Blueprint, jsonify, request

from services.repository import get_user_subscription_row, load_revenue_dashboard, upgrade_user_subscription
from services.subscription import PLANS, normalize_subscription
from utils.security import roles_required, token_required

billing_bp = Blueprint("billing", __name__)

ALLOWED_UPGRADE_PLANS = {"premium_student", "college"}


@billing_bp.get("/plans")
def list_plans():
    return jsonify({"plans": list(PLANS.values())})


@billing_bp.get("/subscription")
@token_required
def subscription(current_user):
    row = get_user_subscription_row(current_user.get("sub"))
    return jsonify({"subscription": normalize_subscription(row)})


@billing_bp.post("/subscribe")
@token_required
def subscribe(current_user):
    payload = request.get_json(silent=True) or {}
    plan = (payload.get("plan") or "").strip()
    if plan not in ALLOWED_UPGRADE_PLANS:
        return jsonify({"message": "Invalid plan. Choose premium_student or college."}), 400

    role = current_user.get("role")
    if plan == "premium_student" and role not in {"student"}:
        return jsonify({"message": "Premium Student is available for student accounts only."}), 400
    if plan == "college" and role not in {"faculty", "admin"}:
        return jsonify({"message": "College Plan is available for faculty and institution admins."}), 400

    row = upgrade_user_subscription(current_user.get("sub"), plan)
    if not row:
        return jsonify({"message": "Unable to activate subscription. Database may be unavailable."}), 503

    return jsonify(
        {
            "message": f"Successfully subscribed to {PLANS[plan]['name']}.",
            "subscription": normalize_subscription(row),
        }
    )


@billing_bp.get("/revenue")
@roles_required("admin")
def revenue(_current_user):
    return jsonify(load_revenue_dashboard())
