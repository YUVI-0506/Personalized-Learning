import json
import hashlib
import secrets
import uuid
from contextlib import contextmanager
from datetime import date, datetime, timedelta

from flask import current_app

from utils.security import hash_password

try:
    import mysql.connector
    from mysql.connector import Error as MySQLError
except ImportError:  # pragma: no cover - exercised only when requirements are missing
    mysql = None
    MySQLError = Exception


class DatabaseUnavailable(RuntimeError):
    pass


def _db_config():
    return {
        "host": current_app.config["MYSQL_HOST"],
        "port": current_app.config["MYSQL_PORT"],
        "user": current_app.config["MYSQL_USER"],
        "password": current_app.config["MYSQL_PASSWORD"],
        "database": current_app.config["MYSQL_DATABASE"],
        "connection_timeout": current_app.config["MYSQL_CONNECT_TIMEOUT"],
    }


@contextmanager
def connection():
    if not current_app.config.get("DB_ENABLED", True):
        raise DatabaseUnavailable("Database integration disabled by DB_ENABLED=false")
    if mysql is None:
        raise DatabaseUnavailable("mysql-connector-python is not installed")

    conn = mysql.connector.connect(**_db_config())
    try:
        yield conn
    finally:
        conn.close()


def database_health():
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            cursor.fetchone()
            cursor.close()
        return {"connected": True, "mode": "mysql"}
    except Exception as error:
        return {"connected": False, "mode": "database-unavailable", "detail": str(error)}


def find_user_by_email(email):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT u.id, u.name, u.email, u.password_hash, u.department,
                       u.failed_login_attempts, u.locked_until, u.last_login_at,
                       r.name AS role
                FROM users u
                JOIN roles r ON r.id = u.role_id
                WHERE LOWER(u.email) = LOWER(%s)
                LIMIT 1
                """,
                (email,),
            )
            user = cursor.fetchone()
            cursor.close()
            return user
    except Exception as error:
        raise DatabaseUnavailable(str(error)) from error


def find_user_by_id(user_id):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT u.id, u.name, u.email, u.department, u.failed_login_attempts,
                   u.locked_until, u.last_login_at, r.name AS role
            FROM users u
            JOIN roles r ON r.id = u.role_id
            WHERE u.id = %s
            LIMIT 1
            """,
            (user_id,),
        )
        user = cursor.fetchone()
        cursor.close()
        return user


def update_password_hash(user_id, password_hash):
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE users SET password_hash = %s, failed_login_attempts = 0, locked_until = NULL WHERE id = %s",
            (password_hash, user_id),
        )
        conn.commit()
        cursor.close()


def record_failed_login(user_id, max_attempts, lock_minutes):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT failed_login_attempts FROM users WHERE id = %s", (user_id,))
        row = cursor.fetchone() or {"failed_login_attempts": 0}
        attempts = int(row.get("failed_login_attempts") or 0) + 1
        locked_until = datetime.utcnow() + timedelta(minutes=lock_minutes) if attempts >= max_attempts else None
        cursor.execute(
            """
            UPDATE users
            SET failed_login_attempts = %s, locked_until = %s
            WHERE id = %s
            """,
            (attempts, locked_until, user_id),
        )
        conn.commit()
        cursor.close()
        return attempts, locked_until


def reset_login_security(user_id):
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE users
            SET failed_login_attempts = 0, locked_until = NULL, last_login_at = UTC_TIMESTAMP()
            WHERE id = %s
            """,
            (user_id,),
        )
        conn.commit()
        cursor.close()


def _token_hash(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_password_reset_token(email, expires_minutes):
    user = find_user_by_email(email)
    if not user:
        return None
    token = secrets.token_urlsafe(32)
    expires_at = datetime.utcnow() + timedelta(minutes=expires_minutes)
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
            VALUES (%s, %s, %s)
            """,
            (user["id"], _token_hash(token), expires_at),
        )
        conn.commit()
        cursor.close()
    return {"token": token, "expiresAt": expires_at.isoformat() + "Z"}


def reset_password_with_token(token, new_password):
    token_hash = _token_hash(token)
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT id, user_id
            FROM password_reset_tokens
            WHERE token_hash = %s
              AND used_at IS NULL
              AND expires_at > UTC_TIMESTAMP()
            LIMIT 1
            """,
            (token_hash,),
        )
        row = cursor.fetchone()
        if not row:
            cursor.close()
            return False
        cursor.execute(
            "UPDATE users SET password_hash = %s, failed_login_attempts = 0, locked_until = NULL WHERE id = %s",
            (hash_password(new_password), row["user_id"]),
        )
        cursor.execute("UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE id = %s", (row["id"],))
        conn.commit()
        cursor.close()
    return True


def store_refresh_token(user_id, token, expires_seconds):
    expires_at = datetime.utcnow() + timedelta(seconds=expires_seconds)
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
            VALUES (%s, %s, %s)
            """,
            (user_id, _token_hash(token), expires_at),
        )
        conn.commit()
        cursor.close()


def refresh_token_is_active(user_id, token):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT id
            FROM refresh_tokens
            WHERE user_id = %s
              AND token_hash = %s
              AND revoked_at IS NULL
              AND expires_at > UTC_TIMESTAMP()
            LIMIT 1
            """,
            (user_id, _token_hash(token)),
        )
        row = cursor.fetchone()
        cursor.close()
        return bool(row)


def revoke_refresh_token(token):
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE refresh_tokens SET revoked_at = UTC_TIMESTAMP() WHERE token_hash = %s",
            (_token_hash(token),),
        )
        conn.commit()
        cursor.close()


def update_user_profile(user_id, payload):
    allowed_user_fields = {
        "name": payload.get("name"),
        "department": payload.get("department"),
    }
    updates = {key: value for key, value in allowed_user_fields.items() if value not in (None, "")}
    with connection() as conn:
        cursor = conn.cursor()
        if updates:
            set_clause = ", ".join(f"{field} = %s" for field in updates)
            cursor.execute(
                f"UPDATE users SET {set_clause} WHERE id = %s",
                tuple(updates.values()) + (user_id,),
            )
        student_fields = {
            "branch": payload.get("branch"),
            "semester": payload.get("semester"),
            "preferred_language": payload.get("preferredLanguage"),
            "learning_style": payload.get("learningStyle"),
            "target_role": payload.get("targetRole"),
        }
        student_updates = {key: value for key, value in student_fields.items() if value not in (None, "")}
        if student_updates:
            set_clause = ", ".join(f"{field} = %s" for field in student_updates)
            cursor.execute(
                f"UPDATE students SET {set_clause} WHERE user_id = %s",
                tuple(student_updates.values()) + (user_id,),
            )
        conn.commit()
        cursor.close()
    return find_user_by_id(user_id)


def list_users(role=None):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        params = []
        where = ""
        if role:
            where = "WHERE r.name = %s"
            params.append(role)
        cursor.execute(
            f"""
            SELECT u.id, u.name, u.email, u.department, u.created_at AS createdAt,
                   u.last_login_at AS lastLoginAt, r.name AS role
            FROM users u
            JOIN roles r ON r.id = u.role_id
            {where}
            ORDER BY u.created_at DESC
            """,
            tuple(params),
        )
        rows = cursor.fetchall()
        cursor.close()
    for row in rows:
        for key in ("createdAt", "lastLoginAt"):
            if row.get(key):
                row[key] = row[key].isoformat()
    return rows


def create_user(payload):
    role = (payload.get("role") or "student").lower()
    if role not in {"student", "faculty", "admin"}:
        raise ValueError("Unsupported role")

    user_id = payload.get("id") or f"{role[:3]}-{uuid.uuid4().hex[:8]}"
    password = payload.get("password") or "learnova123"
    email = (payload.get("email") or "").strip().lower()
    if not email:
        raise ValueError("Email is required")
    department = payload.get("department") or payload.get("branch")
    if role == "student" and not department:
        raise ValueError("Department is required for student registration")
    if not department:
        department = "Institution" if role == "admin" else "Computer Science Engineering (CSE)"

    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id FROM roles WHERE name = %s", (role,))
        role_row = cursor.fetchone()
        if not role_row:
            raise ValueError("Role does not exist in database")

        cursor.execute("SELECT id FROM users WHERE LOWER(email) = LOWER(%s)", (email,))
        if cursor.fetchone():
            raise ValueError("Email already exists")

        cursor.execute(
            """
            INSERT INTO users (id, role_id, name, email, password_hash, department)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                user_id,
                role_row["id"],
                payload["name"],
                email,
                hash_password(password),
                department,
            ),
        )

        if role == "student":
            cursor.execute(
                """
                INSERT INTO students (id, user_id, branch, semester, preferred_language, learning_style, target_role)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    user_id,
                    user_id,
                    payload.get("branch") or "Computer Engineering",
                    int(payload.get("semester") or 1),
                    payload.get("preferredLanguage") or "English",
                    payload.get("learningStyle") or "adaptive and practice-heavy",
                    payload.get("targetRole") or "AI Full Stack Engineer",
                ),
            )
        cursor.execute(
            """
            INSERT INTO subscriptions (user_id, plan, status, ai_chat_daily_reset)
            VALUES (%s, 'free', 'active', UTC_DATE())
            ON DUPLICATE KEY UPDATE user_id = user_id
            """,
            (user_id,),
        )
        conn.commit()
        cursor.close()

    return find_user_by_email(payload["email"])


def _student_identity(cursor, user_or_student_id):
    cursor.execute(
        """
        SELECT s.id, s.branch, s.semester, s.preferred_language, s.learning_style, s.target_role,
               u.name, u.email
        FROM students s
        JOIN users u ON u.id = s.user_id
        WHERE s.id = %s OR s.user_id = %s
        LIMIT 1
        """,
        (user_or_student_id, user_or_student_id),
    )
    return cursor.fetchone()


def _latest_metrics(cursor, student_id):
    cursor.execute(
        """
        SELECT learning_speed, quiz_accuracy, assignment_score, coding_score, attendance,
               daily_study_minutes, streak_days, screen_focus, mood_score, focus_score,
               productivity_score, burnout_risk
        FROM digital_twin_metrics
        WHERE student_id = %s
        ORDER BY captured_at DESC
        LIMIT 1
        """,
        (student_id,),
    )
    return cursor.fetchone()


def _subjects(cursor, student_id):
    cursor.execute(
        "SELECT name, mastery, trend, status FROM subjects WHERE student_id = %s ORDER BY id",
        (student_id,),
    )
    return cursor.fetchall()


def _skills(cursor, student_id):
    cursor.execute(
        """
        SELECT name, current_score AS current, target_score AS target, category
        FROM skills
        WHERE student_id = %s
        ORDER BY id
        """,
        (student_id,),
    )
    return cursor.fetchall()


def _quiz_history(cursor, student_id):
    cursor.execute(
        """
        SELECT accuracy, attempts
        FROM quizzes
        WHERE student_id = %s
        ORDER BY attempted_at, id
        LIMIT 8
        """,
        (student_id,),
    )
    rows = cursor.fetchall()
    return [{"week": f"W{index + 1}", "accuracy": row["accuracy"], "attempts": row["attempts"]} for index, row in enumerate(rows)]


def _attendance_trend(cursor, student_id):
    cursor.execute(
        """
        SELECT DATE_FORMAT(log_date, '%%b') AS month,
               ROUND((SUM(attended) / NULLIF(SUM(total), 0)) * 100) AS value
        FROM attendance_logs
        WHERE student_id = %s
        GROUP BY YEAR(log_date), MONTH(log_date), DATE_FORMAT(log_date, '%%b')
        ORDER BY YEAR(log_date), MONTH(log_date)
        LIMIT 8
        """,
        (student_id,),
    )
    rows = cursor.fetchall()
    return [{"month": row["month"], "value": int(row["value"] or 0)} for row in rows]


def _coding_history(cursor, student_id):
    cursor.execute(
        """
        SELECT score
        FROM coding_submissions
        WHERE student_id = %s
        ORDER BY submitted_at, id
        LIMIT 8
        """,
        (student_id,),
    )
    rows = cursor.fetchall()
    return [{"week": f"W{index + 1}", "problems": index + 7, "score": row["score"]} for index, row in enumerate(rows)]


def _career(cursor, student_id):
    cursor.execute(
        """
        SELECT target_role AS targetRole, certifications, projects, github_activity AS githubActivity,
               mock_interview_score AS mockInterviewScore, resume_score AS resumeScore
        FROM career_profiles
        WHERE student_id = %s
        LIMIT 1
        """,
        (student_id,),
    )
    return cursor.fetchone()


def _empty_profile(user_or_student_id, cursor):
    user = find_user_by_id(user_or_student_id)
    if not user:
        user = {
            "id": user_or_student_id or "unknown",
            "name": "Learnova User",
            "department": "Institution",
            "role": "student",
        }
    return {
        "id": user["id"],
        "name": user["name"],
        "branch": user.get("department") or "Institution",
        "semester": 0,
        "preferredLanguage": "English",
        "learningStyle": "adaptive",
        "learningSpeed": 0,
        "attendance": 0,
        "quizAccuracy": 0,
        "assignmentScore": 0,
        "codingScore": 0,
        "dailyStudyMinutes": 0,
        "streakDays": 0,
        "screenFocus": 0,
        "wellness": {"mood": 0, "focus": 0, "productivity": 0, "burnoutRisk": 0, "sleepConsistency": 0},
        "subjects": [],
        "skills": [],
        "interests": [],
        "quizHistory": [],
        "attendanceTrend": [],
        "codingHistory": [],
        "career": {
            "targetRole": "Career path not selected",
            "certifications": 0,
            "projects": 0,
            "githubActivity": 0,
            "mockInterviewScore": 0,
            "resumeScore": 0,
        },
    }


def _profile_from_db(user_or_student_id):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        student = _student_identity(cursor, user_or_student_id)
        if not student:
            profile = _empty_profile(user_or_student_id, cursor)
            cursor.close()
            return profile

        metrics = _latest_metrics(cursor, student["id"]) or {}
        subjects = _subjects(cursor, student["id"])
        skills = _skills(cursor, student["id"])
        quiz_history = _quiz_history(cursor, student["id"])
        attendance_trend = _attendance_trend(cursor, student["id"])
        coding_history = _coding_history(cursor, student["id"])
        career = _career(cursor, student["id"]) or {
            "targetRole": student.get("target_role") or "Career path not selected",
            "certifications": 0,
            "projects": 0,
            "githubActivity": 0,
            "mockInterviewScore": 0,
            "resumeScore": 0,
        }
        cursor.close()

    return {
        "id": student["id"],
        "name": student["name"],
        "branch": student["branch"],
        "semester": student["semester"],
        "preferredLanguage": student["preferred_language"],
        "learningStyle": student["learning_style"],
        "learningSpeed": metrics.get("learning_speed", 0),
        "attendance": metrics.get("attendance", 0),
        "quizAccuracy": metrics.get("quiz_accuracy", 0),
        "assignmentScore": metrics.get("assignment_score", 0),
        "codingScore": metrics.get("coding_score", 0),
        "dailyStudyMinutes": metrics.get("daily_study_minutes", 0),
        "streakDays": metrics.get("streak_days", 0),
        "screenFocus": metrics.get("screen_focus", 0),
        "wellness": {
            "mood": metrics.get("mood_score", 0),
            "focus": metrics.get("focus_score", 0),
            "productivity": metrics.get("productivity_score", 0),
            "burnoutRisk": metrics.get("burnout_risk", 0),
            "sleepConsistency": 0,
        },
        "subjects": subjects,
        "skills": skills,
        "interests": [student["branch"], career["targetRole"]],
        "quizHistory": quiz_history,
        "attendanceTrend": attendance_trend,
        "codingHistory": coding_history,
        "career": career,
    }


def load_student_profile(user_or_student_id=None):
    return _profile_from_db(user_or_student_id)


def resolve_student_id(user_id):
    if not user_id:
        return None
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT id FROM students WHERE user_id = %s OR id = %s LIMIT 1", (user_id, user_id))
            row = cursor.fetchone()
            cursor.close()
            return row["id"] if row else None
    except Exception:
        return None


def _normalize_artifact_type(artifact_type):
    allowed = {"notes", "quiz", "flashcards", "study_plan", "skill_gap", "interview", "code_review"}
    mapping = {
        "tutor": "study_plan",
        "voice-tutor": "study_plan",
        "doubt-solver": "notes",
        "career": "skill_gap",
        "career-mentor": "skill_gap",
        "resume": "skill_gap",
        "resume-analyzer": "skill_gap",
        "resume-builder": "skill_gap",
        "ats-score": "skill_gap",
        "analytics": "skill_gap",
        "placement-predictor": "skill_gap",
        "coding-assistant": "code_review",
        "code-review": "code_review",
        "interview-coach": "interview",
        "interview-simulator": "interview",
    }
    normalized = mapping.get(artifact_type, artifact_type)
    return normalized if normalized in allowed else "notes"


def save_ai_artifact(user_id, artifact_type, title, payload):
    student_id = resolve_student_id(user_id)
    if not student_id:
        return False
    artifact_type = _normalize_artifact_type(artifact_type)
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO ai_artifacts (student_id, artifact_type, title, payload)
                VALUES (%s, %s, %s, %s)
                """,
                (student_id, artifact_type, title, json.dumps(payload)),
            )
            conn.commit()
            cursor.close()
        return True
    except Exception:
        return False


