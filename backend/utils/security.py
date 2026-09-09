import base64
import hashlib
import hmac
import json
import time
from functools import wraps
from uuid import uuid4

from flask import current_app, jsonify, request

try:
    import bcrypt
except ImportError:  # pragma: no cover - deployment should install backend requirements
    bcrypt = None


_RATE_LIMITS = {}
_LEGACY_SALT = "learnova-demo-salt"
_UNSAFE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}

# Development mode: disable authentication for testing
DEV_MODE = True


def _b64encode(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64decode(value):
    padding = "=" * (-len(value) % 4)
    return base64.urlsafe_b64decode((value + padding).encode("ascii"))


def legacy_hash_password(password):
    return hashlib.sha256(f"{_LEGACY_SALT}:{password}".encode("utf-8")).hexdigest()


def hash_password(password):
    if bcrypt is None:
        raise RuntimeError("bcrypt is not installed. Run pip install -r backend/requirements.txt")
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=12)).decode("utf-8")


def check_password(password, stored_hash):
    if not stored_hash:
        return False
    if stored_hash.startswith(("$2a$", "$2b$", "$2y$")):
        if bcrypt is None:
            return False
        return bcrypt.checkpw(password.encode("utf-8"), stored_hash.encode("utf-8"))
    return hmac.compare_digest(legacy_hash_password(password), stored_hash)


def needs_password_rehash(stored_hash):
    return not stored_hash.startswith(("$2a$", "$2b$", "$2y$"))


def make_csrf_token():
    return uuid4().hex


def create_token(user, secret, expires_seconds, token_type="access", csrf_token=None, token_id=None):
    header = {"alg": "HS256", "typ": "JWT"}
    now = int(time.time())
    payload = {
        "sub": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "department": user.get("department"),
        "type": token_type,
        "iat": now,
        "exp": now + expires_seconds,
        "jti": token_id or uuid4().hex,
    }
    if csrf_token:
        payload["csrf"] = csrf_token
    encoded_header = _b64encode(json.dumps(header, separators=(",", ":")).encode("utf-8"))
    encoded_payload = _b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signing_input = f"{encoded_header}.{encoded_payload}".encode("ascii")
    signature = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
    return f"{encoded_header}.{encoded_payload}.{_b64encode(signature)}"


def verify_token(token, secret):
    try:
        encoded_header, encoded_payload, encoded_signature = token.split(".")
        signing_input = f"{encoded_header}.{encoded_payload}".encode("ascii")
        expected = hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).digest()
        actual = _b64decode(encoded_signature)
        if not hmac.compare_digest(expected, actual):
            return None
        payload = json.loads(_b64decode(encoded_payload))
        if payload.get("exp", 0) < int(time.time()):
            return None
        return payload
    except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
        return None


def token_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        # Bypass authentication in development mode
        if DEV_MODE:
            # Create a mock user for development
            mock_user = {
                "id": "dev-user-1",
                "name": "Development User",
                "email": "dev@example.com",
                "role": "student",
                "department": "CSE",
                "type": "access",
                "sub": "dev-user-1"
            }
            return view(mock_user, *args, **kwargs)
        
        auth_header = request.headers.get("Authorization", "")
        token = auth_header.replace("Bearer ", "", 1).strip()
        if not token:
            return jsonify({"message": "Missing bearer token"}), 401
        current_user = verify_token(token, current_app.config["SECRET_KEY"])
        if not current_user:
            return jsonify({"message": "Invalid or expired token"}), 401
        if current_user.get("type") not in {None, "access"}:
            return jsonify({"message": "Access token required"}), 401
        if current_app.config.get("CSRF_PROTECTION_ENABLED", True) and request.method in _UNSAFE_METHODS:
            expected = current_user.get("csrf")
            actual = request.headers.get("X-CSRF-Token", "")
            if expected and not hmac.compare_digest(expected, actual):
                return jsonify({"message": "Invalid CSRF token"}), 403
        return view(current_user, *args, **kwargs)

    return wrapped


def roles_required(*roles):
    allowed_roles = set(roles)

    def decorator(view):
        @wraps(view)
        @token_required
        def wrapped(current_user, *args, **kwargs):
            if current_user.get("role") not in allowed_roles:
                return jsonify({"message": "Insufficient role permissions"}), 403
            return view(current_user, *args, **kwargs)

        return wrapped

    return decorator


def rate_limit(limit=30, window_seconds=60, key_prefix=None):
    def decorator(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            now = time.time()
            key = f"{key_prefix or request.endpoint}:{request.remote_addr or 'local'}"
            attempts = [stamp for stamp in _RATE_LIMITS.get(key, []) if now - stamp < window_seconds]
            if len(attempts) >= limit:
                retry_after = max(1, int(window_seconds - (now - attempts[0])))
                return jsonify({"message": "Too many requests", "retryAfter": retry_after}), 429
            attempts.append(now)
            _RATE_LIMITS[key] = attempts
            return view(*args, **kwargs)

        return wrapped

    return decorator
