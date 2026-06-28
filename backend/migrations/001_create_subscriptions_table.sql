-- Create subscriptions table for SaaS functionality
CREATE TABLE IF NOT EXISTS subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    plan VARCHAR(50) NOT NULL DEFAULT 'free' COMMENT 'free, premium_student, college',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT 'active, cancelled, expired, trialing',
    ai_chat_daily_count INT NOT NULL DEFAULT 0 COMMENT 'Number of AI chat uses today',
    ai_chat_daily_reset DATE NOT NULL DEFAULT (UTC_DATE()) COMMENT 'Date when daily count resets',
    started_at TIMESTAMP NULL COMMENT 'When subscription started',
    expires_at TIMESTAMP NULL COMMENT 'When subscription expires',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_plan (plan),
    INDEX idx_status (status),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create ai_usage_events table for tracking API costs
CREATE TABLE IF NOT EXISTS ai_usage_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    endpoint VARCHAR(100) NOT NULL COMMENT 'AI endpoint used',
    plan VARCHAR(50) NOT NULL COMMENT 'Plan at time of usage',
    cost_inr DECIMAL(10, 2) NOT NULL DEFAULT 0.50 COMMENT 'Cost in INR for this call',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at),
    INDEX idx_endpoint (endpoint)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