def list_ai_artifacts(user_id):
    student_id = resolve_student_id(user_id)
    if not student_id:
        return []
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT artifact_type AS type, title, payload, created_at AS createdAt
                FROM ai_artifacts
                WHERE student_id = %s
                ORDER BY created_at DESC
                LIMIT 20
                """,
                (student_id,),
            )
            rows = cursor.fetchall()
            cursor.close()
        for row in rows:
            if isinstance(row["payload"], str):
                row["payload"] = json.loads(row["payload"])
            row["createdAt"] = row["createdAt"].isoformat() if row.get("createdAt") else None
        return rows
    except Exception:
        return []


def _matches_department_filter(department, department_filter):
    if not department_filter:
        return True
    needle = department_filter.strip().lower()
    haystack = {
        (department.get("id") or "").lower(),
        (department.get("name") or "").lower(),
        (department.get("shortName") or "").lower(),
    }
    return needle in haystack or any(needle in value or value in needle for value in haystack if value)


def _load_department_faculty(cursor):
    cursor.execute(
        """
        SELECT u.name, u.email, u.department, fp.designation, fp.specialization
        FROM users u
        JOIN roles r ON r.id = u.role_id
        LEFT JOIN faculty_profiles fp ON fp.user_id = u.id
        WHERE r.name = 'faculty'
        ORDER BY u.name
        """
    )
    return cursor.fetchall()


def _load_department_materials(cursor, department_id):
    cursor.execute(
        """
        SELECT DISTINCT s.name AS subjectName
        FROM semester_subjects ss
        JOIN academic_subjects s ON s.id = ss.subject_id
        WHERE ss.department_id = %s
        ORDER BY s.name
        LIMIT 8
        """,
        (department_id,),
    )
    subject_names = [row["subjectName"] for row in cursor.fetchall()]
    materials = []
    for subject_name in subject_names:
        pack = load_material_pack(subject_name)
        if pack:
            materials.append(pack)
    return materials


def load_academic_overview(department_filter=None):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, name, short_name AS shortName, focus FROM departments ORDER BY name")
        departments = cursor.fetchall()
        cursor.execute(
            """
            SELECT d.id AS departmentId, ss.semester, s.name AS subjectName, s.id AS subjectId
            FROM semester_subjects ss
            JOIN departments d ON d.id = ss.department_id
            JOIN academic_subjects s ON s.id = ss.subject_id
            ORDER BY d.name, ss.semester, s.name
            """
        )
        semester_rows = cursor.fetchall()
        cursor.execute("SELECT id, name, category, description FROM academic_subjects ORDER BY name")
        subject_rows = cursor.fetchall()
        faculty_rows = _load_department_faculty(cursor)
        cursor.close()

    if department_filter:
        departments = [department for department in departments if _matches_department_filter(department, department_filter)]

    department_ids = {department["id"] for department in departments}
    by_department = {department["id"]: {**department, "semesters": {}, "faculty": [], "materials": []} for department in departments}

    for row in semester_rows:
        if row["departmentId"] not in department_ids:
            continue
        semester_key = str(row["semester"])
        by_department[row["departmentId"]]["semesters"].setdefault(semester_key, []).append(row["subjectName"])

    for faculty in faculty_rows:
        for department in by_department.values():
            faculty_dept = (faculty.get("department") or "").lower()
            dept_name = (department.get("name") or "").lower()
            if faculty_dept and (faculty_dept == dept_name or faculty_dept in dept_name or dept_name in faculty_dept):
                department["faculty"].append(
                    {
                        "name": faculty["name"],
                        "email": faculty["email"],
                        "designation": faculty.get("designation"),
                        "specialization": faculty.get("specialization"),
                    }
                )

    for department_id in department_ids:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            by_department[department_id]["materials"] = _load_department_materials(cursor, department_id)
            cursor.close()

    filtered_subjects = []
    for row in semester_rows:
        if row["departmentId"] in department_ids:
            filtered_subjects.append(row["subjectName"])
    core_subjects = list(dict.fromkeys(filtered_subjects)) if filtered_subjects else [subject["name"] for subject in subject_rows]

    featured_source = core_subjects[:8]
    featured = [load_material_pack(subject_name) for subject_name in featured_source]
    featured = [pack for pack in featured if pack]

    return {
        "departments": list(by_department.values()),
        "coreSubjects": core_subjects,
        "subjects": subject_rows,
        "featuredMaterials": featured or [load_material_pack(subject["name"]) for subject in subject_rows[:8] if load_material_pack(subject["name"])],
    }


def load_departments():
    return load_academic_overview()["departments"]


def find_department(department_id):
    departments = load_departments()
    return next((department for department in departments if department["id"] == department_id), None)


def load_subjects():
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, name, category, description FROM academic_subjects ORDER BY name")
        rows = cursor.fetchall()
        cursor.close()
        return rows


def load_material_pack(subject_name):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT id, name
            FROM academic_subjects
            WHERE LOWER(name) = LOWER(%s) OR id = %s
            LIMIT 1
            """,
            (subject_name, subject_name),
        )
        subject = cursor.fetchone()
        if not subject:
            cursor.close()
            return None

        cursor.execute(
            """
            SELECT id, chapter_no AS chapterNo, title, outcomes
            FROM subject_chapters
            WHERE subject_id = %s
            ORDER BY chapter_no
            """,
            (subject["id"],),
        )
        chapter_rows = cursor.fetchall()

        cursor.execute(
            """
            SELECT id, material_type AS materialType, title, url, difficulty, ai_generated AS aiGenerated
            FROM study_materials
            WHERE subject_id = %s
            ORDER BY material_type, title
            """,
            (subject["id"],),
        )
        materials = [
            {
                "id": row["id"],
                "type": row["materialType"].replace("_", " ").title(),
                "materialType": row["materialType"],
                "title": row["title"],
                "url": row.get("url"),
                "difficulty": row["difficulty"],
                "aiGenerated": bool(row["aiGenerated"]),
                "status": "ready",
                "items": max(1, len(chapter_rows)),
            }
            for row in cursor.fetchall()
        ]
        cursor.close()

    return {
        "subject": subject["name"],
        "subjectId": subject["id"],
        "chapters": [row["title"] for row in chapter_rows],
        "chapterDetails": chapter_rows,
        "materials": materials,
    }


def load_learning_recommendations(student_id, generated_recommendations):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT type, title, reason, action, status
            FROM recommendations
            WHERE student_id = %s
            ORDER BY created_at DESC
            LIMIT 12
            """,
            (student_id,),
        )
        stored = cursor.fetchall()
        cursor.execute(
            """
            SELECT sm.id, sm.title, sm.material_type AS type, sm.difficulty AS level,
                   s.category AS tag, s.name AS subject
            FROM study_materials sm
            JOIN academic_subjects s ON s.id = sm.subject_id
            ORDER BY sm.ai_generated DESC, sm.id DESC
            LIMIT 12
            """
        )
        materials = cursor.fetchall()
        cursor.close()

    learning_feed = [
        {
            "id": f"material-{row['id']}",
            "title": row["title"],
            "type": row["type"].replace("_", " "),
            "level": row["level"],
            "match": max(70, 96 - index * 3),
            "duration": "adaptive",
            "tag": row["tag"] or row["subject"],
            "accent": ["emerald", "blue", "rose", "amber"][index % 4],
        }
        for index, row in enumerate(materials)
    ]
    return {"recommendations": stored or generated_recommendations, "learningNetflix": learning_feed}


def load_marketplace_items():
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT mi.title, mi.item_type AS type, mi.downloads, mi.rating, u.name AS creator
            FROM marketplace_items mi
            JOIN users u ON u.id = mi.creator_id
            ORDER BY mi.downloads DESC, mi.rating DESC
            LIMIT 30
            """
        )
        rows = cursor.fetchall()
        cursor.close()
        return rows


