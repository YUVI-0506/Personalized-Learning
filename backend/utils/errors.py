import logging
from functools import wraps

from flask import jsonify

logger = logging.getLogger(__name__)


class APIError(Exception):
    def __init__(self, message, status_code=500, payload=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.payload = payload

    def to_dict(self):
        rv = {"message": self.message}
        if self.payload:
            rv.update(self.payload)
        return rv


class ValidationError(APIError):
    def __init__(self, message, payload=None):
        super().__init__(message, status_code=400, payload=payload)


class AuthenticationError(APIError):
    def __init__(self, message="Authentication failed", payload=None):
        super().__init__(message, status_code=401, payload=payload)


class AuthorizationError(APIError):
    def __init__(self, message="Insufficient permissions", payload=None):
        super().__init__(message, status_code=403, payload=payload)


class NotFoundError(APIError):
    def __init__(self, message="Resource not found", payload=None):
        super().__init__(message, status_code=404, payload=payload)


class RateLimitError(APIError):
    def __init__(self, message="Rate limit exceeded", payload=None):
        super().__init__(message, status_code=429, payload=payload)


class DatabaseError(APIError):
    def __init__(self, message="Database operation failed", payload=None):
        super().__init__(message, status_code=503, payload=payload)


def handle_api_error(error):
    logger.error(f"API Error: {error.message} (Status: {error.status_code})")
    response = jsonify(error.to_dict())
    response.status_code = error.status_code
    return response


def handle_generic_error(error):
    logger.error(f"Unhandled error: {str(error)}", exc_info=True)
    response = jsonify({
        "message": "An unexpected error occurred",
        "detail": str(error) if current_app.debug else None
    })
    response.status_code = 500
    return response


def error_handler(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        try:
            return view(*args, **kwargs)
        except APIError as e:
            return handle_api_error(e)
        except Exception as e:
            return handle_generic_error(e)
    return wrapped


from flask import current_app
