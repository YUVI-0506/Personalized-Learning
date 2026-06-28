from functools import wraps

from flask import request
from utils.security import rate_limit


def rate_limit_middleware(limit=30, window_seconds=60, key_prefix=None):
    """Decorator to apply rate limiting to routes."""
    def decorator(f):
        @wraps(f)
        @rate_limit(limit=limit, window_seconds=window_seconds, key_prefix=key_prefix)
        def decorated(*args, **kwargs):
            return f(*args, **kwargs)
        return decorated
    return decorator
