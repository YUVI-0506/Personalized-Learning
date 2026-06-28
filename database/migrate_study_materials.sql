-- Study Materials Migration Script
-- Creates tables for faculty uploads and student learning resources

-- Lectures table for video content
CREATE TABLE IF NOT EXISTS lectures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    faculty_id INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    topic VARCHAR(200) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    video_url VARCHAR(500),
    video_type ENUM('upload', 'youtube') DEFAULT 'upload',
    thumbnail VARCHAR(500),
    duration INT DEFAULT 0,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_faculty (faculty_id),
    INDEX idx_subject (subject),
    INDEX idx_unit (unit),
    INDEX idx_published (is_published)
);

-- Study materials table for notes, documents
CREATE TABLE IF NOT EXISTS study_materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    faculty_id INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    topic VARCHAR(200) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT DEFAULT 0,
    semester VARCHAR(20),
    department VARCHAR(100),
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_faculty (faculty_id),
    INDEX idx_subject (subject),
    INDEX idx_semester (semester),
    INDEX idx_department (department),
    INDEX idx_published (is_published)
);

-- Assignments table
CREATE TABLE IF NOT EXISTS assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    faculty_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    attachment VARCHAR(500),
    marks INT DEFAULT 0,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_faculty (faculty_id),
    INDEX idx_subject (subject),
    INDEX idx_due_date (due_date),
    INDEX idx_published (is_published)
);

-- Assignment submissions table
CREATE TABLE IF NOT EXISTS assignment_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    student_id INT NOT NULL,
    attachment VARCHAR(500),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    marks_obtained INT DEFAULT 0,
    feedback TEXT,
    INDEX idx_assignment (assignment_id),
    INDEX idx_student (student_id),
    INDEX idx_submitted_at (submitted_at)
);

-- Question bank table
CREATE TABLE IF NOT EXISTS question_bank (
    id INT AUTO_INCREMENT PRIMARY KEY,
    faculty_id INT NOT NULL,
    subject VARCHAR(100) NOT NULL,
    question_type ENUM('mcq', 'coding', 'practical', 'theory') NOT NULL,
    question TEXT NOT NULL,
    options JSON,
    answer TEXT,
    marks INT DEFAULT 1,
    difficulty ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    tags VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_faculty (faculty_id),
    INDEX idx_subject (subject),
    INDEX idx_type (question_type),
    INDEX idx_difficulty (difficulty)
);

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    faculty_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    target_audience ENUM('all', 'department', 'subject', 'semester') DEFAULT 'all',
    target_value VARCHAR(100),
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    INDEX idx_faculty (faculty_id),
    INDEX idx_active (is_active),
    INDEX idx_created_at (created_at)
);

-- Student progress tracking for lectures
CREATE TABLE IF NOT EXISTS student_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    lecture_id INT NOT NULL,
    watch_time INT DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    percentage INT DEFAULT 0,
    last_position INT DEFAULT 0,
    last_accessed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_student_lecture (student_id, lecture_id),
    INDEX idx_student (student_id),
    INDEX idx_lecture (lecture_id),
    INDEX idx_completed (completed)
);

-- Bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    material_type ENUM('lecture', 'material', 'assignment') NOT NULL,
    material_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_student_material (student_id, material_type, material_id),
    INDEX idx_student (student_id),
    INDEX idx_material (material_type, material_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    user_role ENUM('student', 'faculty', 'admin') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM('lecture', 'material', 'assignment', 'announcement', 'deadline') NOT NULL,
    related_id INT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_role (user_role),
    INDEX idx_read (is_read),
    INDEX idx_created_at (created_at)
);