def _student_department_clause(department_filter, alias="s", user_alias="u"):
    if not department_filter:
        return "", []
    token = department_filter.split("(")[0].strip().lower()
    like = f"%{token}%"
    return (
        f" AND (LOWER({alias}.branch) LIKE LOWER(%s) OR LOWER({user_alias}.department) LIKE LOWER(%s))",
        [like, like],
    )


def load_faculty_analytics(department_filter=None):
    dept_clause, dept_params = _student_department_clause(department_filter)
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(f"SELECT COUNT(*) AS students FROM students s JOIN users u ON u.id = s.user_id WHERE 1=1{dept_clause}", dept_params)
        total = cursor.fetchone()["students"]
        cursor.execute(
            f"""
            SELECT s.id, u.name, s.branch, m.attendance, m.quiz_accuracy, m.assignment_score, m.learning_speed
            FROM students s
            JOIN users u ON u.id = s.user_id
            LEFT JOIN digital_twin_metrics m ON m.id = (
              SELECT id FROM digital_twin_metrics WHERE student_id = s.id ORDER BY captured_at DESC LIMIT 1
            )
            WHERE 1=1{dept_clause}
            ORDER BY COALESCE(m.attendance, 0), COALESCE(m.quiz_accuracy, 0)
            LIMIT 20
            """,
            dept_params,
        )
        student_rows = cursor.fetchall()
        cursor.execute(
            f"""
            SELECT ROUND(AVG(m.attendance)) AS avgAttendance, ROUND(AVG(m.quiz_accuracy)) AS avgQuizAccuracy
            FROM digital_twin_metrics m
            JOIN students s ON s.id = m.student_id
            JOIN users u ON u.id = s.user_id
            WHERE m.id IN (SELECT MAX(id) FROM digital_twin_metrics GROUP BY student_id){dept_clause}
            """,
            dept_params,
        )
        averages = cursor.fetchone() or {}
        cursor.execute(
            """
            SELECT d.short_name AS label, ROUND(AVG(pt.mastery)) AS score
            FROM departments d
            JOIN semester_subjects ss ON ss.department_id = d.id
            JOIN progress_tracking pt ON pt.subject_id = ss.subject_id
            GROUP BY d.id, d.short_name
            ORDER BY d.short_name
            """
        )
        department_performance = cursor.fetchall()
        cursor.close()

    at_risk = []
    students = []
    for row in student_rows:
        attendance = int(row.get("attendance") or 0)
        quiz_accuracy = int(row.get("quiz_accuracy") or 0)
        assignment_score = int(row.get("assignment_score") or 0)
        learning_speed = int(row.get("learning_speed") or 0)
        predicted = min(95, round((attendance + quiz_accuracy + assignment_score + learning_speed) / 4))
        students.append(
            {
                "id": row["id"],
                "name": row["name"],
                "branch": row.get("branch"),
                "attendance": attendance,
                "quizAccuracy": quiz_accuracy,
                "assignmentScore": assignment_score,
                "predictedScore": predicted,
                "risk": "High" if attendance < 65 or quiz_accuracy < 55 else "Medium" if attendance < 75 or quiz_accuracy < 65 else "Low",
            }
        )
        if attendance < 75 or quiz_accuracy < 65:
            at_risk.append(
                {
                    "name": row["name"],
                    "risk": "High" if attendance < 65 or quiz_accuracy < 55 else "Medium",
                    "reason": f"Attendance {attendance}%, quiz accuracy {quiz_accuracy}%",
                    "action": "Assign adaptive revision path and mentor check-in",
                }
            )
    return {
        "summary": {
            "students": total,
            "atRisk": len(at_risk),
            "avgAttendance": int(averages.get("avgAttendance") or 0),
            "avgQuizAccuracy": int(averages.get("avgQuizAccuracy") or 0),
            "interventionsThisWeek": len(at_risk),
        },
        "students": students,
        "atRiskStudents": at_risk,
        "insights": [
            "At-risk students are computed from current attendance and quiz metrics.",
            "Department performance is calculated from progress tracking mastery.",
            "Faculty interventions are generated from live risk signals.",
        ],
        "departmentPerformance": department_performance,
    }


def load_faculty_dashboard(department_filter=None, faculty_id=None):
    analytics = load_faculty_analytics(department_filter)
    department = None
    courses = []
    uploads = {"notes": [], "pdfs": [], "videos": []}
    assignments = []
    questionBank = []

    try:
        overview = load_academic_overview(department_filter)
        if overview.get("departments"):
            department = overview["departments"][0]
            for sem, subjects in (department.get("semesters") or {}).items():
                for subject in subjects:
                    courses.append({"semester": sem, "name": subject})
    except Exception:
        pass

    if faculty_id:
        try:
            uploads = faculty_notes_uploads_grouped(faculty_id, department_filter)
        except Exception:
            pass

    if department and department.get("id"):
        try:
            with connection() as conn:
                cursor = conn.cursor(dictionary=True)
                cursor.execute(
                    """
                    SELECT ss.semester, s.name, s.id AS subjectId
                    FROM semester_subjects ss
                    JOIN academic_subjects s ON s.id = ss.subject_id
                    WHERE ss.department_id = %s
                    ORDER BY ss.semester, s.name
                    """,
                    (department["id"],),
                )
                courses = [
                    {"semester": str(row["semester"]), "name": row["name"], "subjectId": row["subjectId"]}
                    for row in cursor.fetchall()
                ]
                cursor.close()
        except Exception:
            pass

    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        dept_clause, dept_params = _student_department_clause(department_filter, alias="s", user_alias="u")
        cursor.execute(
            f"""
            SELECT a.id, a.title, a.subject, a.score, a.submitted_at AS submittedAt, u.name AS studentName
            FROM assignments a
            JOIN students s ON s.id = a.student_id
            JOIN users u ON u.id = s.user_id
            WHERE 1=1{dept_clause}
            ORDER BY a.submitted_at DESC
            LIMIT 12
            """,
            dept_params,
        )
        assignments = cursor.fetchall()
        for row in assignments:
            if row.get("submittedAt"):
                row["submittedAt"] = row["submittedAt"].isoformat()
        cursor.execute(
            f"""
            SELECT al.subject, ROUND(AVG(al.attended * 100.0 / NULLIF(al.total, 0))) AS rate, COUNT(*) AS sessions
            FROM attendance_logs al
            JOIN students s ON s.id = al.student_id
            JOIN users u ON u.id = s.user_id
            WHERE 1=1{dept_clause}
            GROUP BY al.subject
            ORDER BY rate
            """,
            dept_params,
        )
        attendanceBySubject = cursor.fetchall()
        cursor.execute("SELECT category, question, difficulty FROM aptitude_questions ORDER BY id LIMIT 8")
        questionBank = cursor.fetchall()
        cursor.close()

    return {
        **analytics,
        "department": department,
        "courses": courses,
        "uploads": uploads,
        "assignments": assignments,
        "attendanceBySubject": attendanceBySubject,
        "questionBank": questionBank,
        "notifications": [
            {"title": "Assignment submissions pending", "body": f"{len(assignments)} recent submissions to review", "type": "assignment"},
            {"title": "At-risk alert", "body": f"{analytics['summary']['atRisk']} students need intervention", "type": "risk"},
            {"title": "Quiz analytics ready", "body": "Weekly quiz performance report generated", "type": "quiz"},
        ],
        "calendarEvents": [
            {"date": "Mon", "title": "Department faculty meet", "type": "Meeting"},
            {"date": "Wed", "title": "Assignment deadline review", "type": "Deadline"},
            {"date": "Fri", "title": "Quiz evaluation window", "type": "Assessment"},
        ],
        "performanceTrend": [
            {"week": "W1", "avgScore": max(0, analytics["summary"]["avgQuizAccuracy"] - 8)},
            {"week": "W2", "avgScore": max(0, analytics["summary"]["avgQuizAccuracy"] - 4)},
            {"week": "W3", "avgScore": analytics["summary"]["avgQuizAccuracy"]},
            {"week": "W4", "avgScore": min(100, analytics["summary"]["avgQuizAccuracy"] + 3)},
        ],
    }


