
-- ============================================================
-- ContribMap — Complete Schema Reset
-- Run the entire script at once in MySQL Workbench
-- ============================================================

CREATE DATABASE IF NOT EXISTS contribmap
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE contribmap;

-- Drop all tables in reverse FK order
DROP TABLE IF EXISTS issue_skills;
DROP TABLE IF EXISTS issue_labels;
DROP TABLE IF EXISTS bookmarks;
DROP TABLE IF EXISTS issues;
DROP TABLE IF EXISTS repositories;
DROP TABLE IF EXISTS user_skills;
DROP TABLE IF EXISTS user_preferences;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS users;

-- users
CREATE TABLE users (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(100) NOT NULL,
    email            VARCHAR(255) NOT NULL UNIQUE,
    password_hash    VARCHAR(255) NOT NULL,
    experience_level ENUM('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner',
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- skills
CREATE TABLE skills (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL UNIQUE,
    category   VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- user_skills
CREATE TABLE user_skills (
    user_id  BIGINT UNSIGNED NOT NULL,
    skill_id INT    UNSIGNED NOT NULL,
    PRIMARY KEY (user_id, skill_id),
    CONSTRAINT fk_us_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    CONSTRAINT fk_us_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- repositories
CREATE TABLE repositories (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    github_repo_id   BIGINT UNSIGNED UNIQUE,
    full_name        VARCHAR(350) NOT NULL,
    description      TEXT,
    html_url         VARCHAR(500) NOT NULL,
    primary_language VARCHAR(100),
    stars            INT UNSIGNED NOT NULL DEFAULT 0,
    updated_at       DATETIME,
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_repo_language (primary_language),
    INDEX idx_repo_updated  (updated_at)
) ENGINE=InnoDB;

-- issues
CREATE TABLE issues (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    github_issue_id     BIGINT UNSIGNED NOT NULL UNIQUE,
    repository_id       BIGINT UNSIGNED NOT NULL,
    title               VARCHAR(500) NOT NULL,
    body_excerpt        MEDIUMTEXT,
    html_url            VARCHAR(500) NOT NULL,
    state               ENUM('open','closed') NOT NULL DEFAULT 'open',
    labels              JSON,
    difficulty_estimate VARCHAR(50),
    github_updated_at   DATETIME,
    fetched_at          TIMESTAMP NULL DEFAULT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_issues_repo FOREIGN KEY (repository_id) REFERENCES repositories(id) ON DELETE CASCADE,
    INDEX idx_issues_state   (state),
    INDEX idx_issues_updated (github_updated_at),
    INDEX idx_issues_fetched (fetched_at)
) ENGINE=InnoDB;

-- issue_skills
CREATE TABLE issue_skills (
    issue_id BIGINT UNSIGNED NOT NULL,
    skill_id INT    UNSIGNED NOT NULL,
    PRIMARY KEY (issue_id, skill_id),
    CONSTRAINT fk_is_issue FOREIGN KEY (issue_id) REFERENCES issues(id)  ON DELETE CASCADE,
    CONSTRAINT fk_is_skill FOREIGN KEY (skill_id) REFERENCES skills(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- bookmarks
CREATE TABLE bookmarks (
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT UNSIGNED NOT NULL,
    issue_id   BIGINT UNSIGNED NOT NULL,
    status     ENUM('interested','in_progress','completed') NOT NULL DEFAULT 'interested',
    notes      TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_issue (user_id, issue_id),
    INDEX idx_bm_status (user_id, status),
    CONSTRAINT fk_bm_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    CONSTRAINT fk_bm_issue FOREIGN KEY (issue_id) REFERENCES issues(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed skills
INSERT INTO skills (name, category) VALUES
    ('HTML',          'Frontend'),
    ('CSS',           'Frontend'),
    ('JavaScript',    'Programming Language'),
    ('TypeScript',    'Programming Language'),
    ('React',         'Frontend'),
    ('Node.js',       'Backend'),
    ('Express.js',    'Backend'),
    ('Python',        'Programming Language'),
    ('Java',          'Programming Language'),
    ('C++',           'Programming Language'),
    ('MySQL',         'Database'),
    ('PostgreSQL',    'Database'),
    ('MongoDB',       'Database'),
    ('Git',           'Developer Tools'),
    ('GitHub',        'Developer Tools'),
    ('REST API',      'Backend'),
    ('Testing',       'Quality Assurance'),
    ('Documentation', 'Other'),
    ('Accessibility', 'Frontend'),
    ('Go',            'Programming Language'),
    ('Rust',          'Programming Language'),
    ('PHP',           'Programming Language'),
    ('Ruby',          'Programming Language'),
    ('SQL',           'Database')
ON DUPLICATE KEY UPDATE category = VALUES(category);

-- Verify
SHOW TABLES;
SELECT id, name, category FROM skills ORDER BY name;