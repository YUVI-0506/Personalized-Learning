USE learnova_ai;

INSERT INTO roles (name, description) VALUES
  ('student', 'Learner dashboard and AI modules'),
  ('faculty', 'Faculty analytics and intervention tools'),
  ('admin', 'Platform and department analytics')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO users (id, role_id, name, email, password_hash, department) VALUES
  ('stu-101', (SELECT id FROM roles WHERE name = 'student'), 'Yuvraj Patekar', 'yuvraj@learnova.ai', '$2b$12$CIMzf9cN1lS37fQxVQ881eSQr29UtsMxbKK6vG7P254swyn49MeXG', 'Computer Science Engineering (CSE)'),
  ('fac-201', (SELECT id FROM roles WHERE name = 'faculty'), 'Nikita Mam', 'nikita@learnova.ai', '$2b$12$RTU6aUJRjl5QBfupg8uZK.9gPWkkBmKPjPOxULIuoOxo6lNgYuTHi', 'Computer Science Engineering (CSE)'),
  ('fac-202', (SELECT id FROM roles WHERE name = 'faculty'), 'Karan Sir', 'karan@learnova.ai', '$2b$12$RTU6aUJRjl5QBfupg8uZK.9gPWkkBmKPjPOxULIuoOxo6lNgYuTHi', 'Artificial Intelligence & Machine Learning (AI & ML)'),
  ('fac-203', (SELECT id FROM roles WHERE name = 'faculty'), 'Gayan Sir', 'gayan@learnova.ai', '$2b$12$RTU6aUJRjl5QBfupg8uZK.9gPWkkBmKPjPOxULIuoOxo6lNgYuTHi', 'Information Technology (IT)'),
  ('adm-301', (SELECT id FROM roles WHERE name = 'admin'), 'Administrator', 'admin@learnova.ai', '$2b$12$WI.LGNnW1ivrcoE5S2zOiet9Su/EHQWZOy4vwaBYOX0o5DCwQsx1S', 'Institution')
ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), department = VALUES(department);

INSERT INTO students (id, user_id, branch, semester, preferred_language, learning_style, target_role) VALUES
  ('stu-101', 'stu-101', 'Computer Science Engineering (CSE)', 5, 'English', 'visual-first and practice-heavy', 'Software Engineer')
ON DUPLICATE KEY UPDATE semester = VALUES(semester), branch = VALUES(branch), target_role = VALUES(target_role);

INSERT INTO digital_twin_metrics (
  student_id, learning_speed, quiz_accuracy, assignment_score, coding_score, attendance,
  daily_study_minutes, streak_days, screen_focus, mood_score, focus_score,
  productivity_score, burnout_risk
) VALUES
  ('stu-101', 72, 76, 84, 68, 82, 108, 11, 73, 78, 71, 74, 29);

INSERT INTO subjects (student_id, name, mastery, trend, status) VALUES
  ('stu-101', 'Machine Learning', 64, 7, 'weak'),
  ('stu-101', 'DBMS', 82, 5, 'strong'),
  ('stu-101', 'Operating Systems', 58, -4, 'weak'),
  ('stu-101', 'Web Engineering', 88, 9, 'strong'),
  ('stu-101', 'Computer Networks', 70, 3, 'stable');

INSERT INTO skills (student_id, name, category, current_score, target_score) VALUES
  ('stu-101', 'Python', 'Programming', 78, 90),
  ('stu-101', 'React', 'Frontend', 72, 88),
  ('stu-101', 'SQL', 'Data', 80, 86),
  ('stu-101', 'Machine Learning', 'AI', 55, 85),
  ('stu-101', 'Communication', 'Soft Skill', 67, 82),
  ('stu-101', 'DSA', 'Placement', 61, 84);

INSERT INTO quizzes (student_id, topic, difficulty, accuracy, attempts, attempted_at) VALUES
  ('stu-101', 'Machine Learning', 'Medium', 62, 4, '2026-05-01'),
  ('stu-101', 'DBMS', 'Medium', 69, 5, '2026-05-08'),
  ('stu-101', 'Operating Systems', 'Hard', 71, 4, '2026-05-15'),
  ('stu-101', 'Computer Networks', 'Medium', 76, 6, '2026-05-22'),
  ('stu-101', 'Machine Learning', 'Hard', 79, 7, '2026-05-29');