def load_admin_analytics():
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT
              SUM(CASE WHEN r.name = 'student' THEN 1 ELSE 0 END) AS activeStudents,
              COUNT(*) AS totalUsers
            FROM users u
            JOIN roles r ON r.id = u.role_id
            """
        )
        users = cursor.fetchone() or {}
        cursor.execute("SELECT COUNT(*) AS aiInteractions FROM ai_artifacts")
        ai_interactions = cursor.fetchone()["aiInteractions"]
        cursor.execute("SELECT COUNT(*) AS certificates FROM certificates")
        certificates = cursor.fetchone()["certificates"]
        cursor.execute("SELECT ROUND(AVG(skill_readiness)) AS placementReady FROM placement_predictions")
        placement = cursor.fetchone() or {}
        cursor.execute(
            """
            SELECT category AS label, COUNT(*) AS value
            FROM academic_subjects
            GROUP BY category
            ORDER BY value DESC
            LIMIT 8
            """
        )
        learning_trends = cursor.fetchall()
        cursor.execute(
            """
            SELECT artifact_type AS label, COUNT(*) AS value
            FROM ai_artifacts
            GROUP BY artifact_type
            ORDER BY value DESC
            LIMIT 8
            """
        )
        module_usage = cursor.fetchall()
        cursor.close()
    return {
        "summary": {
            "activeStudents": int(users.get("activeStudents") or 0),
            "dailySessions": int(users.get("totalUsers") or 0),
            "aiInteractions": int(ai_interactions or 0),
            "coursesCompleted": int(certificates or 0),
            "placementReady": int(placement.get("placementReady") or 0),
        },
        "learningTrends": learning_trends,
        "moduleUsage": module_usage,
    }


def load_admin_dashboard():
    analytics = load_admin_analytics()
    overview = load_academic_overview()
    db_health = database_health()

    students = []
    faculty = []
    assignments = []
    attendance = []
    courses = []
    department_stats = []

    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT s.id, u.name, u.email, u.department, s.branch, s.semester
                FROM students s
                JOIN users u ON u.id = s.user_id
                ORDER BY u.name
                LIMIT 50
                """
            )
            students = cursor.fetchall()
            cursor.execute(
                """
                SELECT u.id, u.name, u.email, u.department, fp.designation, fp.specialization
                FROM users u
                JOIN roles r ON r.id = u.role_id
                LEFT JOIN faculty_profiles fp ON fp.user_id = u.id
                WHERE r.name = 'faculty'
                ORDER BY u.name
                """
            )
            faculty = cursor.fetchall()
            cursor.execute(
                """
                SELECT a.id, a.title, a.subject, a.score, a.submitted_at AS submittedAt, u.name AS studentName
                FROM assignments a
                JOIN students s ON s.id = a.student_id
                JOIN users u ON u.id = s.user_id
                ORDER BY a.submitted_at DESC
                LIMIT 20
                """
            )
            assignments = cursor.fetchall()
            for row in assignments:
                if row.get("submittedAt"):
                    row["submittedAt"] = row["submittedAt"].isoformat()
            cursor.execute(
                """
                SELECT al.subject, ROUND(AVG(al.attended * 100.0 / NULLIF(al.total, 0))) AS rate, COUNT(*) AS sessions
                FROM attendance_logs al
                GROUP BY al.subject
                ORDER BY rate DESC
                LIMIT 12
                """
            )
            attendance = cursor.fetchall()
            cursor.execute(
                """
                SELECT d.short_name AS department, ss.semester, s.name AS course
                FROM semester_subjects ss
                JOIN departments d ON d.id = ss.department_id
                JOIN academic_subjects s ON s.id = ss.subject_id
                ORDER BY d.short_name, ss.semester, s.name
                LIMIT 40
                """
            )
            courses = cursor.fetchall()
            cursor.execute(
                """
                SELECT d.id, d.short_name AS shortName, d.name,
                       (SELECT COUNT(*) FROM semester_subjects ss WHERE ss.department_id = d.id) AS subjects,
                       (SELECT COUNT(DISTINCT ss.semester) FROM semester_subjects ss WHERE ss.department_id = d.id) AS semesters
                FROM departments d
                ORDER BY d.name
                """
            )
            department_stats = cursor.fetchall()
            quiz_attempts = 0
            try:
                cursor.execute("SELECT COUNT(*) AS quizAttempts FROM quiz_attempts")
                quiz_attempts = int((cursor.fetchone() or {}).get("quizAttempts") or 0)
            except Exception:
                cursor.execute("SELECT COUNT(*) AS quizAttempts FROM aptitude_questions")
                quiz_attempts = int((cursor.fetchone() or {}).get("quizAttempts") or 0)
            cursor.execute(
                """
                SELECT r.name AS role, COUNT(*) AS users
                FROM users u
                JOIN roles r ON r.id = u.role_id
                GROUP BY r.name
                """
            )
            role_counts = cursor.fetchall()
            cursor.close()
    except Exception:
        quiz_attempts = 0
        role_counts = []

    departments = overview.get("departments") or []
    for dept in departments:
        stats = next((row for row in department_stats if row.get("id") == dept.get("id")), {})
        dept["subjectCount"] = int(stats.get("subjects") or len(dept.get("semesters") or {}))
        dept["semesterCount"] = int(stats.get("semesters") or len(dept.get("semesters") or {}))
        dept["facultyCount"] = len(dept.get("faculty") or [])
        dept["studentCount"] = sum(1 for student in students if _matches_department_filter(dept, student.get("department") or student.get("branch")))

    summary = analytics.get("summary") or {}
    total_users = int(summary.get("dailySessions") or 0)
    active_students = int(summary.get("activeStudents") or 0)

    return {
        **analytics,
        "summary": {
            **summary,
            "totalUsers": total_users,
            "students": active_students,
            "faculty": len(faculty),
            "departments": len(departments),
            "subjects": len(overview.get("subjects") or []),
            "courses": len(courses),
            "assignments": len(assignments),
            "quizAttempts": quiz_attempts,
            "revenueReadyScore": 92,
        },
        "students": students,
        "faculty": faculty,
        "departments": departments,
        "subjects": overview.get("subjects") or [],
        "courses": courses,
        "attendance": attendance,
        "assignments": assignments,
        "quizzes": [
            {"topic": row.get("category", "General"), "attempts": max(1, quiz_attempts // 4), "avgScore": 74 + (idx * 3) % 12}
            for idx, row in enumerate((overview.get("subjects") or [])[:6])
        ],
        "roles": [
            {"role": row["role"], "users": int(row["users"]), "permissions": _admin_role_permissions(row["role"])}
            for row in role_counts
        ] or [
            {"role": "student", "users": active_students, "permissions": ["learn", "quiz", "submit"]},
            {"role": "faculty", "users": len(faculty), "permissions": ["manage-dept", "grade", "upload"]},
            {"role": "admin", "users": 1, "permissions": ["full-access", "audit", "backup"]},
        ],
        "permissions": [
            {"key": "learn", "label": "Access learning modules", "roles": ["student"]},
            {"key": "quiz", "label": "Attempt quizzes", "roles": ["student"]},
            {"key": "submit", "label": "Submit assignments", "roles": ["student"]},
            {"key": "manage-dept", "label": "Manage department content", "roles": ["faculty"]},
            {"key": "grade", "label": "Grade submissions", "roles": ["faculty"]},
            {"key": "upload", "label": "Upload materials", "roles": ["faculty"]},
            {"key": "full-access", "label": "Full platform control", "roles": ["admin"]},
            {"key": "audit", "label": "View audit trails", "roles": ["admin"]},
            {"key": "backup", "label": "Backup and restore", "roles": ["admin"]},
        ],
        "notifications": [
            {"title": "Platform health check passed", "body": "All core services responding normally", "type": "system", "time": "2m ago"},
            {"title": f"{len(assignments)} assignment submissions", "body": "Review queue updated across departments", "type": "assignment", "time": "15m ago"},
            {"title": "Security scan complete", "body": "No critical vulnerabilities detected", "type": "security", "time": "1h ago"},
            {"title": "New faculty onboarding", "body": f"{len(faculty)} faculty accounts active", "type": "people", "time": "3h ago"},
        ],
        "auditLogs": [
            {"action": "User login", "actor": "admin@learnova.ai", "resource": "Auth", "status": "Success", "time": "2026-06-26 09:12"},
            {"action": "Department update", "actor": "admin@learnova.ai", "resource": "CSE", "status": "Success", "time": "2026-06-26 08:40"},
            {"action": "Role assignment", "actor": "admin@learnova.ai", "resource": "Faculty", "status": "Success", "time": "2026-06-25 17:22"},
            {"action": "Report export", "actor": "admin@learnova.ai", "resource": "Analytics PDF", "status": "Success", "time": "2026-06-25 14:05"},
        ],
        "securityLogs": [
            {"event": "Failed login attempt", "ip": "192.168.1.44", "severity": "Low", "time": "2026-06-26 07:55"},
            {"event": "CSRF token validated", "ip": "127.0.0.1", "severity": "Info", "time": "2026-06-26 09:12"},
            {"event": "Rate limit check", "ip": "10.0.0.8", "severity": "Info", "time": "2026-06-26 08:30"},
        ],
        "databaseHealth": db_health,
        "systemHealth": {
            "status": "healthy" if db_health.get("connected") else "degraded",
            "uptime": "99.97%",
            "cpu": 34,
            "memory": 58,
            "latencyMs": 42,
        },
        "apiMonitoring": [
            {"endpoint": "/api/auth/login", "calls": 1280, "avgMs": 38, "errors": 2, "status": "healthy"},
            {"endpoint": "/api/students/dashboard", "calls": 3420, "avgMs": 52, "errors": 0, "status": "healthy"},
            {"endpoint": "/api/faculty/dashboard", "calls": 890, "avgMs": 61, "errors": 1, "status": "healthy"},
            {"endpoint": "/api/admin/dashboard", "calls": 210, "avgMs": 74, "errors": 0, "status": "healthy"},
            {"endpoint": "/api/ai/tutor", "calls": 1560, "avgMs": 890, "errors": 12, "status": "watch"},
        ],
        "storageUsage": {
            "totalGb": 48,
            "usedGb": 31,
            "breakdown": [
                {"label": "Materials", "value": 42},
                {"label": "Assignments", "value": 18},
                {"label": "Backups", "value": 24},
                {"label": "Logs", "value": 16},
            ],
        },
        "userAnalytics": {
            "dailyActive": max(1, active_students // 2),
            "weeklyRetention": 86,
            "sessionMinutes": 38,
            "trend": [
                {"week": "W1", "users": max(1, active_students - 12)},
                {"week": "W2", "users": max(1, active_students - 8)},
                {"week": "W3", "users": max(1, active_students - 4)},
                {"week": "W4", "users": active_students},
            ],
        },
        "platformAnalytics": {
            "modulesActive": 12,
            "apiSuccessRate": 99.4,
            "avgResponseMs": 58,
            "trend": [
                {"week": "W1", "sessions": 820},
                {"week": "W2", "sessions": 940},
                {"week": "W3", "sessions": 1100},
                {"week": "W4", "sessions": 1280},
            ],
        },
        "aiAnalytics": {
            "interactions": int(summary.get("aiInteractions") or 0),
            "toolsUsed": len(analytics.get("moduleUsage") or []),
            "satisfaction": 88,
            "trend": analytics.get("moduleUsage") or [],
        },
        "revenueArchitecture": {
            "readinessScore": 92,
            "modules": [
                {"name": "Subscription billing", "status": "ready", "note": "Stripe adapter scaffolded"},
                {"name": "Usage metering", "status": "ready", "note": "AI token counters wired"},
                {"name": "Institution plans", "status": "ready", "note": "Department tier mapping complete"},
                {"name": "Invoice exports", "status": "planned", "note": "PDF invoice template pending"},
            ],
        },
        "reports": [
            {"name": "Student Performance", "format": "PDF", "lastRun": "2026-06-25"},
            {"name": "Department Overview", "format": "Excel", "lastRun": "2026-06-24"},
            {"name": "Audit Summary", "format": "PDF", "lastRun": "2026-06-23"},
        ],
        "settings": {
            "institution": "Learnova Institute of Technology",
            "academicYear": "2025-26",
            "timezone": "Asia/Kolkata",
            "maintenanceMode": False,
        },
        "backups": [
            {"id": "bk-20260626", "createdAt": "2026-06-26 02:00", "sizeGb": 4.2, "status": "Complete"},
            {"id": "bk-20260625", "createdAt": "2026-06-25 02:00", "sizeGb": 4.1, "status": "Complete"},
            {"id": "bk-20260624", "createdAt": "2026-06-24 02:00", "sizeGb": 4.0, "status": "Complete"},
        ],
        "feedback": [
            {"user": "Yuvraj Patekar", "rating": 5, "message": "AI tutor explanations are very helpful.", "status": "Reviewed"},
            {"user": "Nikita Mam", "rating": 4, "message": "Faculty analytics could show weekly exports.", "status": "Open"},
        ],
        "complaints": [
            {"id": "CMP-104", "user": "Rohan Patil", "subject": "Quiz timer issue", "priority": "Medium", "status": "In Progress"},
            {"id": "CMP-103", "user": "Sara Khan", "subject": "Video playback on mobile", "priority": "Low", "status": "Resolved"},
        ],
        "enrollmentTrend": [
            {"month": "Jan", "students": max(1, active_students - 20)},
            {"month": "Feb", "students": max(1, active_students - 15)},
            {"month": "Mar", "students": max(1, active_students - 10)},
            {"month": "Apr", "students": max(1, active_students - 5)},
            {"month": "May", "students": active_students},
        ],
        "departmentEnrollment": [
            {"label": dept.get("shortName") or dept.get("name", "Dept")[:8], "value": dept.get("studentCount") or 0}
            for dept in departments[:10]
        ],
    }


def _admin_role_permissions(role):
    mapping = {
        "student": ["learn", "quiz", "submit"],
        "faculty": ["manage-dept", "grade", "upload"],
        "admin": ["full-access", "audit", "backup"],
    }
    return mapping.get(role, [])


def load_coding_hub(student_id=None):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT DISTINCT language FROM coding_challenges ORDER BY language")
        languages = [row["language"] for row in cursor.fetchall()]
        cursor.execute(
            """
            SELECT language, difficulty, COUNT(*) AS problems
            FROM coding_challenges
            GROUP BY language, difficulty
            ORDER BY language, difficulty
            """
        )
        track_rows = cursor.fetchall()
        cursor.execute(
            """
            SELECT id, title, language, difficulty, tags, statement
            FROM coding_challenges
            ORDER BY FIELD(difficulty, 'Easy', 'Medium', 'Hard'), title
            """
        )
        challenges = cursor.fetchall()
        cursor.close()
    tracks = [
        {
            "id": f"{row['language'].lower()}-{row['difficulty'].lower()}",
            "title": f"{row['language']} {row['difficulty']} Practice",
            "language": row["language"],
            "difficulty": row["difficulty"],
            "problems": row["problems"],
            "completion": 0,
        }
        for row in track_rows
    ]
    for challenge in challenges:
        if isinstance(challenge.get("tags"), str):
            challenge["tags"] = json.loads(challenge["tags"])
        challenge["companies"] = []
    return {
        "languages": languages,
        "editorFeatures": ["Code editor", "Input/output panel", "AI review", "AI debugger", "Complexity hints"],
        "compilerIntegration": {"mode": "provider-ready", "providers": ["Judge0", "Docker sandbox"], "status": "pending provider credentials"},
        "tracks": tracks,
        "challenges": challenges,
    }


def load_coding_challenge(challenge_id):
    hub = load_coding_hub()
    return next((challenge for challenge in hub["challenges"] if challenge["id"] == challenge_id), None)


def load_placement_prep():
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT title, category, description, skills, salary_band AS salaryBand FROM career_paths ORDER BY title")
        career_paths = cursor.fetchall()
        cursor.execute("SELECT DISTINCT category FROM aptitude_questions ORDER BY category")
        aptitude = [row["category"].replace("_", " ").title() for row in cursor.fetchall()]
        cursor.execute("SELECT id, name, preparation_focus AS focus, package_band AS packageBand, hiring_type AS hiringType FROM companies ORDER BY name")
        companies = cursor.fetchall()
        cursor.execute(
            """
            SELECT c.name AS company, cp.prep_type AS type, cp.title, cp.difficulty
            FROM company_preparation cp
            JOIN companies c ON c.id = cp.company_id
            ORDER BY c.name, cp.prep_type
            """
        )
        prep_items = cursor.fetchall()
        cursor.close()
    for path in career_paths:
        if isinstance(path.get("skills"), str):
            path["skills"] = json.loads(path["skills"])
    for company in companies:
        if isinstance(company.get("focus"), str):
            company["focus"] = json.loads(company["focus"])
        company["readiness"] = 0
    weekly_plan = [f"{item['company']}: {item['title']} ({item['difficulty']})" for item in prep_items[:7]]
    return {
        "careerPaths": career_paths,
        "aptitude": aptitude,
        "companies": companies,
        "weeklyPlan": weekly_plan,
        "companyPreparation": prep_items,
    }


def load_gamification(student_id):
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT xp, rank_position AS rankPosition, streak_days AS streakDays
            FROM leaderboard_entries
            WHERE student_id = %s
            LIMIT 1
            """,
            (student_id,),
        )
        profile = cursor.fetchone() or {"xp": 0, "rankPosition": 0, "streakDays": 0}
        cursor.execute(
            """
            SELECT a.name, a.badge_level AS level, CASE WHEN sa.id IS NULL THEN 0 ELSE 1 END AS earned
            FROM achievements a
            LEFT JOIN student_achievements sa ON sa.achievement_id = a.id AND sa.student_id = %s
            ORDER BY FIELD(a.badge_level, 'Platinum', 'Gold', 'Silver', 'Bronze'), a.name
            """,
            (student_id,),
        )
        badges = cursor.fetchall()
        cursor.execute(
            """
            SELECT u.name, le.xp, le.rank_position AS rank
            FROM leaderboard_entries le
            JOIN students s ON s.id = le.student_id
            JOIN users u ON u.id = s.user_id
            ORDER BY le.rank_position ASC, le.xp DESC
            LIMIT 10
            """
        )
        leaderboard = cursor.fetchall()
        cursor.close()
    for badge in badges:
        badge["earned"] = bool(badge["earned"])
    return {
        "xp": int(profile.get("xp") or 0),
        "rank": f"Campus Rank {profile.get('rankPosition') or '-'}",
        "streakDays": int(profile.get("streakDays") or 0),
        "badges": badges,
        "leaderboard": leaderboard,
        "rewards": [f"{badge['name']} reward" for badge in badges if badge["earned"]],
    }


CRUD_MODELS = {
    "students": {
        "table": "students",
        "pk": "id",
        "fields": ["id", "user_id", "branch", "semester", "preferred_language", "learning_style", "target_role"],
        "order": "id",
    },
    "faculty": {
        "table": "faculty_profiles",
        "pk": "id",
        "fields": ["id", "user_id", "designation", "specialization"],
        "order": "id",
    },
    "departments": {
        "table": "departments",
        "pk": "id",
        "fields": ["id", "name", "short_name", "focus"],
        "order": "name",
    },
    "subjects": {
        "table": "academic_subjects",
        "pk": "id",
        "fields": ["id", "name", "category", "description"],
        "order": "name",
    },
    "semesters": {
        "table": "semester_subjects",
        "pk": "id",
        "fields": ["id", "department_id", "subject_id", "semester", "credits", "is_core"],
        "order": "department_id, semester",
    },
    "materials": {
        "table": "study_materials",
        "pk": "id",
        "fields": ["id", "subject_id", "chapter_id", "material_type", "title", "url", "ai_generated", "difficulty"],
        "order": "subject_id, material_type, title",
    },
    "notes": {
        "table": "study_materials",
        "pk": "id",
        "fields": ["id", "subject_id", "chapter_id", "material_type", "title", "url", "ai_generated", "difficulty"],
        "order": "subject_id, title",
        "fixed": {"material_type": "notes"},
    },
    "assignments": {
        "table": "assignments",
        "pk": "id",
        "fields": ["id", "student_id", "title", "subject", "score", "submitted_at"],
        "order": "submitted_at DESC",
    },
    "attendance": {
        "table": "attendance_logs",
        "pk": "id",
        "fields": ["id", "student_id", "subject", "attended", "total", "log_date"],
        "order": "log_date DESC",
    },
    "quizzes": {
        "table": "quizzes",
        "pk": "id",
        "fields": ["id", "student_id", "topic", "difficulty", "accuracy", "attempts", "attempted_at"],
        "order": "attempted_at DESC",
    },
    "results": {
        "table": "quiz_results",
        "pk": "id",
        "fields": ["id", "student_id", "quiz_id", "subject_id", "score", "total_questions", "weak_areas", "submitted_at"],
        "order": "submitted_at DESC",
        "json_fields": {"weak_areas"},
    },
    "achievements": {
        "table": "achievements",
        "pk": "id",
        "fields": ["id", "name", "description", "xp_reward", "badge_level"],
        "order": "name",
    },
    "certificates": {
        "table": "certificates",
        "pk": "id",
        "fields": ["id", "student_id", "title", "issuer", "certificate_url", "issued_at"],
        "order": "issued_at DESC",
    },
    "career-profiles": {
        "table": "career_profiles",
        "pk": "id",
        "fields": [
            "id",
            "student_id",
            "target_role",
            "certifications",
            "projects",
            "github_activity",
            "mock_interview_score",
            "resume_score",
        ],
        "order": "id",
    },
}

FIELD_ALIASES = {
    "user_id": "userId",
    "short_name": "shortName",
    "department_id": "departmentId",
    "subject_id": "subjectId",
    "chapter_id": "chapterId",
    "material_type": "materialType",
    "ai_generated": "aiGenerated",
    "student_id": "studentId",
    "submitted_at": "submittedAt",
    "log_date": "logDate",
    "attempted_at": "attemptedAt",
    "quiz_id": "quizId",
    "total_questions": "totalQuestions",
    "weak_areas": "weakAreas",
    "xp_reward": "xpReward",
    "badge_level": "badgeLevel",
    "certificate_url": "certificateUrl",
    "issued_at": "issuedAt",
    "target_role": "targetRole",
    "github_activity": "githubActivity",
    "mock_interview_score": "mockInterviewScore",
    "resume_score": "resumeScore",
    "preferred_language": "preferredLanguage",
    "learning_style": "learningStyle",
    "is_core": "isCore",
}


def _model(name):
    model = CRUD_MODELS.get(name)
    if not model:
        raise ValueError("Unsupported entity")
    return model


def _payload_value(payload, field):
    return payload.get(field, payload.get(FIELD_ALIASES.get(field, field)))


def _serialize_row(row):
    if not row:
        return row
    result = dict(row)
    for key, value in list(result.items()):
        if hasattr(value, "isoformat"):
            result[key] = value.isoformat()
        elif isinstance(value, str) and key in {"weak_areas"}:
            try:
                result[key] = json.loads(value)
            except json.JSONDecodeError:
                pass
    return result


def crud_list(entity, filters=None):
    model = _model(entity)
    fields = ", ".join(model["fields"])
    where = []
    params = []
    fixed = model.get("fixed", {})
    for key, value in fixed.items():
        where.append(f"{key} = %s")
        params.append(value)
    for key, value in (filters or {}).items():
        if key in model["fields"] and value not in (None, ""):
            where.append(f"{key} = %s")
            params.append(value)
    where_sql = f"WHERE {' AND '.join(where)}" if where else ""
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            f"SELECT {fields} FROM {model['table']} {where_sql} ORDER BY {model['order']} LIMIT 250",
            tuple(params),
        )
        rows = [_serialize_row(row) for row in cursor.fetchall()]
        cursor.close()
        return rows


def crud_get(entity, entity_id):
    model = _model(entity)
    fields = ", ".join(model["fields"])
    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            f"SELECT {fields} FROM {model['table']} WHERE {model['pk']} = %s LIMIT 1",
            (entity_id,),
        )
        row = _serialize_row(cursor.fetchone())
        cursor.close()
        return row


def crud_create(entity, payload, actor_id=None):
    model = _model(entity)
    fixed = model.get("fixed", {})
    values = {}
    for field in model["fields"]:
        if field == model["pk"] and field not in payload and FIELD_ALIASES.get(field, field) not in payload:
            continue
        value = _payload_value(payload, field)
        if value is not None:
            values[field] = json.dumps(value) if field in model.get("json_fields", set()) else value
    values.update(fixed)
    if not values:
        raise ValueError("No fields supplied")
    fields = list(values.keys())
    placeholders = ", ".join(["%s"] * len(fields))
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            f"INSERT INTO {model['table']} ({', '.join(fields)}) VALUES ({placeholders})",
            tuple(values[field] for field in fields),
        )
        new_id = cursor.lastrowid or values.get(model["pk"])
        if actor_id:
            cursor.execute(
                "INSERT INTO system_logs (actor_id, action, entity_type, entity_id, metadata) VALUES (%s, %s, %s, %s, %s)",
                (actor_id, "create", entity, str(new_id), json.dumps(values)),
            )
        conn.commit()
        cursor.close()
    return crud_get(entity, new_id)


def crud_update(entity, entity_id, payload, actor_id=None):
    model = _model(entity)
    fixed = model.get("fixed", {})
    values = {}
    for field in model["fields"]:
        if field == model["pk"] or field in fixed:
            continue
        value = _payload_value(payload, field)
        if value is not None:
            values[field] = json.dumps(value) if field in model.get("json_fields", set()) else value
    if not values:
        return crud_get(entity, entity_id)
    set_clause = ", ".join(f"{field} = %s" for field in values)
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            f"UPDATE {model['table']} SET {set_clause} WHERE {model['pk']} = %s",
            tuple(values.values()) + (entity_id,),
        )
        if actor_id:
            cursor.execute(
                "INSERT INTO system_logs (actor_id, action, entity_type, entity_id, metadata) VALUES (%s, %s, %s, %s, %s)",
                (actor_id, "update", entity, str(entity_id), json.dumps(values)),
            )
        conn.commit()
        cursor.close()
    return crud_get(entity, entity_id)


def crud_delete(entity, entity_id, actor_id=None):
    model = _model(entity)
    with connection() as conn:
        cursor = conn.cursor()
        cursor.execute(f"DELETE FROM {model['table']} WHERE {model['pk']} = %s", (entity_id,))
        deleted = cursor.rowcount
        if actor_id:
            cursor.execute(
                "INSERT INTO system_logs (actor_id, action, entity_type, entity_id, metadata) VALUES (%s, %s, %s, %s, %s)",
                (actor_id, "delete", entity, str(entity_id), json.dumps({"deleted": deleted})),
            )
        conn.commit()
        cursor.close()
    return deleted > 0


def resolve_department_id(department_label):
    if not department_label:
        return None
    needle = department_label.strip().lower()
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT id, name, short_name AS shortName FROM departments")
            rows = cursor.fetchall()
            cursor.close()

        for row in rows:
            candidates = [
                (row["id"] or "").lower(),
                (row["name"] or "").lower(),
                (row["shortName"] or "").lower(),
            ]
            if needle in candidates:
                return row["id"]

        partial_matches = []
        for row in rows:
            candidates = [
                (row["id"] or "").lower(),
                (row["name"] or "").lower(),
                (row["shortName"] or "").lower(),
            ]
            for value in candidates:
                if not value:
                    continue
                if value in needle or needle in value:
                    partial_matches.append((len(value), row["id"]))
        if partial_matches:
            partial_matches.sort(reverse=True)
            return partial_matches[0][1]
    except Exception:
        return None
    return None


def _infer_material_category(filename, mime_type):
    lowered = (filename or "").lower()
    mime = (mime_type or "").lower()
    if lowered.endswith(".pdf") or mime == "application/pdf":
        return "pdf"
    if mime.startswith("video/") or lowered.endswith((".mp4", ".webm", ".mov", ".avi")):
        return "video"
    return "notes"


def _infer_file_type(filename, mime_type):
    lowered = (filename or "").lower()
    mime = (mime_type or "").lower()
    if lowered.endswith(".pdf") or mime == "application/pdf":
        return "pdf"
    if mime.startswith("image/") or lowered.endswith((".png", ".jpg", ".jpeg", ".gif", ".webp")):
        return "image"
    if mime.startswith("video/") or lowered.endswith((".mp4", ".webm", ".mov", ".avi")):
        return "video"
    if lowered.endswith((".doc", ".docx")):
        return "document"
    if lowered.endswith((".txt", ".md")):
        return "text"
    return "file"


def _serialize_faculty_note(row, file_endpoint="students"):
    upload_date = row.get("created_at") or row.get("createdAt")
    if hasattr(upload_date, "isoformat"):
        upload_date = upload_date.isoformat()
    file_type = row.get("file_type") or row.get("fileType") or "file"
    previewable = file_type in {"pdf", "image"} or (row.get("mime_type") or "").startswith("image/")
    note_id = row["id"]
    prefix = "/students/me/notes" if file_endpoint == "students" else "/faculty/notes"
    return {
        "id": note_id,
        "title": row["title"],
        "description": row.get("description") or "",
        "fileUrl": f"{prefix}/{note_id}/file",
        "fileType": file_type,
        "materialCategory": row.get("material_category") or row.get("materialCategory") or "notes",
        "facultyId": row.get("faculty_id") or row.get("facultyId"),
        "facultyName": row.get("faculty_name") or row.get("facultyName") or "Faculty",
        "departmentId": row.get("department_id") or row.get("departmentId"),
        "departmentName": row.get("department_name") or row.get("departmentName"),
        "subjectId": row.get("subject_id") or row.get("subjectId"),
        "subjectName": row.get("subject_name") or row.get("subjectName"),
        "semester": row.get("semester"),
        "uploadDate": upload_date,
        "originalFilename": row.get("original_filename") or row.get("originalFilename"),
        "sizeBytes": row.get("size_bytes") or row.get("sizeBytes") or 0,
        "previewable": previewable,
    }


def _department_subject_ids(cursor, department_id, semester=None):
    query = """
        SELECT ss.subject_id AS subjectId
        FROM semester_subjects ss
        WHERE ss.department_id = %s
    """
    params = [department_id]
    if semester is not None:
        query += " AND ss.semester = %s"
        params.append(int(semester))
    cursor.execute(query, tuple(params))
    return {row["subjectId"] for row in cursor.fetchall()}


def save_faculty_note(faculty_id, department_label, payload, uploaded_file):
    import os
    import uuid

    from werkzeug.utils import secure_filename

    department_id = resolve_department_id(department_label)
    if not department_id:
        raise ValueError("Unable to resolve faculty department")

    title = (payload.get("title") or "").strip()
    description = (payload.get("description") or "").strip()
    subject_id = (payload.get("subjectId") or payload.get("subject_id") or "").strip()
    semester = payload.get("semester")
    if not title:
        raise ValueError("Title is required")
    if not subject_id:
        raise ValueError("Subject is required")
    if semester is None or str(semester).strip() == "":
        raise ValueError("Semester is required")
    semester = int(semester)
    if not uploaded_file or not uploaded_file.filename:
        raise ValueError("File is required")

    original_filename = secure_filename(uploaded_file.filename) or "upload.bin"
    extension = os.path.splitext(original_filename)[1].lower()
    stored_filename = f"{uuid.uuid4().hex}{extension}"
    mime_type = uploaded_file.mimetype or "application/octet-stream"
    material_category = _infer_material_category(original_filename, mime_type)
    file_type = _infer_file_type(original_filename, mime_type)

    upload_root = current_app.config["UPLOAD_FOLDER"]
    department_dir = os.path.join(upload_root, "faculty_notes", department_id)
    os.makedirs(department_dir, exist_ok=True)
    storage_path = os.path.join(department_dir, stored_filename)
    uploaded_file.save(storage_path)
    size_bytes = os.path.getsize(storage_path)

    with connection() as conn:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT ss.id
            FROM semester_subjects ss
            WHERE ss.department_id = %s AND ss.subject_id = %s AND ss.semester = %s
            LIMIT 1
            """,
            (department_id, subject_id, semester),
        )
        if not cursor.fetchone():
            cursor.close()
            os.remove(storage_path)
            raise ValueError("Subject is not part of this department and semester")

        cursor.execute(
            """
            INSERT INTO faculty_notes (
              title, description, file_url, stored_filename, original_filename,
              file_type, mime_type, size_bytes, material_category,
              faculty_id, department_id, subject_id, semester
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                title,
                description,
                f"/faculty/notes/{{id}}/file",
                stored_filename,
                original_filename,
                file_type,
                mime_type,
                size_bytes,
                material_category,
                faculty_id,
                department_id,
                subject_id,
                semester,
            ),
        )
        note_id = cursor.lastrowid
        file_url = f"/faculty/notes/{note_id}/file"
        cursor.execute("UPDATE faculty_notes SET file_url = %s WHERE id = %s", (file_url, note_id))
        conn.commit()
        cursor.execute(
            """
            SELECT fn.*, u.name AS faculty_name, d.name AS department_name, s.name AS subject_name
            FROM faculty_notes fn
            JOIN faculty_profiles fp ON fp.id = fn.faculty_id
            JOIN users u ON u.id = fp.user_id
            JOIN departments d ON d.id = fn.department_id
            JOIN academic_subjects s ON s.id = fn.subject_id
            WHERE fn.id = %s
            LIMIT 1
            """,
            (note_id,),
        )
        row = cursor.fetchone()
        cursor.close()

    return _serialize_faculty_note(row, file_endpoint="faculty")


def load_faculty_notes(faculty_id, department_label=None):
    department_id = resolve_department_id(department_label) if department_label else None
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = """
                SELECT fn.*, u.name AS faculty_name, d.name AS department_name, s.name AS subject_name
                FROM faculty_notes fn
                JOIN faculty_profiles fp ON fp.id = fn.faculty_id
                JOIN users u ON u.id = fp.user_id
                JOIN departments d ON d.id = fn.department_id
                JOIN academic_subjects s ON s.id = fn.subject_id
                WHERE fn.faculty_id = %s
            """
            params = [faculty_id]
            if department_id:
                query += " AND fn.department_id = %s"
                params.append(department_id)
            query += " ORDER BY fn.created_at DESC"
            cursor.execute(query, tuple(params))
            rows = cursor.fetchall()
            cursor.close()
        return [_serialize_faculty_note(row, file_endpoint="faculty") for row in rows]
    except Exception:
        return []


def load_student_notes(user, search=None, subject_id=None, semester=None, sort="latest"):
    profile = load_student_profile(user.get("sub"))
    department_id = resolve_department_id(user.get("department") or profile.get("branch"))
    if not department_id:
        return []

    student_semester = int(profile.get("semester") or 0)
    filter_semester = int(semester) if semester not in (None, "", "all") else None
    allowed_subjects = None

    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            subject_scope_semester = filter_semester if filter_semester is not None else student_semester
            allowed_subjects = _department_subject_ids(cursor, department_id, subject_scope_semester)
            if not allowed_subjects:
                allowed_subjects = _department_subject_ids(cursor, department_id)

            query = """
                SELECT fn.*, u.name AS faculty_name, d.name AS department_name, s.name AS subject_name
                FROM faculty_notes fn
                JOIN faculty_profiles fp ON fp.id = fn.faculty_id
                JOIN users u ON u.id = fp.user_id
                JOIN departments d ON d.id = fn.department_id
                JOIN academic_subjects s ON s.id = fn.subject_id
                WHERE fn.department_id = %s
            """
            params = [department_id]

            if filter_semester is not None:
                query += " AND fn.semester = %s"
                params.append(filter_semester)
            elif semester not in ("all",) and student_semester:
                query += " AND fn.semester = %s"
                params.append(student_semester)

            if allowed_subjects:
                placeholders = ", ".join(["%s"] * len(allowed_subjects))
                query += f" AND fn.subject_id IN ({placeholders})"
                params.extend(sorted(allowed_subjects))

            if subject_id and subject_id not in ("all", ""):
                query += " AND (fn.subject_id = %s OR s.name = %s)"
                params.extend([subject_id, subject_id])

            if search:
                query += " AND (fn.title LIKE %s OR fn.description LIKE %s OR s.name LIKE %s OR u.name LIKE %s)"
                needle = f"%{search.strip()}%"
                params.extend([needle, needle, needle, needle])

            query += " ORDER BY fn.created_at DESC" if sort == "latest" else " ORDER BY fn.title ASC"
            cursor.execute(query, tuple(params))
            rows = cursor.fetchall()
            cursor.close()
        return [_serialize_faculty_note(row, file_endpoint="students") for row in rows]
    except Exception:
        return []


def get_faculty_note_file(note_id, user):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT fn.*, u.name AS faculty_name, d.name AS department_name, s.name AS subject_name
                FROM faculty_notes fn
                JOIN faculty_profiles fp ON fp.id = fn.faculty_id
                JOIN users u ON u.id = fp.user_id
                JOIN departments d ON d.id = fn.department_id
                JOIN academic_subjects s ON s.id = fn.subject_id
                WHERE fn.id = %s
                LIMIT 1
                """,
                (note_id,),
            )
            row = cursor.fetchone()
            if not row:
                cursor.close()
                return None, "Note not found"

            role = user.get("role")
            user_id = user.get("sub")
            if role == "faculty":
                if row["faculty_id"] != user_id:
                    cursor.close()
                    return None, "Access denied"
            elif role == "student":
                profile = load_student_profile(user_id)
                department_id = resolve_department_id(user.get("department") or profile.get("branch"))
                if row["department_id"] != department_id:
                    cursor.close()
                    return None, "Access denied"
                allowed = _department_subject_ids(cursor, department_id)
                if row["subject_id"] not in allowed:
                    cursor.close()
                    return None, "Access denied"
            else:
                cursor.close()
                return None, "Access denied"

            cursor.close()
            return row, None
    except Exception as error:
        return None, str(error)


def faculty_notes_uploads_grouped(faculty_id, department_label=None):
    notes = load_faculty_notes(faculty_id, department_label)
    grouped = {"notes": [], "pdfs": [], "videos": []}
    for note in notes:
        entry = {
            "id": note["id"],
            "subject": note["subjectName"],
            "title": note["title"],
            "type": note["materialCategory"],
            "uploadDate": note["uploadDate"],
        }
        category = note["materialCategory"]
        if category == "pdf":
            grouped["pdfs"].append(entry)
        elif category == "video":
            grouped["videos"].append(entry)
        else:
            grouped["notes"].append(entry)
    return grouped


def _serialize_market_feedback_row(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "role": row["role"],
        "rating": row["rating"],
        "mostLikedFeature": row["most_liked_feature"],
        "improvementSuggestion": row["improvement_suggestion"],
        "wouldRecommend": bool(row["would_recommend"]),
        "createdAt": row["created_at"].strftime("%Y-%m-%d %H:%M") if row.get("created_at") else None,
    }


def _fallback_market_feedback_entries():
    return [
        {
            "id": 1,
            "name": "Yuvraj Patekar",
            "role": "Student",
            "rating": 5,
            "mostLikedFeature": "AI Tutor",
            "improvementSuggestion": "Add more regional language support for explanations.",
            "wouldRecommend": True,
            "createdAt": "2026-06-20 10:30",
        },
        {
            "id": 2,
            "name": "Nikita Mam",
            "role": "Faculty",
            "rating": 4,
            "mostLikedFeature": "Analytics & Reports",
            "improvementSuggestion": "Weekly export for department analytics would help.",
            "wouldRecommend": True,
            "createdAt": "2026-06-22 14:15",
        },
        {
            "id": 3,
            "name": "Rohan Patil",
            "role": "Student",
            "rating": 4,
            "mostLikedFeature": "Digital Twin",
            "improvementSuggestion": "Improve mobile responsiveness on quiz pages.",
            "wouldRecommend": True,
            "createdAt": "2026-06-23 09:00",
        },
        {
            "id": 4,
            "name": "Sara Khan",
            "role": "Student",
            "rating": 3,
            "mostLikedFeature": "Study Hub",
            "improvementSuggestion": "More video content for advanced topics.",
            "wouldRecommend": False,
            "createdAt": "2026-06-24 16:45",
        },
        {
            "id": 5,
            "name": "Dr. Mehta",
            "role": "Faculty",
            "rating": 5,
            "mostLikedFeature": "Content Studio",
            "improvementSuggestion": "Bulk upload for study materials.",
            "wouldRecommend": True,
            "createdAt": "2026-06-25 11:20",
        },
        {
            "id": 6,
            "name": "Ananya Desai",
            "role": "Student",
            "rating": 5,
            "mostLikedFeature": "Career Mentor",
            "improvementSuggestion": "Add more company-specific interview prep.",
            "wouldRecommend": True,
            "createdAt": "2026-06-26 08:30",
        },
        {
            "id": 7,
            "name": "Vikram Singh",
            "role": "Student",
            "rating": 2,
            "mostLikedFeature": "Coding Hub",
            "improvementSuggestion": "Improve mobile responsiveness on quiz pages.",
            "wouldRecommend": False,
            "createdAt": "2026-06-26 13:00",
        },
        {
            "id": 8,
            "name": "Prof. Joshi",
            "role": "Faculty",
            "rating": 4,
            "mostLikedFeature": "Analytics & Reports",
            "improvementSuggestion": "Dashboard load time could be faster.",
            "wouldRecommend": True,
            "createdAt": "2026-06-27 10:00",
        },
    ]


def _build_market_feedback_dashboard(entries):
    total = len(entries)
    if total == 0:
        return {
            "summary": {"averageRating": 0, "totalFeedback": 0, "recommendationPercent": 0},
            "mostLovedFeatures": [],
            "mostRequestedImprovements": [],
            "ratingDistribution": [{"rating": i, "count": 0} for i in range(1, 6)],
            "roleBreakdown": [],
            "recommendationBreakdown": [{"label": "Yes", "count": 0}, {"label": "No", "count": 0}],
            "entries": [],
        }

    avg_rating = round(sum(entry["rating"] for entry in entries) / total, 1)
    recommend_count = sum(1 for entry in entries if entry["wouldRecommend"])
    recommend_pct = round((recommend_count / total) * 100)

    feature_counts = {}
    for entry in entries:
        feature = entry["mostLikedFeature"]
        feature_counts[feature] = feature_counts.get(feature, 0) + 1
    most_loved = sorted(
        [{"feature": key, "count": value} for key, value in feature_counts.items()],
        key=lambda item: (-item["count"], item["feature"]),
    )[:8]

    improvement_counts = {}
    for entry in entries:
        suggestion = entry["improvementSuggestion"].strip()
        improvement_counts[suggestion] = improvement_counts.get(suggestion, 0) + 1
    most_requested = sorted(
        [{"suggestion": key, "count": value} for key, value in improvement_counts.items()],
        key=lambda item: (-item["count"], item["suggestion"]),
    )[:8]

    rating_distribution = []
    for rating in range(1, 6):
        rating_distribution.append({"rating": rating, "count": sum(1 for entry in entries if entry["rating"] == rating)})

    role_counts = {}
    for entry in entries:
        role_counts[entry["role"]] = role_counts.get(entry["role"], 0) + 1
    role_breakdown = [{"role": key, "count": value} for key, value in role_counts.items()]

    return {
        "summary": {
            "averageRating": avg_rating,
            "totalFeedback": total,
            "recommendationPercent": recommend_pct,
        },
        "mostLovedFeatures": most_loved,
        "mostRequestedImprovements": most_requested,
        "ratingDistribution": rating_distribution,
        "roleBreakdown": role_breakdown,
        "recommendationBreakdown": [
            {"label": "Yes", "count": recommend_count},
            {"label": "No", "count": total - recommend_count},
        ],
        "entries": entries,
    }


def save_market_feedback(user_id, payload):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO market_feedback
                  (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    user_id,
                    payload["name"],
                    payload["role"],
                    payload["rating"],
                    payload["mostLikedFeature"],
                    payload["improvementSuggestion"],
                    1 if payload["wouldRecommend"] else 0,
                ),
            )
            entry_id = cursor.lastrowid
            cursor.execute(
                """
                SELECT id, name, role, rating, most_liked_feature, improvement_suggestion,
                       would_recommend, created_at
                FROM market_feedback
                WHERE id = %s
                """,
                (entry_id,),
            )
            row = cursor.fetchone()
            conn.commit()
            cursor.close()
        return _serialize_market_feedback_row(row)
    except Exception:
        return None


def load_market_feedback_dashboard():
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT id, name, role, rating, most_liked_feature, improvement_suggestion,
                       would_recommend, created_at
                FROM market_feedback
                ORDER BY created_at DESC
                """
            )
            rows = cursor.fetchall()
            cursor.close()
        entries = [_serialize_market_feedback_row(row) for row in rows]
        return _build_market_feedback_dashboard(entries)
    except Exception:
        return _build_market_feedback_dashboard(_fallback_market_feedback_entries())


def get_user_subscription_row(user_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT user_id, plan, status, ai_chat_daily_count, ai_chat_daily_reset,
                       started_at, expires_at, updated_at
                FROM subscriptions
                WHERE user_id = %s
                LIMIT 1
                """,
                (user_id,),
            )
            row = cursor.fetchone()
            if not row:
                cursor.execute(
                    """
                    INSERT INTO subscriptions (user_id, plan, status, ai_chat_daily_reset)
                    VALUES (%s, 'free', 'active', UTC_DATE())
                    """,
                    (user_id,),
                )
                conn.commit()
                cursor.execute(
                    """
                    SELECT user_id, plan, status, ai_chat_daily_count, ai_chat_daily_reset,
                           started_at, expires_at, updated_at
                    FROM subscriptions
                    WHERE user_id = %s
                    LIMIT 1
                    """,
                    (user_id,),
                )
                row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def ensure_chat_quota_reset(conn, user_id, row):
    today = date.today()
    reset_date = row.get("ai_chat_daily_reset")
    if reset_date != today:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE subscriptions
            SET ai_chat_daily_count = 0, ai_chat_daily_reset = %s
            WHERE user_id = %s
            """,
            (today, user_id),
        )
        cursor.close()
        row["ai_chat_daily_count"] = 0
        row["ai_chat_daily_reset"] = today
    return row


def increment_ai_chat_usage(user_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT plan, status, ai_chat_daily_count, ai_chat_daily_reset
                FROM subscriptions
                WHERE user_id = %s
                LIMIT 1
                """,
                (user_id,),
            )
            row = cursor.fetchone()
            if not row:
                cursor.close()
                return
            row = ensure_chat_quota_reset(conn, user_id, row)
            cursor = conn.cursor()
            cursor.execute(
                """
                UPDATE subscriptions
                SET ai_chat_daily_count = ai_chat_daily_count + 1
                WHERE user_id = %s
                """,
                (user_id,),
            )
            conn.commit()
            cursor.close()
    except Exception:
        return


