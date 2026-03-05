CREATE DATABASE IF NOT EXISTS taskmanager;
USE taskmanager;

CREATE TABLE IF NOT EXISTS tasks (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    title      VARCHAR(255) NOT NULL,
    description TEXT,
    priority   ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL DEFAULT 'MEDIUM',
    status     ENUM('TODO', 'IN_PROGRESS', 'DONE') NOT NULL DEFAULT 'TODO',
    due_date   DATE,
    created_at DATETIME NOT NULL
);

-- Sample data
INSERT INTO tasks (title, description, priority, status, due_date, created_at) VALUES
('Set up project repository',  'Initialize git repo and add initial project files.',           'HIGH',   'DONE',        '2024-01-10', NOW()),
('Design database schema',     'Create ERD and write schema SQL for the tasks table.',         'HIGH',   'DONE',        '2024-01-12', NOW()),
('Build REST API',             'Implement Spring Boot REST endpoints for full CRUD.',           'HIGH',   'IN_PROGRESS', '2024-01-20', NOW()),
('Create frontend UI',         'Build the HTML/CSS/JS interface to consume the API.',          'MEDIUM', 'TODO',        '2024-01-25', NOW()),
('Write unit tests',           'Add JUnit tests for all service layer methods.',               'MEDIUM', 'TODO',        '2024-01-28', NOW()),
('Deploy to production',       'Provision server, configure env vars, and deploy the app.',   'LOW',    'TODO',        '2024-02-01', NOW());