INSERT INTO attendance_logs (student_id, subject, attended, total, log_date) VALUES
  ('stu-101', 'Machine Learning', 21, 26, '2026-05-31'),
  ('stu-101', 'DBMS', 24, 28, '2026-05-31'),
  ('stu-101', 'Operating Systems', 19, 25, '2026-05-31'),
  ('stu-101', 'Web Engineering', 26, 28, '2026-05-31');

INSERT INTO assignments (student_id, title, subject, score, submitted_at) VALUES
  ('stu-101', 'Neural Network Basics', 'Machine Learning', 78, '2026-05-14'),
  ('stu-101', 'SQL Optimization Lab', 'DBMS', 88, '2026-05-18'),
  ('stu-101', 'CPU Scheduling Simulator', 'Operating Systems', 81, '2026-05-22');

INSERT INTO coding_submissions (student_id, language, problem_title, complexity, score) VALUES
  ('stu-101', 'Python', 'Two Sum Variants', 'O(n)', 72),
  ('stu-101', 'JavaScript', 'Debounced Search UI', 'O(n)', 79),
  ('stu-101', 'Java', 'LRU Cache', 'O(1)', 66);

INSERT INTO career_profiles (
  student_id, target_role, certifications, projects, github_activity, mock_interview_score, resume_score
) VALUES
  ('stu-101', 'AI Full Stack Engineer', 2, 4, 64, 71, 73)
ON DUPLICATE KEY UPDATE projects = VALUES(projects), resume_score = VALUES(resume_score);

INSERT INTO career_paths (id, title, category, description, skills, salary_band) VALUES
  ('data-scientist', 'Data Scientist', 'Data', 'Builds predictive models and analytical products from structured and unstructured data.', JSON_ARRAY('Python', 'Statistics', 'Machine Learning', 'SQL'), '4 LPA - 18 LPA'),
  ('ml-engineer', 'ML Engineer', 'AI', 'Deploys, monitors, and improves machine learning systems in production.', JSON_ARRAY('Python', 'ML', 'MLOps', 'Cloud'), '5 LPA - 22 LPA'),
  ('ai-engineer', 'AI Engineer', 'AI', 'Builds AI applications with LLMs, RAG, computer vision, and automation workflows.', JSON_ARRAY('Python', 'Generative AI', 'APIs', 'Vector Search'), '5 LPA - 24 LPA'),
  ('data-analyst', 'Data Analyst', 'Data', 'Transforms business data into dashboards, reports, and decision insights.', JSON_ARRAY('SQL', 'Excel', 'Power BI', 'Statistics'), '3 LPA - 12 LPA'),
  ('software-developer', 'Software Developer', 'Software', 'Designs and builds reliable software systems and APIs.', JSON_ARRAY('DSA', 'Java', 'Python', 'System Design'), '4 LPA - 20 LPA'),
  ('full-stack-developer', 'Full Stack Developer', 'Software', 'Builds complete web products across frontend, backend, and database layers.', JSON_ARRAY('React', 'Flask', 'MySQL', 'REST APIs'), '4 LPA - 18 LPA'),
  ('cloud-engineer', 'Cloud Engineer', 'Cloud', 'Deploys and manages scalable cloud infrastructure and services.', JSON_ARRAY('AWS', 'Linux', 'Docker', 'Networking'), '4 LPA - 18 LPA'),
  ('cyber-security-analyst', 'Cyber Security Analyst', 'Security', 'Protects systems through monitoring, testing, controls, and incident response.', JSON_ARRAY('Networking', 'Web Security', 'Linux', 'Threat Analysis'), '4 LPA - 16 LPA')
ON DUPLICATE KEY UPDATE description = VALUES(description), skills = VALUES(skills), salary_band = VALUES(salary_band);

INSERT INTO recommendations (student_id, type, title, reason, action) VALUES
  ('stu-101', 'adaptive_learning', 'Repair Machine Learning foundations', 'Mastery is 64% with two weak prerequisite topics.', 'Open simplified path with extra practice.'),
  ('stu-101', 'skill_gap', 'Close the Machine Learning skill gap', 'Current 55% vs target 85%.', 'Start a 7-day micro roadmap.'),
  ('stu-101', 'career', 'Prepare for AI Full Stack internships', 'Skills match early product engineering roles.', 'Build one AI portfolio project.');

