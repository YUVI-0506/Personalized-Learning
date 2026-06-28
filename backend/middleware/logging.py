import time
from functools import wraps

from flask import g, request


def request_logger(f):
    """Decorator to log request details."""
    @wraps(f)
    def decorated(*args, **kwargs):
        start_time = time.time()
        
        try:
            result = f(*args, **kwargs)
            duration = time.time() - start_time
            
            log_data = {
                "method": request.method,
                "path": request.path,
                "duration_ms": round(duration * 1000, 2),
                "ip": request.remote_addr,
            }
            
            if hasattr(g, 'user_id'):
                log_data["user_id"] = g.user_id
            
            print(f"[REQUEST] {log_data}")
            return result
            
        except Exception as e:
            duration = time.time() - start_time
            print(f"[ERROR] {request.method} {request.path} - {str(e)} - {duration:.2f}s")
            raise
    
    return decorated
