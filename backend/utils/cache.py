import json
import logging
from functools import wraps

from flask import current_app

try:
    import redis
except ImportError:
    redis = None

logger = logging.getLogger(__name__)


class CacheManager:
    def __init__(self):
        self._client = None
        self._enabled = False

    def init_app(self, app):
        if not app.config.get("REDIS_ENABLED", False):
            logger.info("Redis caching disabled")
            return

        if redis is None:
            logger.warning("redis package not installed. Caching disabled.")
            return

        try:
            self._client = redis.Redis(
                host=app.config.get("REDIS_HOST", "localhost"),
                port=app.config.get("REDIS_PORT", 6379),
                db=app.config.get("REDIS_DB", 0),
                password=app.config.get("REDIS_PASSWORD", None),
                decode_responses=True,
                socket_connect_timeout=5,
                socket_timeout=5,
            )
            self._client.ping()
            self._enabled = True
            logger.info("Redis caching enabled")
        except Exception as e:
            logger.warning(f"Failed to connect to Redis: {e}. Caching disabled.")
            self._client = None

    def get(self, key):
        if not self._enabled or not self._client:
            return None
        try:
            value = self._client.get(key)
            if value:
                return json.loads(value)
            return None
        except Exception as e:
            logger.error(f"Cache get error for key {key}: {e}")
            return None

    def set(self, key, value, ttl=None):
        if not self._enabled or not self._client:
            return False
        try:
            serialized = json.dumps(value)
            ttl = ttl or current_app.config.get("CACHE_TTL_SECONDS", 300)
            return self._client.setex(key, ttl, serialized)
        except Exception as e:
            logger.error(f"Cache set error for key {key}: {e}")
            return False

    def delete(self, key):
        if not self._enabled or not self._client:
            return False
        try:
            return self._client.delete(key)
        except Exception as e:
            logger.error(f"Cache delete error for key {key}: {e}")
            return False

    def clear_pattern(self, pattern):
        if not self._enabled or not self._client:
            return False
        try:
            keys = self._client.keys(pattern)
            if keys:
                return self._client.delete(*keys)
            return True
        except Exception as e:
            logger.error(f"Cache clear pattern error for {pattern}: {e}")
            return False

    def is_enabled(self):
        return self._enabled


cache = CacheManager()


def cached(ttl=None, key_prefix=None):
    def decorator(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            if not cache.is_enabled():
                return view(*args, **kwargs)

            cache_key = key_prefix or f"{view.__name__}:{str(args)}:{str(kwargs)}"
            cached_result = cache.get(cache_key)

            if cached_result is not None:
                logger.debug(f"Cache hit for key: {cache_key}")
                return cached_result

            result = view(*args, **kwargs)
            cache.set(cache_key, result, ttl)
            logger.debug(f"Cache set for key: {cache_key}")
            return result

        return wrapped

    return decorator


def invalidate_cache(pattern):
    def decorator(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            result = view(*args, **kwargs)
            if cache.is_enabled():
                cache.clear_pattern(pattern)
                logger.debug(f"Cache invalidated for pattern: {pattern}")
            return result

        return wrapped

    return decorator
