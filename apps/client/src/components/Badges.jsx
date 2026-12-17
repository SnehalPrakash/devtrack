import { PRIORITY_LABEL_MAP, STATUS_LABEL_MAP } from '../utils/constants.js';

export function StatusBadge({ status }) {
  return (
    <span className={`badge status-${status}`}>
      {STATUS_LABEL_MAP[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge priority-${priority}`}>
      {PRIORITY_LABEL_MAP[priority] || priority}
    </span>
  );
}
