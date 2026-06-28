import logging
import logging.handlers
import time
from datetime import datetime
from functools import wraps

from flask import current_app, g, request


def setup_logging(app):
    log_level = getattr(logging, app.config.get("LOG_LEVEL", "INFO").upper())
    log_file = app.config.get("LOG_FILE", "backend/app.log")

    formatter = logging.Formatter(
        "[%(asctime)s] %(levelname)s in %(module)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    file_handler = logging.handlers.RotatingFileHandler(
        log_file, maxBytes=10 * 1024 * 1024, backupCount=5
    )
    file_handler.setFormatter(formatter)
    file_handler.setLevel(log_level)

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(formatter)
    console_handler.setLevel(log_level)

    werkzeug_logger = logging.getLogger("werkzeug")
    werkzeug_logger.setLevel(log_level)
    werkzeug_logger.addHandler(file_handler)
    werkzeug_logger.addHandler(console_handler)

    app.logger.setLevel(log_level)
    app.logger.addHandler(file_handler)
    app.logger.addHandler(console_handler)


def log_request(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        start_time = time.time()
        g.request_start_time = start_time

        response = view(*args, **kwargs)

        duration = time.time() - start_time
        status_code = getattr(response, "status_code", 200)

        log_data = {
            "method": request.method,
            "path": request.path,
            "status": status_code,
            "duration_ms": round(duration * 1000, 2),
            "ip": request.remote_addr,
            "user_agent": request.headers.get("User-Agent", "unknown"),
        }

        if hasattr(g, "user_id"):
            log_data["user_id"] = g.user_id

        log_level = logging.WARNING if status_code >= 400 else logging.INFO
        current_app.logger.log(log_level, f"Request: {log_data}")

        return response

    return wrapped


def log_error(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        try:
            return view(*args, **kwargs)
        except Exception as e:
            error_data = {
                "method": request.method,
                "path": request.path,
                "error_type": type(e).__name__,
                "error_message": str(e),
                "ip": request.remote_addr,
                "timestamp": datetime.utcnow().isoformat(),
            }

            if hasattr(g, "user_id"):
                error_data["user_id"] = g.user_id

            current_app.logger.error(f"Error: {error_data}", exc_info=True)
            raise

    return wrapped