INSERT INTO marketplace_items (creator_id, title, item_type, downloads, rating) VALUES
  ('stu-101', 'DBMS One Page Normalization Notes', 'notes', 842, 4.8),
  ('stu-101', 'Python DSA Flashcard Pack', 'flashcards', 516, 4.7),
  ('fac-201', 'Smart Attendance Predictor Notebook', 'project', 233, 4.6);

INSERT INTO placement_predictions (
  student_id, placement_probability, internship_probability, skill_readiness, company_recommendations
) VALUES
  ('stu-101', 73, 68, 79, JSON_ARRAY('TCS Digital', 'Infosys Specialist Programmer', 'Persistent Systems', 'AI product startups'));

INSERT INTO faculty_profiles (id, user_id, designation, specialization) VALUES
  ('fac-201', 'fac-201', 'Assistant Professor', 'Computer Science and Software Engineering'),
  ('fac-202', 'fac-202', 'Associate Professor', 'Machine Learning and Deep Learning'),
  ('fac-203', 'fac-203', 'Assistant Professor', 'Web Systems and Cloud Infrastructure')
ON DUPLICATE KEY UPDATE designation = VALUES(designation), specialization = VALUES(specialization);

INSERT INTO departments (id, name, short_name, focus) VALUES
  ('cse', 'Computer Science Engineering (CSE)', 'CSE', 'Systems, algorithms, software engineering, cloud, security, and AI foundations'),
  ('aiml', 'Artificial Intelligence & Machine Learning (AI & ML)', 'AIML', 'Machine learning, deep learning, NLP, computer vision, generative AI, and MLOps'),
  ('aids', 'Artificial Intelligence & Data Science (AIDS)', 'AIDS', 'Statistics, data engineering, AI modeling, BI, big data, and intelligent products'),
  ('it', 'Information Technology (IT)', 'IT', 'Web systems, cloud infrastructure, databases, cybersecurity, and product delivery'),
  ('cyber', 'Cyber Security', 'CYBER', 'Network security, cryptography, ethical hacking, threat analysis, and security operations'),
  ('ds', 'Data Science', 'DS', 'Data analysis, machine learning, statistics, visualization, and data platforms'),
  ('ce', 'Computer Engineering', 'CE', 'Hardware-software integration, embedded systems, digital logic, and computer architecture'),
  ('entc', 'Electronics & Telecommunication', 'ENTC', 'Electronics, signals, communication systems, VLSI, and IoT'),
  ('mech', 'Mechanical Engineering', 'MECH', 'Thermodynamics, manufacturing, CAD, mechanics, and design engineering'),
  ('civil', 'Civil Engineering', 'CIVIL', 'Structures, surveying, construction, geotechnical, and environmental engineering'),
  ('ee', 'Electrical Engineering', 'EE', 'Power systems, electrical machines, control systems, and electronics')
ON DUPLICATE KEY UPDATE name = VALUES(name), focus = VALUES(focus);

