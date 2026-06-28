USE learnova_ai;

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

INSERT INTO subscriptions (user_id, plan, status, started_at)
SELECT u.id, 'free', 'active', UTC_TIMESTAMP()
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.user_id = u.id);
