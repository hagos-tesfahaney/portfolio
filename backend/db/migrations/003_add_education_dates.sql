-- Migration 003: Add full start_date and end_date columns to educations (idempotent)

SET @has_start_date := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'educations'
    AND COLUMN_NAME = 'start_date'
);

SET @sql_start := IF(
  @has_start_date = 0,
  'ALTER TABLE educations ADD COLUMN start_date DATE NULL AFTER field_of_study',
  'SELECT 1'
);

PREPARE stmt_start FROM @sql_start;
EXECUTE stmt_start;
DEALLOCATE PREPARE stmt_start;

SET @has_end_date := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'educations'
    AND COLUMN_NAME = 'end_date'
);

SET @sql_end := IF(
  @has_end_date = 0,
  'ALTER TABLE educations ADD COLUMN end_date DATE NULL AFTER start_date',
  'SELECT 1'
);

PREPARE stmt_end FROM @sql_end;
EXECUTE stmt_end;
DEALLOCATE PREPARE stmt_end;