INSERT INTO academic_subjects (id, name, category, description) VALUES
  ('operating-system', 'Operating System', 'Core CS', 'Processes, memory, files, scheduling, and concurrency'),
  ('dbms', 'Database Management System (DBMS)', 'Core CS', 'Relational design, SQL, normalization, and transactions'),
  ('mysql', 'MySQL', 'Database', 'SQL implementation using MySQL'),
  ('sql', 'SQL', 'Database', 'Query writing, joins, grouping, and optimization'),
  ('data-structures', 'Data Structures', 'Programming', 'Arrays, lists, stacks, queues, trees, and graphs'),
  ('dsa', 'Data Structures & Algorithms (DSA)', 'Placement', 'Algorithmic problem solving for interviews'),
  ('machine-learning', 'Machine Learning', 'AI', 'Supervised, unsupervised, and evaluation methods'),
  ('deep-learning', 'Deep Learning', 'AI', 'Neural networks, CNNs, RNNs, and transformers'),
  ('artificial-intelligence', 'Artificial Intelligence', 'AI', 'Search, reasoning, agents, and knowledge representation'),
  ('computer-networks', 'Computer Networks', 'Core CS', 'Protocols, routing, DNS, TCP/IP, and network security'),
  ('software-engineering', 'Software Engineering', 'Product', 'SDLC, requirements, design, testing, and delivery'),
  ('oop', 'Object Oriented Programming', 'Programming', 'Classes, objects, inheritance, polymorphism, and design'),
  ('c-programming', 'C Programming', 'Programming', 'C syntax, pointers, memory, and procedural problem solving'),
  ('cpp', 'C++', 'Programming', 'C++ programming, STL, OOP, and competitive programming basics'),
  ('python', 'Python Programming', 'Programming', 'Python fundamentals, scripting, and data workflows'),
  ('java', 'Java Programming', 'Programming', 'Java, OOP, collections, and enterprise basics'),
  ('web-development', 'Web Development', 'Product', 'Frontend, backend, APIs, and responsive interfaces'),
  ('cloud-computing', 'Cloud Computing', 'Cloud', 'Cloud services, deployment, scaling, and architecture'),
  ('data-mining', 'Data Mining', 'Data', 'Patterns, clustering, association, and analytics'),
  ('big-data', 'Big Data Analytics', 'Data', 'Distributed data processing and analytics'),
  ('cyber-security', 'Cyber Security', 'Security', 'Threats, controls, cryptography, and web security'),
  ('compiler-design', 'Compiler Design', 'Core CS', 'Lexical analysis, parsing, semantic analysis, and code generation'),
  ('toc', 'Theory of Computation', 'Core CS', 'Automata, grammars, languages, and computability'),
  ('discrete-math', 'Discrete Mathematics', 'Math', 'Logic, sets, graphs, combinatorics, and proof techniques'),
  ('engineering-math', 'Engineering Mathematics', 'Math', 'Calculus, algebra, transforms, and numerical methods'),
  ('mathematics', 'Mathematics', 'Math', 'Core mathematics for computer engineering and AI foundations'),
  ('statistics', 'Statistics', 'Math', 'Descriptive statistics, probability, inference, and data interpretation'),
  ('statistics-ai', 'Statistics for AI', 'Math', 'Probability, inference, distributions, and model metrics'),
  ('nlp', 'NLP', 'AI', 'Text processing, embeddings, transformers, and language applications'),
  ('computer-vision', 'Computer Vision', 'AI', 'Image processing, CNNs, detection, and segmentation'),
  ('generative-ai', 'Generative AI', 'AI', 'LLMs, RAG, prompt systems, fine tuning, and safety'),
  ('reinforcement-learning', 'Reinforcement Learning', 'AI', 'Agents, policies, rewards, and environments'),
  ('prompt-engineering', 'Prompt Engineering', 'AI', 'Prompt design, evaluation, and AI workflows'),
  ('mlops', 'MLOps', 'AI Engineering', 'Model deployment, monitoring, CI/CD, and governance')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO semester_subjects (department_id, subject_id, semester, credits, is_core) VALUES
  ('cse', 'engineering-math', 1, 4, TRUE),
  ('cse', 'c-programming', 1, 3, TRUE),
  ('cse', 'python', 1, 3, TRUE),
  ('cse', 'data-structures', 2, 4, TRUE),
  ('cse', 'oop', 2, 3, TRUE),
  ('cse', 'cpp', 2, 3, TRUE),
  ('cse', 'dsa', 3, 4, TRUE),
  ('cse', 'dbms', 3, 4, TRUE),
  ('cse', 'operating-system', 3, 4, TRUE),
  ('cse', 'computer-networks', 4, 4, TRUE),
  ('cse', 'software-engineering', 4, 3, TRUE),
  ('cse', 'compiler-design', 5, 4, TRUE),
  ('cse', 'cloud-computing', 5, 3, TRUE),
  ('aiml', 'machine-learning', 5, 4, TRUE),
  ('aiml', 'statistics-ai', 5, 4, TRUE),
  ('aiml', 'deep-learning', 6, 4, TRUE),
  ('aiml', 'nlp', 6, 3, TRUE),
  ('aiml', 'computer-vision', 6, 3, TRUE),
  ('aiml', 'generative-ai', 7, 4, TRUE),
  ('aiml', 'prompt-engineering', 7, 3, TRUE),
  ('aiml', 'mlops', 7, 3, TRUE),
  ('aids', 'machine-learning', 5, 4, TRUE),
  ('aids', 'data-mining', 5, 3, TRUE),
  ('aids', 'big-data', 6, 4, TRUE),
  ('aids', 'mlops', 7, 3, TRUE),
  ('it', 'web-development', 5, 4, TRUE),
  ('it', 'sql', 5, 3, TRUE),
  ('it', 'mysql', 5, 3, TRUE),
  ('it', 'cloud-computing', 5, 3, TRUE),
  ('it', 'cyber-security', 5, 3, TRUE),
  ('it', 'software-engineering', 6, 3, TRUE),
  ('ds', 'statistics-ai', 5, 4, TRUE),
  ('ds', 'machine-learning', 5, 4, TRUE),
  ('ds', 'big-data', 6, 4, TRUE),
  ('ds', 'data-mining', 6, 3, TRUE),
  ('ds', 'generative-ai', 7, 3, TRUE),
  ('cyber', 'computer-networks', 5, 4, TRUE),
  ('cyber', 'cyber-security', 5, 4, TRUE),
  ('cyber', 'operating-system', 5, 3, TRUE),
  ('cyber', 'cloud-computing', 6, 3, TRUE),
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

