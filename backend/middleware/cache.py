from functools import wraps

from flask import request
from utils.cache import cache


def cache_middleware(ttl=300, key_prefix=None):
    """Decorator to cache route responses."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            if not cache.is_enabled():
                return f(*args, **kwargs)

            cache_key = key_prefix or f"{f.__name__}:{request.path}:{str(args)}:{str(kwargs)}"
            cached_result = cache.get(cache_key)

            if cached_result is not None:
                return cached_result

            result = f(*args, **kwargs)
            cache.set(cache_key, result, ttl)
            return result

        return decorated
    return decorator