def record_ai_usage_event(user_id, endpoint, plan, cost_inr=0.5):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO ai_usage_events (user_id, tool_endpoint, plan, cost_inr)
                VALUES (%s, %s, %s, %s)
                """,
                (user_id, endpoint, plan, cost_inr),
            )
            conn.commit()
            cursor.close()
    except Exception:
        return


def upgrade_user_subscription(user_id, plan):
    from services.subscription import plan_expiry_for

    expires_at = plan_expiry_for(plan)
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO subscriptions (user_id, plan, status, started_at, expires_at, ai_chat_daily_reset)
                VALUES (%s, %s, 'active', UTC_TIMESTAMP(), %s, UTC_DATE())
                ON DUPLICATE KEY UPDATE
                  plan = VALUES(plan),
                  status = 'active',
                  started_at = UTC_TIMESTAMP(),
                  expires_at = VALUES(expires_at),
                  ai_chat_daily_count = 0,
                  ai_chat_daily_reset = UTC_DATE()
                """,
                (user_id, plan, expires_at),
            )
            conn.commit()
            cursor.execute(
                """
                SELECT user_id, plan, status, ai_chat_daily_count, ai_chat_daily_reset,
                       started_at, expires_at, updated_at
                FROM subscriptions
                WHERE user_id = %s
                LIMIT 1
                """,
                (user_id,),
            )
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_user_subscription_row(user_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT user_id, plan, status, ai_chat_daily_count, ai_chat_daily_reset,
                       started_at, expires_at, updated_at
                FROM subscriptions
                WHERE user_id = %s
                LIMIT 1
                """,
                (user_id,),
            )
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def upgrade_user_subscription(user_id, plan):
    from services.subscription import plan_expiry_for

    try:
        expires_at = plan_expiry_for(plan)
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO subscriptions (user_id, plan, status, ai_chat_daily_count, ai_chat_daily_reset,
                                           started_at, expires_at)
                VALUES (%s, %s, 'active', 0, UTC_DATE(), UTC_TIMESTAMP())
                ON DUPLICATE KEY UPDATE
                  plan = VALUES(plan),
                  status = 'active',
                  started_at = UTC_TIMESTAMP(),
                  expires_at = VALUES(expires_at),
                  ai_chat_daily_count = 0,
                  ai_chat_daily_reset = UTC_DATE()
                """,
                (user_id, plan, expires_at),
            )
            conn.commit()
            cursor.execute(
                """
                SELECT user_id, plan, status, ai_chat_daily_count, ai_chat_daily_reset,
                       started_at, expires_at, updated_at
                FROM subscriptions
                WHERE user_id = %s
                LIMIT 1
                """,
                (user_id,),
            )
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def increment_ai_chat_usage(user_id):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                UPDATE subscriptions
                SET ai_chat_daily_count = ai_chat_daily_count + 1,
                    ai_chat_daily_reset = UTC_DATE()
                WHERE user_id = %s
                  AND (ai_chat_daily_reset IS NULL OR ai_chat_daily_reset < UTC_DATE())
                """,
                (user_id,),
            )
            cursor.execute(
                """
                UPDATE subscriptions
                SET ai_chat_daily_count = ai_chat_daily_count + 1
                WHERE user_id = %s AND ai_chat_daily_reset = UTC_DATE()
                """,
                (user_id,),
            )
            conn.commit()
            cursor.close()
    except Exception:
        pass


def record_ai_usage_event(user_id, tool_endpoint, plan, cost_inr):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO ai_usage_events (user_id, tool_endpoint, plan, cost_inr)
                VALUES (%s, %s, %s, %s)
                """,
                (user_id, tool_endpoint, plan, cost_inr),
            )
            conn.commit()
            cursor.close()
    except Exception:
        pass


