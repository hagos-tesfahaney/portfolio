-- Migration 002: Add description column to skills (idempotent) and remove unused stack entries

SET @col_exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'skills'
    AND COLUMN_NAME = 'description'
);

SET @alter_sql := IF(
  @col_exists = 0,
  'ALTER TABLE skills ADD COLUMN description VARCHAR(300) NOT NULL DEFAULT '''' AFTER category',
  'SELECT 1'
);

PREPARE stmt FROM @alter_sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

DELETE FROM skills WHERE name IN ('Python', 'FastAPI', 'Docker');