INSERT INTO subject_chapters (subject_id, chapter_no, title, outcomes) VALUES
  ('operating-system', 1, 'Processes and Threads', 'Explain process states and thread models'),
  ('operating-system', 2, 'CPU Scheduling', 'Compare scheduling algorithms and calculate waiting time'),
  ('operating-system', 3, 'Deadlocks', 'Detect, prevent, and recover from deadlocks'),
  ('dbms', 1, 'ER Model', 'Design entity relationship diagrams'),
  ('dbms', 2, 'Normalization', 'Normalize relations up to 3NF and BCNF'),
  ('dbms', 3, 'Transactions', 'Apply ACID properties and concurrency control'),
  ('machine-learning', 1, 'Regression', 'Train and evaluate regression models'),
  ('machine-learning', 2, 'Classification', 'Choose classifiers and metrics'),
  ('machine-learning', 3, 'Model Evaluation', 'Use cross validation and error analysis'),
  ('dsa', 1, 'Arrays and Hashing', 'Solve frequency and lookup problems'),
  ('dsa', 2, 'Trees and Graphs', 'Apply traversals and shortest path algorithms'),
  ('generative-ai', 1, 'LLM Foundations', 'Explain tokenization, context, and generation'),
  ('generative-ai', 2, 'RAG Systems', 'Build retrieval augmented generation workflows')
ON DUPLICATE KEY UPDATE outcomes = VALUES(outcomes);

INSERT INTO study_materials (subject_id, material_type, title, ai_generated, difficulty) VALUES
  ('operating-system', 'notes', 'Operating System Smart Notes', TRUE, 'Medium'),
  ('operating-system', 'previous_year_questions', 'OS Previous Year Questions Set', FALSE, 'Medium'),
  ('operating-system', 'lab_manuals', 'OS Scheduling Lab Manual', FALSE, 'Medium'),
  ('dbms', 'notes', 'DBMS Complete Notes', TRUE, 'Medium'),
  ('dbms', 'mcqs', 'DBMS MCQ Practice Pack', TRUE, 'Easy'),
  ('dbms', 'cheat_sheets', 'Normalization Cheat Sheet', TRUE, 'Medium'),
  ('machine-learning', 'summary', 'ML AI Generated Summary', TRUE, 'Medium'),
  ('machine-learning', 'assignments', 'ML Model Evaluation Assignment', TRUE, 'Hard'),
  ('dsa', 'interview_questions', 'DSA Interview Questions', TRUE, 'Hard'),
  ('generative-ai', 'video', 'Generative AI Video Lecture Playlist', FALSE, 'Medium'),
  ('generative-ai', 'revision_notes', 'Generative AI Revision Notes', TRUE, 'Medium')
ON DUPLICATE KEY UPDATE difficulty = VALUES(difficulty), ai_generated = VALUES(ai_generated);

