CREATE DATABASE IF NOT EXISTS learnova_ai;
USE learnova_ai;

CREATE TABLE roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(255)
);

CREATE TABLE users (
  id VARCHAR(40) PRIMARY KEY,
  role_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  department VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

ALTER TABLE users ADD COLUMN failed_login_attempts INT DEFAULT 0;
ALTER TABLE users ADD COLUMN locked_until DATETIME NULL;
ALTER TABLE users ADD COLUMN last_login_at DATETIME NULL;
ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

CREATE TABLE students (
  id VARCHAR(40) PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL UNIQUE,
  branch VARCHAR(120) NOT NULL,
  semester INT NOT NULL,
  preferred_language VARCHAR(40) DEFAULT 'English',
  learning_style VARCHAR(160),
  target_role VARCHAR(120),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE digital_twin_metrics (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  learning_speed INT NOT NULL,
  quiz_accuracy INT NOT NULL,
  assignment_score INT NOT NULL,
  coding_score INT NOT NULL,
  attendance INT NOT NULL,
  daily_study_minutes INT NOT NULL,
  streak_days INT NOT NULL,
  screen_focus INT NOT NULL,
  mood_score INT NOT NULL,
  focus_score INT NOT NULL,
  productivity_score INT NOT NULL,
  burnout_risk INT NOT NULL,
  captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE subjects (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  name VARCHAR(120) NOT NULL,
  mastery INT NOT NULL,
  trend INT NOT NULL,
  status ENUM('weak', 'stable', 'strong') NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE skills (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  current_score INT NOT NULL,
  target_score INT NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE quizzes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  topic VARCHAR(120) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  accuracy INT NOT NULL,
  attempts INT NOT NULL,
  attempted_at DATE NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE attendance_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  subject VARCHAR(120) NOT NULL,
  attended INT NOT NULL,
  total INT NOT NULL,
  log_date DATE NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE assignments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  title VARCHAR(160) NOT NULL,
  subject VARCHAR(120) NOT NULL,
  score INT NOT NULL,
  submitted_at DATE NOT NULL,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE coding_submissions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  language VARCHAR(40) NOT NULL,
  problem_title VARCHAR(160) NOT NULL,
  complexity VARCHAR(80),
  score INT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE recommendations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  type VARCHAR(80) NOT NULL,
  title VARCHAR(180) NOT NULL,
  reason TEXT,
  action TEXT,
  status ENUM('new', 'accepted', 'completed', 'dismissed') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE career_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL UNIQUE,
  target_role VARCHAR(120) NOT NULL,
  certifications INT DEFAULT 0,
  projects INT DEFAULT 0,
  github_activity INT DEFAULT 0,
  mock_interview_score INT DEFAULT 0,
  resume_score INT DEFAULT 0,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS career_paths (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(140) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  description TEXT,
  skills JSON,
  salary_band VARCHAR(80)
);

CREATE TABLE ai_artifacts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  artifact_type ENUM('notes', 'quiz', 'flashcards', 'study_plan', 'skill_gap', 'interview', 'code_review') NOT NULL,
  title VARCHAR(180) NOT NULL,
  payload JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE marketplace_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  creator_id VARCHAR(40) NOT NULL,
  title VARCHAR(180) NOT NULL,
  item_type ENUM('notes', 'quiz', 'flashcards', 'project') NOT NULL,
  downloads INT DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 0.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (creator_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL,
  token_hash VARCHAR(128) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL,
  token_hash VARCHAR(128) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  title VARCHAR(180) NOT NULL,
  issuer VARCHAR(140) DEFAULT 'Learnova AI',
  certificate_url VARCHAR(500),
  issued_at DATE NOT NULL,
  UNIQUE KEY uq_certificate_student_title (student_id, title),
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS system_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  actor_id VARCHAR(40) NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80),
  entity_id VARCHAR(120),
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (actor_id) REFERENCES users(id)
);

CREATE TABLE placement_predictions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  placement_probability INT NOT NULL,
  internship_probability INT NOT NULL,
  skill_readiness INT NOT NULL,
  company_recommendations JSON,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE INDEX idx_subjects_student_status ON subjects(student_id, status);
CREATE INDEX idx_skills_student ON skills(student_id);
CREATE INDEX idx_quizzes_student_date ON quizzes(student_id, attempted_at);
CREATE INDEX idx_recommendations_student_status ON recommendations(student_id, status);

CREATE TABLE IF NOT EXISTS faculty_profiles (
  id VARCHAR(40) PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL UNIQUE,
  designation VARCHAR(120),
  specialization VARCHAR(160),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS departments (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(160) NOT NULL UNIQUE,
  short_name VARCHAR(40) NOT NULL UNIQUE,
  focus TEXT
);

CREATE TABLE IF NOT EXISTS academic_subjects (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(160) NOT NULL UNIQUE,
  category VARCHAR(80) NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS semester_subjects (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  department_id VARCHAR(40) NOT NULL,
  subject_id VARCHAR(80) NOT NULL,
  semester INT NOT NULL,
  credits INT DEFAULT 3,
  is_core BOOLEAN DEFAULT TRUE,
  UNIQUE KEY uq_department_sem_subject (department_id, semester, subject_id),
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (subject_id) REFERENCES academic_subjects(id)
);

CREATE TABLE IF NOT EXISTS subject_chapters (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  subject_id VARCHAR(80) NOT NULL,
  chapter_no INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  outcomes TEXT,
  UNIQUE KEY uq_subject_chapter (subject_id, chapter_no),
  FOREIGN KEY (subject_id) REFERENCES academic_subjects(id)
);

CREATE TABLE IF NOT EXISTS study_materials (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  subject_id VARCHAR(80) NOT NULL,
  chapter_id BIGINT NULL,
  material_type ENUM(
    'notes',
    'chapter_notes',
    'pdf',
    'video',
    'summary',
    'important_questions',
    'previous_year_questions',
    'viva_questions',
    'interview_questions',
    'mcqs',
    'assignments',
    'practicals',
    'lab_manuals',
    'cheat_sheets',
    'formula_sheets',
    'revision_notes'
  ) NOT NULL,
  title VARCHAR(220) NOT NULL,
  url VARCHAR(500),
  ai_generated BOOLEAN DEFAULT FALSE,
  difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
  UNIQUE KEY uq_material_subject_title (subject_id, material_type, title),
  FOREIGN KEY (subject_id) REFERENCES academic_subjects(id),
  FOREIGN KEY (chapter_id) REFERENCES subject_chapters(id)
);

CREATE TABLE IF NOT EXISTS uploaded_files (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  owner_id VARCHAR(40) NOT NULL,
  related_subject_id VARCHAR(80) NULL,
  file_type ENUM('pdf', 'ppt', 'resume', 'assignment', 'image', 'document') NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  storage_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(160),
  size_bytes BIGINT DEFAULT 0,
  parsed_text MEDIUMTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id),
  FOREIGN KEY (related_subject_id) REFERENCES academic_subjects(id)
);

CREATE TABLE IF NOT EXISTS quiz_results (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  quiz_id BIGINT NULL,
  subject_id VARCHAR(80) NULL,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  weak_areas JSON,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (quiz_id) REFERENCES quizzes(id),
  FOREIGN KEY (subject_id) REFERENCES academic_subjects(id)
);

CREATE TABLE IF NOT EXISTS progress_tracking (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  subject_id VARCHAR(80) NOT NULL,
  chapter_id BIGINT NULL,
  mastery INT DEFAULT 0,
  time_spent_minutes INT DEFAULT 0,
  learning_speed INT DEFAULT 0,
  status ENUM('not_started', 'learning', 'revision', 'mastered') DEFAULT 'not_started',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_progress_scope (student_id, subject_id, chapter_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (subject_id) REFERENCES academic_subjects(id),
  FOREIGN KEY (chapter_id) REFERENCES subject_chapters(id)
);

CREATE TABLE IF NOT EXISTS achievements (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  description TEXT,
  xp_reward INT DEFAULT 0,
  badge_level ENUM('Bronze', 'Silver', 'Gold', 'Platinum') DEFAULT 'Bronze'
);

CREATE TABLE IF NOT EXISTS student_achievements (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  achievement_id VARCHAR(80) NOT NULL,
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_student_achievement (student_id, achievement_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (achievement_id) REFERENCES achievements(id)
);

CREATE TABLE IF NOT EXISTS coding_challenges (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  language VARCHAR(40) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
  tags JSON,
  statement TEXT NOT NULL,
  sample_input TEXT,
  sample_output TEXT
);

CREATE TABLE IF NOT EXISTS coding_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  challenge_id VARCHAR(80) NOT NULL,
  language VARCHAR(40) NOT NULL,
  code TEXT,
  score INT DEFAULT 0,
  ai_review JSON,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (challenge_id) REFERENCES coding_challenges(id)
);

CREATE TABLE IF NOT EXISTS companies (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  preparation_focus JSON,
  package_band VARCHAR(80),
  hiring_type VARCHAR(80)
);

CREATE TABLE IF NOT EXISTS company_preparation (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  company_id VARCHAR(80) NOT NULL,
  prep_type ENUM('aptitude', 'reasoning', 'verbal', 'technical_mcq', 'coding', 'interview') NOT NULL,
  title VARCHAR(180) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
  FOREIGN KEY (company_id) REFERENCES companies(id)
);

CREATE TABLE IF NOT EXISTS aptitude_questions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category ENUM('aptitude', 'reasoning', 'verbal', 'technical_mcq') NOT NULL,
  question TEXT NOT NULL,
  options JSON,
  answer VARCHAR(255),
  difficulty ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium'
);

CREATE TABLE IF NOT EXISTS placement_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  company_id VARCHAR(80) NOT NULL,
  stage ENUM('applied', 'shortlisted', 'online_test', 'technical_interview', 'hr_interview', 'selected', 'rejected') DEFAULT 'applied',
  probability INT DEFAULT 0,
  notes TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (company_id) REFERENCES companies(id)
);

CREATE TABLE IF NOT EXISTS leaderboard_entries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(40) NOT NULL,
  xp INT DEFAULT 0,
  rank_position INT DEFAULT 0,
  streak_days INT DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_leaderboard_student (student_id),
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS market_feedback (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(40) NULL,
  name VARCHAR(120) NOT NULL,
  role ENUM('Student', 'Faculty') NOT NULL,
  rating TINYINT NOT NULL,
  most_liked_feature VARCHAR(255) NOT NULL,
  improvement_suggestion TEXT NOT NULL,
  would_recommend TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_market_feedback_role (role),
  INDEX idx_market_feedback_rating (rating),
  INDEX idx_market_feedback_created (created_at)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL,
  plan ENUM('free', 'premium_student', 'college') NOT NULL DEFAULT 'free',
  status ENUM('active', 'cancelled', 'expired', 'trialing') NOT NULL DEFAULT 'active',
  ai_chat_daily_count INT NOT NULL DEFAULT 0,
  ai_chat_daily_reset DATE NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_subscription_user (user_id),
  INDEX idx_subscriptions_plan (plan),
  INDEX idx_subscriptions_status (status)
);

CREATE TABLE IF NOT EXISTS ai_usage_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL,
  tool_endpoint VARCHAR(80) NOT NULL,
  plan VARCHAR(40) NOT NULL,
  cost_inr DECIMAL(10, 4) NOT NULL DEFAULT 0.5000,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ai_usage_created (created_at),
  INDEX idx_ai_usage_user (user_id)
);
