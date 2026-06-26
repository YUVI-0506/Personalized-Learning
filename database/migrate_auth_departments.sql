USE learnova_ai;

UPDATE users SET
  name = 'Yuvraj Patekar',
  email = 'yuvraj@learnova.ai',
  password_hash = '$2b$12$CIMzf9cN1lS37fQxVQ881eSQr29UtsMxbKK6vG7P254swyn49MeXG',
  department = 'Computer Science Engineering (CSE)'
WHERE id = 'stu-101';

UPDATE users SET
  name = 'Nikita Mam',
  email = 'nikita@learnova.ai',
  password_hash = '$2b$12$RTU6aUJRjl5QBfupg8uZK.9gPWkkBmKPjPOxULIuoOxo6lNgYuTHi',
  department = 'Computer Science Engineering (CSE)'
WHERE id = 'fac-201';

INSERT INTO users (id, role_id, name, email, password_hash, department)
SELECT 'fac-202', id, 'Karan Sir', 'karan@learnova.ai', '$2b$12$RTU6aUJRjl5QBfupg8uZK.9gPWkkBmKPjPOxULIuoOxo6lNgYuTHi', 'Artificial Intelligence & Machine Learning (AI & ML)'
FROM roles WHERE name = 'faculty'
ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), password_hash = VALUES(password_hash), department = VALUES(department);

INSERT INTO users (id, role_id, name, email, password_hash, department)
SELECT 'fac-203', id, 'Gayan Sir', 'gayan@learnova.ai', '$2b$12$RTU6aUJRjl5QBfupg8uZK.9gPWkkBmKPjPOxULIuoOxo6lNgYuTHi', 'Information Technology (IT)'
FROM roles WHERE name = 'faculty'
ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), password_hash = VALUES(password_hash), department = VALUES(department);

UPDATE users SET
  name = 'Administrator',
  email = 'admin@learnova.ai',
  password_hash = '$2b$12$WI.LGNnW1ivrcoE5S2zOiet9Su/EHQWZOy4vwaBYOX0o5DCwQsx1S',
  department = 'Institution'
WHERE id = 'adm-301';

UPDATE students SET branch = 'Computer Science Engineering (CSE)', target_role = 'Software Engineer' WHERE id = 'stu-101';

UPDATE departments SET name = 'Computer Science Engineering (CSE)' WHERE id = 'cse';
UPDATE departments SET name = 'Artificial Intelligence & Machine Learning (AI & ML)' WHERE id = 'aiml';
UPDATE departments SET name = 'Artificial Intelligence & Data Science (AIDS)' WHERE id = 'aids';
UPDATE departments SET name = 'Information Technology (IT)' WHERE id = 'it';

INSERT INTO departments (id, name, short_name, focus) VALUES
  ('cyber', 'Cyber Security', 'CYBER', 'Network security, cryptography, ethical hacking, threat analysis, and security operations'),
  ('ds', 'Data Science', 'DS', 'Data analysis, machine learning, statistics, visualization, and data platforms'),
  ('ce', 'Computer Engineering', 'CE', 'Hardware-software integration, embedded systems, digital logic, and computer architecture'),
  ('entc', 'Electronics & Telecommunication', 'ENTC', 'Electronics, signals, communication systems, VLSI, and IoT'),
  ('mech', 'Mechanical Engineering', 'MECH', 'Thermodynamics, manufacturing, CAD, mechanics, and design engineering'),
  ('civil', 'Civil Engineering', 'CIVIL', 'Structures, surveying, construction, geotechnical, and environmental engineering'),
  ('ee', 'Electrical Engineering', 'EE', 'Power systems, electrical machines, control systems, and electronics')
ON DUPLICATE KEY UPDATE name = VALUES(name), focus = VALUES(focus);

INSERT INTO faculty_profiles (id, user_id, designation, specialization) VALUES
  ('fac-201', 'fac-201', 'Assistant Professor', 'Computer Science and Software Engineering'),
  ('fac-202', 'fac-202', 'Associate Professor', 'Machine Learning and Deep Learning'),
  ('fac-203', 'fac-203', 'Assistant Professor', 'Web Systems and Cloud Infrastructure')
ON DUPLICATE KEY UPDATE designation = VALUES(designation), specialization = VALUES(specialization);

INSERT INTO semester_subjects (department_id, subject_id, semester, credits, is_core) VALUES
  ('cyber', 'computer-networks', 5, 4, TRUE),
  ('cyber', 'cyber-security', 5, 4, TRUE),
  ('cyber', 'operating-system', 5, 3, TRUE),
  ('cyber', 'cloud-computing', 6, 3, TRUE),
  ('ds', 'statistics-ai', 5, 4, TRUE),
  ('ds', 'machine-learning', 5, 4, TRUE),
  ('ds', 'big-data', 6, 4, TRUE),
  ('ds', 'data-mining', 6, 3, TRUE),
  ('ds', 'generative-ai', 7, 3, TRUE),
  ('ce', 'data-structures', 2, 4, TRUE),
  ('ce', 'operating-system', 3, 4, TRUE),
  ('ce', 'computer-networks', 4, 4, TRUE),
  ('ce', 'cloud-computing', 5, 3, TRUE),
  ('entc', 'engineering-math', 1, 4, TRUE),
  ('entc', 'computer-networks', 5, 4, TRUE),
  ('entc', 'computer-vision', 6, 3, TRUE),
  ('mech', 'engineering-math', 1, 4, TRUE),
  ('mech', 'mathematics', 2, 4, TRUE),
  ('civil', 'engineering-math', 1, 4, TRUE),
  ('civil', 'mathematics', 2, 4, TRUE),
  ('ee', 'engineering-math', 1, 4, TRUE),
  ('ee', 'mathematics', 2, 4, TRUE)
ON DUPLICATE KEY UPDATE credits = VALUES(credits), is_core = VALUES(is_core);