INSERT INTO study_materials (subject_id, material_type, title, ai_generated, difficulty)
SELECT s.id, material_type, CONCAT(s.name, ' ', label), ai_generated, difficulty
FROM academic_subjects s
JOIN (
  SELECT 'notes' AS material_type, 'Notes' AS label, TRUE AS ai_generated, 'Medium' AS difficulty
  UNION ALL SELECT 'chapter_notes', 'Chapter-wise Notes', TRUE, 'Medium'
  UNION ALL SELECT 'pdf', 'PDF Library', FALSE, 'Medium'
  UNION ALL SELECT 'video', 'Video Resources', FALSE, 'Easy'
  UNION ALL SELECT 'summary', 'AI Summary', TRUE, 'Medium'
  UNION ALL SELECT 'important_questions', 'Important Questions', TRUE, 'Medium'
  UNION ALL SELECT 'previous_year_questions', 'PYQ Bank', FALSE, 'Medium'
  UNION ALL SELECT 'viva_questions', 'Viva Questions', TRUE, 'Easy'
  UNION ALL SELECT 'interview_questions', 'Interview Questions', TRUE, 'Medium'
  UNION ALL SELECT 'mcqs', 'MCQ Practice', TRUE, 'Medium'
  UNION ALL SELECT 'assignments', 'Assignments', TRUE, 'Hard'
  UNION ALL SELECT 'practicals', 'Practicals', FALSE, 'Medium'
  UNION ALL SELECT 'lab_manuals', 'Lab Manual', FALSE, 'Medium'
  UNION ALL SELECT 'cheat_sheets', 'Cheat Sheet', TRUE, 'Easy'
  UNION ALL SELECT 'formula_sheets', 'Formula Sheet', TRUE, 'Easy'
  UNION ALL SELECT 'revision_notes', 'Revision Notes', TRUE, 'Easy'
) material_templates
ON DUPLICATE KEY UPDATE difficulty = VALUES(difficulty), ai_generated = VALUES(ai_generated);

INSERT INTO progress_tracking (student_id, subject_id, mastery, time_spent_minutes, learning_speed, status) VALUES
  ('stu-101', 'machine-learning', 64, 740, 72, 'learning'),
  ('stu-101', 'operating-system', 58, 620, 68, 'revision'),
  ('stu-101', 'dbms', 82, 520, 80, 'mastered'),
  ('stu-101', 'dsa', 61, 680, 70, 'learning'),
  ('stu-101', 'web-development', 88, 430, 84, 'mastered')
ON DUPLICATE KEY UPDATE mastery = VALUES(mastery), status = VALUES(status);

INSERT INTO achievements (id, name, description, xp_reward, badge_level) VALUES
  ('dsa-sprinter', 'DSA Sprinter', 'Solved 25 DSA practice problems', 1200, 'Gold'),
  ('ml-explorer', 'ML Explorer', 'Completed ML evaluation roadmap', 900, 'Silver'),
  ('interview-ready', 'Interview Ready', 'Completed three mock interviews', 700, 'Bronze'),
  ('cloud-starter', 'Cloud Starter', 'Completed cloud fundamentals', 500, 'Bronze')
ON DUPLICATE KEY UPDATE xp_reward = VALUES(xp_reward), badge_level = VALUES(badge_level);

INSERT INTO student_achievements (student_id, achievement_id) VALUES
  ('stu-101', 'dsa-sprinter'),
  ('stu-101', 'ml-explorer'),
  ('stu-101', 'interview-ready')
ON DUPLICATE KEY UPDATE earned_at = earned_at;

INSERT INTO coding_challenges (id, title, language, difficulty, tags, statement, sample_input, sample_output) VALUES
  ('two-sum', 'Two Sum Variants', 'Python', 'Easy', JSON_ARRAY('arrays', 'hashing'), 'Return indices of two numbers that add up to a target.', '[2,7,11,15], target=9', '[0,1]'),
  ('normalization-lab', 'Normalize Student Course Tables', 'SQL', 'Medium', JSON_ARRAY('SQL', 'DBMS'), 'Transform an unnormalized academic table into 3NF and write SQL queries.', 'student course table', '3NF schema'),
  ('cache-design', 'LRU Cache', 'Java', 'Hard', JSON_ARRAY('hashmap', 'linked-list', 'system-design'), 'Design a cache with O(1) get and put operations.', 'capacity=2', 'cache state')