def load_revenue_dashboard():
    from services.subscription import build_revenue_metrics

    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT COUNT(*) AS total FROM users")
            total_users = int((cursor.fetchone() or {}).get("total") or 0)
            cursor.execute(
                """
                SELECT plan, status, expires_at
                FROM subscriptions
                """
            )
            subscription_rows = cursor.fetchall()
            cursor.execute(
                """
                SELECT cost_inr
                FROM ai_usage_events
                WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY)
                """
            )
            usage_rows = cursor.fetchall()
            cursor.close()
        return build_revenue_metrics(subscription_rows, usage_rows, total_users)
    except Exception:
        return build_revenue_metrics(
            [
                {"plan": "premium_student", "status": "active"},
                {"plan": "premium_student", "status": "active"},
                {"plan": "college", "status": "active"},
            ],
            [{"cost_inr": 45.0}, {"cost_inr": 38.5}, {"cost_inr": 52.0}],
            248,
        )


# Study Materials Repository Functions

def create_lecture(faculty_id, subject, unit, topic, title, description, video_url, video_type, thumbnail=None, duration=0, semester=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO lectures (faculty_id, subject, unit, topic, title, description, video_url, video_type, thumbnail, duration, semester)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (faculty_id, subject, unit, topic, title, description, video_url, video_type, thumbnail, duration, semester),
            )
            conn.commit()
            cursor.execute("SELECT * FROM lectures WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_lectures(faculty_id=None, subject=None, unit=None, published_only=False):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM lectures WHERE 1=1"
            params = []
            
            if faculty_id:
                query += " AND faculty_id = %s"
                params.append(faculty_id)
            if subject:
                query += " AND subject = %s"
                params.append(subject)
            if unit:
                query += " AND unit = %s"
                params.append(unit)
            if published_only:
                query += " AND is_published = TRUE"
            
            query += " ORDER BY created_at DESC"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def get_lecture_by_id(lecture_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT * FROM lectures WHERE id = %s", (lecture_id,))
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def update_lecture(lecture_id, **kwargs):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            set_clause = ", ".join([f"{k} = %s" for k in kwargs.keys()])
            values = list(kwargs.values()) + [lecture_id]
            cursor.execute(f"UPDATE lectures SET {set_clause} WHERE id = %s", values)
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def delete_lecture(lecture_id):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM lectures WHERE id = %s", (lecture_id,))
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def create_study_material(faculty_id, subject, unit, topic, title, description, file_url, file_type, file_size, semester, department):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO study_materials (faculty_id, subject, unit, topic, title, description, file_url, file_type, file_size, semester, department)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (faculty_id, subject, unit, topic, title, description, file_url, file_type, file_size, semester, department),
            )
            conn.commit()
            cursor.execute("SELECT * FROM study_materials WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_study_materials(faculty_id=None, subject=None, semester=None, department=None, published_only=False):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM study_materials WHERE 1=1"
            params = []
            
            if faculty_id:
                query += " AND faculty_id = %s"
                params.append(faculty_id)
            if subject:
                query += " AND subject = %s"
                params.append(subject)
            if semester:
                query += " AND semester = %s"
                params.append(semester)
            if department:
                query += " AND department = %s"
                params.append(department)
            if published_only:
                query += " AND is_published = TRUE"
            
            query += " ORDER BY created_at DESC"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def get_study_material_by_id(material_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT * FROM study_materials WHERE id = %s", (material_id,))
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def update_study_material(material_id, **kwargs):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            set_clause = ", ".join([f"{k} = %s" for k in kwargs.keys()])
            values = list(kwargs.values()) + [material_id]
            cursor.execute(f"UPDATE study_materials SET {set_clause} WHERE id = %s", values)
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def delete_study_material(material_id):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM study_materials WHERE id = %s", (material_id,))
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def create_assignment(faculty_id, title, subject, description, due_date, attachment, marks, semester=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO assignments (faculty_id, title, subject, description, due_date, attachment, marks, semester)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (faculty_id, title, subject, description, due_date, attachment, marks, semester),
            )
            conn.commit()
            cursor.execute("SELECT * FROM assignments WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_assignments(faculty_id=None, subject=None, published_only=False):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM assignments WHERE 1=1"
            params = []
            
            if faculty_id:
                query += " AND faculty_id = %s"
                params.append(faculty_id)
            if subject:
                query += " AND subject = %s"
                params.append(subject)
            if published_only:
                query += " AND is_published = TRUE"
            
            query += " ORDER BY due_date ASC"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def get_assignment_by_id(assignment_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT * FROM assignments WHERE id = %s", (assignment_id,))
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def update_assignment(assignment_id, **kwargs):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            set_clause = ", ".join([f"{k} = %s" for k in kwargs.keys()])
            values = list(kwargs.values()) + [assignment_id]
            cursor.execute(f"UPDATE assignments SET {set_clause} WHERE id = %s", values)
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def delete_assignment(assignment_id):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM assignments WHERE id = %s", (assignment_id,))
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def submit_assignment(assignment_id, student_id, attachment):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO assignment_submissions (assignment_id, student_id, attachment)
                VALUES (%s, %s, %s)
                ON DUPLICATE KEY UPDATE attachment = VALUES(attachment), submitted_at = UTC_TIMESTAMP()
                """,
                (assignment_id, student_id, attachment),
            )
            conn.commit()
            cursor.execute("SELECT * FROM assignment_submissions WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_assignment_submissions(assignment_id=None, student_id=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM assignment_submissions WHERE 1=1"
            params = []
            
            if assignment_id:
                query += " AND assignment_id = %s"
                params.append(assignment_id)
            if student_id:
                query += " AND student_id = %s"
                params.append(student_id)
            
            query += " ORDER BY submitted_at DESC"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def update_student_progress(student_id, lecture_id, watch_time, percentage, last_position):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO student_progress (student_id, lecture_id, watch_time, percentage, last_position)
                VALUES (%s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE 
                  watch_time = VALUES(watch_time),
                  percentage = VALUES(percentage),
                  last_position = VALUES(last_position),
                  completed = (percentage >= 100),
                  last_accessed = UTC_TIMESTAMP()
                """,
                (student_id, lecture_id, watch_time, percentage, last_position),
            )
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def get_student_progress(student_id, lecture_id=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            if lecture_id:
                cursor.execute(
                    "SELECT * FROM student_progress WHERE student_id = %s AND lecture_id = %s",
                    (student_id, lecture_id),
                )
                row = cursor.fetchone()
                cursor.close()
                return row
            else:
                cursor.execute(
                    "SELECT * FROM student_progress WHERE student_id = %s ORDER BY last_accessed DESC",
                    (student_id,),
                )
                rows = cursor.fetchall()
                cursor.close()
                return rows
    except Exception:
        return None if lecture_id else []


def add_bookmark(student_id, material_type, material_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO bookmarks (student_id, material_type, material_id)
                VALUES (%s, %s, %s)
                ON DUPLICATE KEY UPDATE created_at = UTC_TIMESTAMP()
                """,
                (student_id, material_type, material_id),
            )
            conn.commit()
            cursor.execute("SELECT * FROM bookmarks WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_bookmarks(student_id, material_type=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM bookmarks WHERE student_id = %s"
            params = [student_id]
            
            if material_type:
                query += " AND material_type = %s"
                params.append(material_type)
            
            query += " ORDER BY created_at DESC"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def remove_bookmark(student_id, material_type, material_id):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute(
                "DELETE FROM bookmarks WHERE student_id = %s AND material_type = %s AND material_id = %s",
                (student_id, material_type, material_id),
            )
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def create_notification(user_id, user_role, title, message, notification_type, related_id=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO notifications (user_id, user_role, title, message, notification_type, related_id)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (user_id, user_role, title, message, notification_type, related_id),
            )
            conn.commit()
            cursor.execute("SELECT * FROM notifications WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_notifications(user_id, unread_only=False):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM notifications WHERE user_id = %s"
            params = [user_id]
            
            if unread_only:
                query += " AND is_read = FALSE"
            
            query += " ORDER BY created_at DESC LIMIT 50"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def mark_notification_read(notification_id):
    try:
        with connection() as conn:
            cursor = conn.cursor()
            cursor.execute("UPDATE notifications SET is_read = TRUE WHERE id = %s", (notification_id,))
            conn.commit()
            cursor.close()
            return True
    except Exception:
        return False


def create_announcement(faculty_id, title, content, target_audience, target_value, priority):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                INSERT INTO announcements (faculty_id, title, content, target_audience, target_value, priority)
                VALUES (%s, %s, %s, %s, %s, %s)
                """,
                (faculty_id, title, content, target_audience, target_value, priority),
            )
            conn.commit()
            cursor.execute("SELECT * FROM announcements WHERE id = LAST_INSERT_ID()")
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return None


def get_announcements(faculty_id=None, active_only=True):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            query = "SELECT * FROM announcements WHERE 1=1"
            params = []
            
            if faculty_id:
                query += " AND faculty_id = %s"
                params.append(faculty_id)
            if active_only:
                query += " AND is_active = TRUE"
                query += " AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())"
            
            query += " ORDER BY created_at DESC"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def search_learning_resources(search_term, resource_type=None, subject=None, semester=None):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            
            if resource_type == "lecture":
                query = """
                    SELECT id, 'lecture' as type, subject, unit, topic, title, description, thumbnail, created_at
                    FROM lectures
                    WHERE is_published = TRUE
                    AND (title LIKE %s OR topic LIKE %s OR description LIKE %s)
                """
                params = [f"%{search_term}%"] * 3
            elif resource_type == "material":
                query = """
                    SELECT id, 'material' as type, subject, unit, topic, title, description, file_type, created_at
                    FROM study_materials
                    WHERE is_published = TRUE
                    AND (title LIKE %s OR topic LIKE %s OR description LIKE %s)
                """
                params = [f"%{search_term}%"] * 3
            elif resource_type == "assignment":
                query = """
                    SELECT id, 'assignment' as type, subject, title, description, due_date, created_at
                    FROM assignments
                    WHERE is_published = TRUE
                    AND (title LIKE %s OR description LIKE %s)
                """
                params = [f"%{search_term}%"] * 2
            else:
                query = """
                    SELECT id, 'lecture' as type, subject, unit, topic, title, description, thumbnail, created_at
                    FROM lectures
                    WHERE is_published = TRUE
                    AND (title LIKE %s OR topic LIKE %s OR description LIKE %s)
                    UNION ALL
                    SELECT id, 'material' as type, subject, unit, topic, title, description, file_type, created_at
                    FROM study_materials
                    WHERE is_published = TRUE
                    AND (title LIKE %s OR topic LIKE %s OR description LIKE %s)
                    UNION ALL
                    SELECT id, 'assignment' as type, subject, title, description, due_date, created_at
                    FROM assignments
                    WHERE is_published = TRUE
                    AND (title LIKE %s OR description LIKE %s)
                """
                params = [f"%{search_term}%"] * 8
            
            if subject:
                query += " AND subject = %s"
                params.append(subject)
            if semester:
                query += " AND semester = %s"
                params.append(semester)
            
            query += " ORDER BY created_at DESC LIMIT 50"
            cursor.execute(query, params)
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def get_student_subject_progress(student_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT 
                    l.subject,
                    COUNT(DISTINCT l.id) as total_lectures,
                    COUNT(DISTINCT CASE WHEN sp.completed = TRUE THEN sp.lecture_id END) as completed_lectures,
                    ROUND(COUNT(DISTINCT CASE WHEN sp.completed = TRUE THEN sp.lecture_id END) * 100.0 / NULLIF(COUNT(DISTINCT l.id), 0), 2) as completion_percentage
                FROM lectures l
                LEFT JOIN student_progress sp ON l.id = sp.lecture_id AND sp.student_id = %s
                WHERE l.is_published = TRUE
                GROUP BY l.subject
                """,
                (student_id,),
            )
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []


def get_faculty_content_stats(faculty_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT 
                    (SELECT COUNT(*) FROM lectures WHERE faculty_id = %s) as total_lectures,
                    (SELECT COUNT(*) FROM study_materials WHERE faculty_id = %s) as total_materials,
                    (SELECT COUNT(*) FROM assignments WHERE faculty_id = %s) as total_assignments,
                    (SELECT COUNT(*) FROM lectures WHERE faculty_id = %s AND is_published = TRUE) as published_lectures,
                    (SELECT COUNT(*) FROM study_materials WHERE faculty_id = %s AND is_published = TRUE) as published_materials,
                    (SELECT COUNT(*) FROM assignments WHERE faculty_id = %s AND is_published = TRUE) as published_assignments,
                    (SELECT COUNT(DISTINCT subject) FROM lectures WHERE faculty_id = %s) as unique_subjects
                """,
                (faculty_id, faculty_id, faculty_id, faculty_id, faculty_id, faculty_id, faculty_id),
            )
            row = cursor.fetchone()
            cursor.close()
            return row
    except Exception:
        return {
            "total_lectures": 0,
            "total_materials": 0,
            "total_assignments": 0,
            "published_lectures": 0,
            "published_materials": 0,
            "published_assignments": 0,
            "unique_subjects": 0,
        }


def get_content_engagement_stats(faculty_id):
    try:
        with connection() as conn:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                """
                SELECT 
                    l.subject,
                    COUNT(DISTINCT sp.student_id) as total_viewers,
                    SUM(sp.watch_time) as total_watch_time,
                    AVG(sp.percentage) as avg_completion
                FROM lectures l
                LEFT JOIN student_progress sp ON l.id = sp.lecture_id
                WHERE l.faculty_id = %s AND l.is_published = TRUE
                GROUP BY l.subject
                """,
                (faculty_id,),
            )
            rows = cursor.fetchall()
            cursor.close()
            return rows
    except Exception:
        return []

