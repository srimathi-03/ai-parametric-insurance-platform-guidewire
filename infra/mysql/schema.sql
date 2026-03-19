-- AI-Powered Parametric Insurance Platform (Gig Workers)
-- MySQL schema

CREATE TABLE IF NOT EXISTS Workers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  city VARCHAR(80) NULL,
  latitude DECIMAL(9,6) NULL,
  longitude DECIMAL(9,6) NULL,
  role ENUM('worker', 'admin') NOT NULL DEFAULT 'worker',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Policies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  worker_id INT NOT NULL,
  coverage_amount DECIMAL(12,2) NOT NULL,
  premium DECIMAL(12,2) NOT NULL,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  status ENUM('ACTIVE', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_policies_worker_dates (worker_id, start_date, end_date),
  CONSTRAINT fk_policies_worker
    FOREIGN KEY (worker_id) REFERENCES Workers(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS EnvironmentalEvents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_type VARCHAR(120) NOT NULL,
  city VARCHAR(80) NULL,
  latitude DECIMAL(9,6) NULL,
  longitude DECIMAL(9,6) NULL,
  rainfall_mm DECIMAL(10,2) NOT NULL,
  temperature_c DECIMAL(10,2) NOT NULL,
  aqi DECIMAL(10,2) NOT NULL,
  risk_score DECIMAL(6,2) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_events_created_at (created_at),
  INDEX idx_events_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Claims (
  id INT AUTO_INCREMENT PRIMARY KEY,
  policy_id INT NOT NULL,
  environmental_event_id INT NOT NULL,
  claim_amount DECIMAL(12,2) NOT NULL,
  risk_score DECIMAL(6,2) NOT NULL,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  payout_status ENUM('NOT_PAID', 'PAID') NOT NULL DEFAULT 'NOT_PAID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_claim_policy_event (policy_id, environmental_event_id),
  INDEX idx_claims_status (status),
  INDEX idx_claims_event (environmental_event_id),
  CONSTRAINT fk_claims_policy
    FOREIGN KEY (policy_id) REFERENCES Policies(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_claims_event
    FOREIGN KEY (environmental_event_id) REFERENCES EnvironmentalEvents(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS Transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  claim_id INT NOT NULL,
  razorpay_order_id VARCHAR(120) NULL,
  payment_id VARCHAR(120) NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  status VARCHAR(50) NOT NULL DEFAULT 'SIMULATED_SUCCESS',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_transactions_claim (claim_id),
  CONSTRAINT fk_transactions_claim
    FOREIGN KEY (claim_id) REFERENCES Claims(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

