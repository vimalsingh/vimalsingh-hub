const SHORT_MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatShortDate(date: Date): string {
  return SHORT_MONTH_FORMATTER.format(date);
}

export function formatMonthYear(date: Date): string {
  return MONTH_YEAR_FORMATTER.format(date);
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getUtcYear(date: Date): number {
  return date.getUTCFullYear();
}
