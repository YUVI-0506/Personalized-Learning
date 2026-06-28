USE learnova_ai;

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

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Yuvraj Patekar', 'Student', 5, 'AI Tutor', 'Add more regional language support for explanations.', 1, '2026-06-20 10:30:00'
WHERE NOT EXISTS (SELECT 1 FROM market_feedback LIMIT 1);

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Nikita Mam', 'Faculty', 4, 'Analytics & Reports', 'Weekly export for department analytics would help.', 1, '2026-06-22 14:15:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 2;

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Rohan Patil', 'Student', 4, 'Digital Twin', 'Improve mobile responsiveness on quiz pages.', 1, '2026-06-23 09:00:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 3;

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Sara Khan', 'Student', 3, 'Study Hub', 'More video content for advanced topics.', 0, '2026-06-24 16:45:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 4;

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Dr. Mehta', 'Faculty', 5, 'Content Studio', 'Bulk upload for study materials.', 1, '2026-06-25 11:20:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 5;

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Ananya Desai', 'Student', 5, 'Career Mentor', 'Add more company-specific interview prep.', 1, '2026-06-26 08:30:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 6;

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Vikram Singh', 'Student', 2, 'Coding Hub', 'Improve mobile responsiveness on quiz pages.', 0, '2026-06-26 13:00:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 7;

INSERT INTO market_feedback (user_id, name, role, rating, most_liked_feature, improvement_suggestion, would_recommend, created_at)
SELECT NULL, 'Prof. Joshi', 'Faculty', 4, 'Analytics & Reports', 'Dashboard load time could be faster.', 1, '2026-06-27 10:00:00'
WHERE (SELECT COUNT(*) FROM market_feedback) < 8;