ON DUPLICATE KEY UPDATE statement = VALUES(statement), difficulty = VALUES(difficulty);

INSERT INTO companies (id, name, preparation_focus, package_band, hiring_type) VALUES
  ('google', 'Google', JSON_ARRAY('DSA', 'System Design', 'CS fundamentals'), 'High', 'Product'),
  ('microsoft', 'Microsoft', JSON_ARRAY('DSA', 'OOP', 'Projects'), 'High', 'Product'),
  ('amazon', 'Amazon', JSON_ARRAY('DSA', 'Leadership principles', 'SQL'), 'High', 'Product'),
  ('infosys', 'Infosys', JSON_ARRAY('Aptitude', 'Java', 'DBMS'), 'Service', 'Campus'),
  ('tcs', 'TCS', JSON_ARRAY('Aptitude', 'Coding', 'Communication'), 'Service', 'Campus'),
  ('accenture', 'Accenture', JSON_ARRAY('Verbal', 'Cloud basics', 'SQL'), 'Service', 'Campus'),
  ('wipro', 'Wipro', JSON_ARRAY('Aptitude', 'Java', 'Projects'), 'Service', 'Campus'),
  ('cognizant', 'Cognizant', JSON_ARRAY('Communication', 'SQL', 'Web'), 'Service', 'Campus')
ON DUPLICATE KEY UPDATE preparation_focus = VALUES(preparation_focus);

INSERT INTO company_preparation (company_id, prep_type, title, difficulty) VALUES
  ('google', 'coding', 'Google DSA Patterns', 'Hard'),
  ('microsoft', 'interview', 'Microsoft OOP and Project Round', 'Hard'),
  ('amazon', 'technical_mcq', 'Amazon CS Fundamentals Drill', 'Medium'),
  ('infosys', 'aptitude', 'Infosys Quantitative Sprint', 'Medium'),
  ('tcs', 'verbal', 'TCS NQT Verbal Ability', 'Easy'),
  ('accenture', 'reasoning', 'Accenture Reasoning Practice', 'Medium')
ON DUPLICATE KEY UPDATE difficulty = VALUES(difficulty);

INSERT INTO aptitude_questions (category, question, options, answer, difficulty) VALUES
  ('aptitude', 'A train travels 120 km in 2 hours. What is its speed?', JSON_ARRAY('40', '50', '60', '70'), '60', 'Easy'),
  ('reasoning', 'Find the next term: 2, 6, 12, 20, 30, ?', JSON_ARRAY('36', '40', '42', '44'), '42', 'Medium'),
  ('verbal', 'Choose the synonym of concise.', JSON_ARRAY('brief', 'large', 'unclear', 'late'), 'brief', 'Easy'),
  ('technical_mcq', 'Which normal form removes partial dependency?', JSON_ARRAY('1NF', '2NF', '3NF', 'BCNF'), '2NF', 'Medium');

INSERT INTO placement_records (student_id, company_id, stage, probability, notes) VALUES
  ('stu-101', 'tcs', 'shortlisted', 84, 'Strong aptitude and communication match'),
  ('stu-101', 'infosys', 'online_test', 82, 'Revise DBMS and Java MCQs'),
  ('stu-101', 'microsoft', 'applied', 68, 'Needs stronger DSA graph practice')
ON DUPLICATE KEY UPDATE probability = VALUES(probability), notes = VALUES(notes);

INSERT INTO leaderboard_entries (student_id, xp, rank_position, streak_days) VALUES
  ('stu-101', 12840, 1, 11)
ON DUPLICATE KEY UPDATE xp = VALUES(xp), rank_position = VALUES(rank_position), streak_days = VALUES(streak_days);

INSERT INTO certificates (student_id, title, issuer, certificate_url, issued_at) VALUES
  ('stu-101', 'Machine Learning Foundations', 'Learnova AI', '/certificates/stu-101-ml-foundations.pdf', '2026-05-20'),
  ('stu-101', 'DBMS Revision Sprint', 'Learnova AI', '/certificates/stu-101-dbms-sprint.pdf', '2026-05-28')
ON DUPLICATE KEY UPDATE issuer = VALUES(issuer), certificate_url = VALUES(certificate_url);
