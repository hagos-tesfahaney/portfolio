const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatCalendarDate(value) {
  if (!value) return '';
  const isoMatch = /^(\d{4}-\d{2}-\d{2})/.exec(String(value).trim());
  if (!isoMatch) return String(value);

  const parsed = new Date(`${isoMatch[1]}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return DATE_FORMATTER.format(parsed);
}

export function formatEducationPeriod(edu) {
  if (!edu) return '';
  const startLabel = edu.start_date
    ? formatCalendarDate(edu.start_date)
    : edu.start_year
      ? String(edu.start_year)
      : '';

  const endLabel = edu.end_date
    ? formatCalendarDate(edu.end_date)
    : edu.end_year
      ? String(edu.end_year)
      : 'Present';

  return startLabel ? `${startLabel} – ${endLabel}` : endLabel;
}
