-- Hagos Tesfahaney Portfolio Database Schema (MySQL 8+)
-- Character set: utf8mb4 for full Unicode & emoji support
-- Matches DB_NAME in backend/.env (currently `my-portfolio`). Rename below if you change DB_NAME.

CREATE DATABASE IF NOT EXISTS `my-portfolio`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `my-portfolio`;

-- 0. Migration tracking (matches migrate.js)
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  filename VARCHAR(255) NOT NULL,
  executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_schema_migrations_filename (filename)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 1. Admins (JWT Authentication & RBAC)
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'editor') NOT NULL DEFAULT 'admin',
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. About Profile (single-row profile content)
CREATE TABLE IF NOT EXISTS about_profile (
  id TINYINT UNSIGNED NOT NULL,
  greeting VARCHAR(120) NOT NULL DEFAULT 'Hello, I''m',
  full_name VARCHAR(120) NOT NULL DEFAULT 'Hagos Tesfahaney',
  hero_badge_text VARCHAR(160) NOT NULL DEFAULT 'Full-Stack Development & AI Integration',
  headline_prefix VARCHAR(180) NOT NULL DEFAULT 'Building digital experiences through',
  headline_highlight VARCHAR(120) NOT NULL DEFAULT 'code & AI.',
  short_bio VARCHAR(400) NOT NULL,
  about_heading VARCHAR(180) NOT NULL DEFAULT 'A little about what I do.',
  about_summary TEXT NOT NULL,
  extended_bio TEXT NULL,
  cv_url VARCHAR(500) NULL,
  cv_filename VARCHAR(255) NULL,
  profile_image_url VARCHAR(500) NULL,
  location VARCHAR(160) NULL,
  years_experience INT UNSIGNED NOT NULL DEFAULT 3,
  projects_completed INT UNSIGNED NOT NULL DEFAULT 18,
  technologies_used INT UNSIGNED NOT NULL DEFAULT 20,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Focus Areas (About pillar cards: Software Development, AI, Problem Solving)
CREATE TABLE IF NOT EXISTS focus_areas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  description VARCHAR(300) NOT NULL DEFAULT '',
  icon VARCHAR(60) NOT NULL DEFAULT 'Laptop',
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_focus_areas_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Skills
CREATE TABLE IF NOT EXISTS skills (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  category ENUM('Frontend', 'Backend', 'AI & Data', 'Database', 'Tools') NOT NULL DEFAULT 'Frontend',
  description VARCHAR(300) NOT NULL DEFAULT '',
  proficiency TINYINT UNSIGNED NOT NULL DEFAULT 80,
  icon VARCHAR(80) NOT NULL DEFAULT 'Code2',
  is_featured_hero TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_skills_name (name),
  KEY idx_skills_category (category),
  KEY idx_skills_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Projects
CREATE TABLE IF NOT EXISTS projects (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(160) NOT NULL,
  slug VARCHAR(180) NOT NULL,
  short_description VARCHAR(320) NOT NULL,
  full_description TEXT NOT NULL,
  category ENUM('Full-Stack', 'AI & ML', 'Backend', 'Frontend') NOT NULL DEFAULT 'Full-Stack',
  tech_stack JSON NOT NULL,
  image_url VARCHAR(500) NULL,
  live_url VARCHAR(500) NULL,
  github_url VARCHAR(500) NULL,
  highlights JSON NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('completed', 'in_progress', 'archived') NOT NULL DEFAULT 'completed',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_featured (is_featured),
  KEY idx_projects_category (category),
  KEY idx_projects_sort (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Experience
CREATE TABLE IF NOT EXISTS experiences (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role VARCHAR(140) NOT NULL,
  company VARCHAR(140) NOT NULL,
  location VARCHAR(140) NOT NULL DEFAULT 'Remote',
  employment_type VARCHAR(60) NOT NULL DEFAULT 'Full-time',
  start_date DATE NOT NULL,
  end_date DATE NULL,
  is_current TINYINT(1) NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  highlights JSON NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_experiences_sort (sort_order, start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Education
CREATE TABLE IF NOT EXISTS educations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  degree VARCHAR(160) NOT NULL,
  institution VARCHAR(180) NOT NULL,
  location VARCHAR(140) NOT NULL DEFAULT '',
  field_of_study VARCHAR(160) NOT NULL DEFAULT '',
  start_date DATE NULL,
  end_date DATE NULL,
  start_year SMALLINT UNSIGNED NOT NULL,
  end_year SMALLINT UNSIGNED NULL,
  grade VARCHAR(60) NULL,
  description TEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_educations_sort (sort_order, start_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('unread', 'read', 'replied', 'archived') NOT NULL DEFAULT 'unread',
  ip_address VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contact_status (status),
  KEY idx_contact_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Site Settings (key-value store for branding, socials, availability)
CREATE TABLE IF NOT EXISTS site_settings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key VARCHAR(100) NOT NULL,
  setting_value TEXT NOT NULL,
  setting_group VARCHAR(60) NOT NULL DEFAULT 'general',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_site_settings_key (setting_key),
  KEY idx_site_settings_group (setting_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
