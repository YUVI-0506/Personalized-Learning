import os
from dotenv import load_dotenv

load_dotenv()

from flask import Flask, jsonify, g
from flask_cors import CORS
from flasgger import Swagger

from config import Config
from routes.academics import academics_bp
from routes.ai import ai_bp
from routes.analytics import analytics_bp
from routes.auth import auth_bp
from routes.coding import coding_bp
from routes.admin import admin_bp
from routes.billing import billing_bp
from routes.faculty import faculty_bp
from routes.feedback import feedback_bp
from routes.gamification import gamification_bp
from routes.placement import placement_bp
from routes.students import students_bp
from routes.study_materials import study_materials_bp
from services.repository import database_health
from services.gemini_service import initialize_gemini, test_connection, is_initialized
from utils.cache import cache
from utils.errors import handle_api_error, handle_generic_error
from utils.logging import log_request, setup_logging
from utils.security import rate_limit


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    setup_logging(app)
    cache.init_app(app)

    # Initialize Gemini AI service
    print("=" * 60)
    print("Initializing Gemini AI Service...")
    print("=" * 60)
    
    if initialize_gemini():
        print("✓ Gemini client initialized successfully")
        
        # Test connection
        if test_connection():
            print("✓ Gemini Connected Successfully")
            print(f"✓ Gemini service is ready")
        else:
            print("✗ Gemini connection test failed")
            print("⚠ AI features may not work properly")
    else:
        print("✗ Failed to initialize Gemini client")
        print("⚠ Please check GEMINI_API_KEY in .env file")
        print("⚠ AI features will use fallback responses")
    
    print("=" * 60)

    swagger_config = {
        "headers": [],
        "specs": [
            {
                "endpoint": "apispec",
                "route": "/api/docs.json",
                "rule_filter": lambda rule: True,
                "model_filter": lambda tag: True,
            }
        ],
        "static_url_path": "/api/docs",
        "swagger_ui": True,
        "specs_route": "/api/docs",
    }
    swagger = Swagger(app, config=swagger_config)

    @app.before_request
    def before_request():
        g.request_start_time = os.times()[4]

    @app.after_request
    def after_request(response):
        if hasattr(g, "user_id"):
            response.headers["X-Request-ID"] = str(g.user_id)
        return response

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(students_bp, url_prefix="/api/students")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
    app.register_blueprint(academics_bp, url_prefix="/api/academics")
    app.register_blueprint(faculty_bp, url_prefix="/api/faculty")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(coding_bp, url_prefix="/api/coding")
    app.register_blueprint(placement_bp, url_prefix="/api/placement")
    app.register_blueprint(gamification_bp, url_prefix="/api/gamification")
    app.register_blueprint(feedback_bp, url_prefix="/api/feedback")
    app.register_blueprint(billing_bp, url_prefix="/api/billing")
    app.register_blueprint(study_materials_bp, url_prefix="/api/study-materials")

    @app.get("/api/health")
    @rate_limit(limit=60, window_seconds=60, key_prefix="health")
    def health():
        return jsonify(
            {
                "status": "healthy",
                "service": "Learnova AI backend",
                "database": database_health(),
                "cache": {"enabled": cache.is_enabled()},
                "gemini": {"initialized": is_initialized()},
                "modules": [
                    "digital_twin",
                    "adaptive_learning",
                    "career_mentor",
                    "placement_predictor",
                    "ai_tutor",
                    "academic_learning",
                    "coding_hub",
                    "gamification",
                ],
            }
        )

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"message": "Endpoint not found"}), 404

    @app.errorhandler(500)
    def server_error(_error):
        return handle_generic_error(_error)

    @app.errorhandler(Exception)
    def handle_exception(e):
        return handle_generic_error(e)

    @app.route("/uploads/<path:filename>")
    def serve_upload(filename):
        from flask import send_from_directory
        upload_folder = app.config.get("UPLOAD_FOLDER", os.path.join(os.getcwd(), "backend", "uploads"))
        return send_from_directory(upload_folder, filename)

    return app


app = create_app()


if __name__ == "__main__":
    debug = os.getenv("FLASK_DEBUG", "0") == "1"
    app.run(debug=debug, host="0.0.0.0", port=5000, use_reloader=debug)
