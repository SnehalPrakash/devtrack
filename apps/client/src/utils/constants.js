export const ISSUE_STATUSES = [
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
];

export const ISSUE_PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const STATUS_LABEL_MAP = Object.fromEntries(
  ISSUE_STATUSES.map((item) => [item.value, item.label])
);

export const PRIORITY_LABEL_MAP = Object.fromEntries(
  ISSUE_PRIORITIES.map((item) => [item.value, item.label])
);

export function formatDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Formats an API or network error into a clear user-facing message.
 */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (Array.isArray(error.details) && error.details.length > 0) {
    return error.details.map((d) => d.message).join(' • ');
  }
  return error.message || fallback;
}
