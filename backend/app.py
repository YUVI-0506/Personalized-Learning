import os

from dotenv import load_dotenv

load_dotenv()

from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from routes.academics import academics_bp
from routes.ai import ai_bp
from routes.analytics import analytics_bp
from routes.auth import auth_bp
from routes.coding import coding_bp
from routes.admin import admin_bp
from routes.faculty import faculty_bp
from routes.gamification import gamification_bp
from routes.placement import placement_bp
from routes.students import students_bp
from services.repository import database_health


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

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

    @app.get("/api/health")
    def health():
        return jsonify(
            {
                "status": "healthy",
                "service": "Learnova AI backend",
                "database": database_health(),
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
        payload = {"message": "Unexpected server error"}
        if app.debug:
            payload["detail"] = str(_error)
        return jsonify(payload), 500

    return app


app = create_app()


if __name__ == "__main__":
    debug = os.getenv("FLASK_DEBUG", "0") == "1"
    app.run(debug=debug, host="0.0.0.0", port=5000, use_reloader=debug)
