USE learnova_ai;

CREATE TABLE IF NOT EXISTS faculty_notes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(220) NOT NULL,
  description TEXT,
  file_url VARCHAR(500) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  file_type VARCHAR(40) NOT NULL,
  mime_type VARCHAR(160),
  size_bytes BIGINT DEFAULT 0,
  material_category ENUM('notes', 'pdf', 'video') NOT NULL DEFAULT 'notes',
  faculty_id VARCHAR(40) NOT NULL,
  department_id VARCHAR(40) NOT NULL,
  subject_id VARCHAR(80) NOT NULL,
  semester INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (faculty_id) REFERENCES faculty_profiles(id),
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (subject_id) REFERENCES academic_subjects(id),
  INDEX idx_faculty_notes_department_semester (department_id, semester),
  INDEX idx_faculty_notes_subject (subject_id),
  INDEX idx_faculty_notes_faculty (faculty_id)
);
