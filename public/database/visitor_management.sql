-- Visitor Management System Database Schema

-- Create Database
CREATE DATABASE IF NOT EXISTS visitor_management;
USE visitor_management;

-- Admin Table
CREATE TABLE IF NOT EXISTS admin (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Administrator', 'Security Guard') DEFAULT 'Security Guard',
    email VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Visitor Table
CREATE TABLE IF NOT EXISTS visitor (
    id INT PRIMARY KEY AUTO_INCREMENT,
    visitor_id VARCHAR(50) UNIQUE NOT NULL,
    visitor_name VARCHAR(100) NOT NULL,
    mobile VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    company VARCHAR(100) NOT NULL,
    purpose VARCHAR(200) NOT NULL,
    person_to_meet VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    visit_date DATE NOT NULL,
    check_in DATETIME DEFAULT NULL,
    check_out DATETIME DEFAULT NULL,
    id_type VARCHAR(50) NOT NULL,
    id_number VARCHAR(50) NOT NULL,
    status ENUM('Inside', 'Exited') DEFAULT 'Inside',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    updated_by INT,
    FOREIGN KEY (created_by) REFERENCES admin(id) ON DELETE SET NULL,
    FOREIGN KEY (updated_by) REFERENCES admin(id) ON DELETE SET NULL,
    INDEX idx_visitor_id (visitor_id),
    INDEX idx_mobile (mobile),
    INDEX idx_visit_date (visit_date),
    INDEX idx_status (status),
    INDEX idx_check_in (check_in)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity Log Table (Optional - for audit trail)
CREATE TABLE IF NOT EXISTS activity_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100),
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES admin(id) ON DELETE SET NULL,
    INDEX idx_created_at (created_at),
    INDEX idx_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Demo Admin Users
INSERT INTO admin (name, username, password, role, email) VALUES
('Admin User', 'admin', 'admin123', 'Administrator', 'admin@tssez.com'),
('Security Guard', 'guard1', 'guard123', 'Security Guard', 'guard@tssez.com');

-- Insert Sample Visitor Data (Optional)
INSERT INTO visitor (visitor_id, visitor_name, mobile, email, company, purpose, person_to_meet, department, visit_date, check_in, id_type, id_number, status) VALUES
('VIS202401001', 'John Doe', '9876543210', 'john.doe@example.com', 'ABC Corporation', 'Meeting', 'Mr. Sharma', 'HR', '2024-01-10', '2024-01-10 09:30:00', 'Passport', 'A12345678', 'Exited');

-- Create Views for Reports
CREATE OR REPLACE VIEW daily_visitor_count AS
SELECT 
    DATE(visit_date) as visit_date,
    COUNT(*) as total_visitors,
    SUM(CASE WHEN status = 'Inside' THEN 1 ELSE 0 END) as inside_visitors,
    SUM(CASE WHEN status = 'Exited' THEN 1 ELSE 0 END) as exited_visitors
FROM visitor
GROUP BY DATE(visit_date)
ORDER BY visit_date DESC;

CREATE OR REPLACE VIEW visitor_by_company AS
SELECT 
    company,
    COUNT(*) as visitor_count,
    COUNT(DISTINCT visitor_name) as unique_visitors,
    COUNT(CASE WHEN status = 'Inside' THEN 1 END) as currently_inside
FROM visitor
GROUP BY company
ORDER BY visitor_count DESC;

-- Create Indexes for Better Performance
CREATE INDEX idx_visitor_email ON visitor(email);
CREATE INDEX idx_visitor_company ON visitor(company);
CREATE INDEX idx_visitor_status_date ON visitor(status, visit_date);
CREATE INDEX idx_visitor_checkin_date ON visitor(DATE(check_in));
