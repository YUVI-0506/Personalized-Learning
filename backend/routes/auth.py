import re
from datetime import datetime

from flask import Blueprint, current_app, jsonify, request

from services.repository import (
    DatabaseUnavailable,
    create_password_reset_token,
    create_user,
    find_user_by_email,
    find_user_by_id,
    get_user_subscription_row,
    record_failed_login,
    refresh_token_is_active,
    reset_login_security,
    reset_password_with_token,
    revoke_refresh_token,
    store_refresh_token,
    update_password_hash,
    update_user_profile,
)
from services.subscription import normalize_subscription
from utils.security import (
    check_password,
    create_token,
    hash_password,
    make_csrf_token,
    needs_password_rehash,
    rate_limit,
    token_required,
    verify_token,
)

auth_bp = Blueprint("auth", __name__)
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def public_user(user):
    subscription_row = get_user_subscription_row(user["id"])
    subscription = normalize_subscription(subscription_row)
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "department": user.get("department"),
        "subscription": subscription,
    }


def validate_email_password(email, password=None):
    if not email or not EMAIL_RE.match(email):
        return "A valid email is required"
    if password is not None and len(password) < 8:
        return "Password must be at least 8 characters"
    return None


def issue_tokens(user):
    csrf_token = make_csrf_token()
    access_token = create_token(
        public_user(user),
        current_app.config["SECRET_KEY"],
        current_app.config["JWT_EXPIRES_SECONDS"],
        token_type="access",
        csrf_token=csrf_token,
    )
    refresh_token = create_token(
        public_user(user),
        current_app.config["SECRET_KEY"],
        current_app.config["JWT_REFRESH_EXPIRES_SECONDS"],
        token_type="refresh",
    )
    store_refresh_token(user["id"], refresh_token, current_app.config["JWT_REFRESH_EXPIRES_SECONDS"])
    return {"token": access_token, "refreshToken": refresh_token, "csrfToken": csrf_token, "user": public_user(user)}


@auth_bp.post("/login")
@rate_limit(limit=8, window_seconds=60, key_prefix="auth-login")
def login():
    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    validation_error = validate_email_password(email)
    if validation_error:
        return jsonify({"message": validation_error}), 400

    try:
        user = find_user_by_email(email)
    except DatabaseUnavailable as error:
        return jsonify({"message": "Database authentication is unavailable", "detail": str(error)}), 503
    if not user or not check_password(password, user["password_hash"]):
        if user:
            record_failed_login(
                user["id"],
                current_app.config["ACCOUNT_LOCK_ATTEMPTS"],
                current_app.config["ACCOUNT_LOCK_MINUTES"],
            )
        return jsonify({"message": "Invalid email or password"}), 401

    locked_until = user.get("locked_until")
    if locked_until and locked_until > datetime.utcnow():
        return jsonify({"message": "Account is temporarily locked", "lockedUntil": locked_until.isoformat()}), 423

    if needs_password_rehash(user["password_hash"]):
        update_password_hash(user["id"], hash_password(password))
        user = find_user_by_email(email)

    reset_login_security(user["id"])
    return jsonify(issue_tokens(user))


@auth_bp.get("/me")
@token_required
def me(current_user):
    user = find_user_by_id(current_user["sub"])
    if not user:
        return jsonify({"message": "User not found"}), 404
    return jsonify({"user": public_user(user)})


@auth_bp.post("/register")
@rate_limit(limit=5, window_seconds=300, key_prefix="auth-register")
def register():
    payload = request.get_json(silent=True) or {}
    required = ["name", "email", "password"]
    missing = [field for field in required if not payload.get(field)]
    if missing:
        return jsonify({"message": f"Missing fields: {', '.join(missing)}"}), 400
    validation_error = validate_email_password((payload.get("email") or "").strip().lower(), payload.get("password"))
    if validation_error:
        return jsonify({"message": validation_error}), 400

    try:
        user = create_user({**payload, "role": "student", "email": (payload.get("email") or "").strip().lower()})
    except ValueError as error:
        return jsonify({"message": str(error)}), 400
    except Exception as error:
        return jsonify({"message": "Database registration is unavailable", "detail": str(error)}), 503

    return jsonify(issue_tokens(user)), 201


@auth_bp.post("/refresh")
@rate_limit(limit=20, window_seconds=60, key_prefix="auth-refresh")
def refresh():
    payload = request.get_json(silent=True) or {}
    refresh_token = payload.get("refreshToken") or ""
    token_payload = verify_token(refresh_token, current_app.config["SECRET_KEY"])
    if not token_payload or token_payload.get("type") != "refresh":
        return jsonify({"message": "Invalid refresh token"}), 401
    if not refresh_token_is_active(token_payload["sub"], refresh_token):
        return jsonify({"message": "Refresh token is expired or revoked"}), 401
    user = find_user_by_id(token_payload["sub"])
    if not user:
        return jsonify({"message": "User not found"}), 404
    revoke_refresh_token(refresh_token)
    return jsonify(issue_tokens(user))


@auth_bp.post("/logout")
@token_required
def logout(_current_user):
    payload = request.get_json(silent=True) or {}
    refresh_token = payload.get("refreshToken")
    if refresh_token:
        revoke_refresh_token(refresh_token)
    return jsonify({"message": "Logged out"})


@auth_bp.post("/forgot-password")
@rate_limit(limit=4, window_seconds=300, key_prefix="auth-forgot")
def forgot_password():
    payload = request.get_json(silent=True) or {}
    email = (payload.get("email") or "").strip().lower()
    validation_error = validate_email_password(email)
    if validation_error:
        return jsonify({"message": validation_error}), 400
    token_info = create_password_reset_token(email, current_app.config["RESET_TOKEN_MINUTES"])
    response = {"message": "If the account exists, password reset instructions have been prepared."}
    if token_info and current_app.config.get("DEBUG"):
        response.update(token_info)
    return jsonify(response)


@auth_bp.post("/reset-password")
@rate_limit(limit=5, window_seconds=300, key_prefix="auth-reset")
def reset_password():
    payload = request.get_json(silent=True) or {}
    token = payload.get("token") or ""
    password = payload.get("password") or ""
    if len(password) < 8:
        return jsonify({"message": "Password must be at least 8 characters"}), 400
    if not token:
        return jsonify({"message": "Reset token is required"}), 400
    if not reset_password_with_token(token, password):
        return jsonify({"message": "Reset token is invalid or expired"}), 400
    return jsonify({"message": "Password reset successful"})


@auth_bp.get("/profile")
@token_required
def profile(current_user):
    user = find_user_by_id(current_user["sub"])
    if not user:
        return jsonify({"message": "User not found"}), 404
    return jsonify({"profile": public_user(user)})


@auth_bp.put("/profile")
@token_required
def update_profile(current_user):
    payload = request.get_json(silent=True) or {}
    user = update_user_profile(current_user["sub"], payload)
    return jsonify({"profile": public_user(user)})
