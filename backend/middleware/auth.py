from functools import wraps

from flask import g, request
from utils.security import token_required, roles_required


def require_auth(f):
    """Decorator to require authentication for a route."""
    @wraps(f)
    @token_required
    def decorated(current_user, *args, **kwargs):
        g.user_id = current_user.get("sub")
        g.user_role = current_user.get("role")
        return f(current_user, *args, **kwargs)
    return decorated


def require_role(*roles):
    """Decorator to require specific roles for a route."""
    def decorator(f):
        @wraps(f)
        @roles_required(*roles)
        def decorated(current_user, *args, **kwargs):
            g.user_id = current_user.get("sub")
            g.user_role = current_user.get("role")
            return f(current_user, *args, **kwargs)
        return decorated
    return decorator
