import { useState } from 'react';
import { ISSUE_PRIORITIES, ISSUE_STATUSES, getErrorMessage } from '../utils/constants.js';

export function IssueForm({ members, onSubmit, onCancel }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [assigneeId, setAssigneeId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmit({
        title,
        description,
        status,
        priority,
        assigneeId: assigneeId || null,
      });
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setAssigneeId('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card stack-sm" onSubmit={handleSubmit}>
      <div className="row-between">
        <strong>Report New Issue</strong>
        {onCancel && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label htmlFor="issue-title">Title</label>
        <input
          id="issue-title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short, specific summary (min 3 characters)"
          minLength={3}
          maxLength={160}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="issue-description">Description</label>
        <textarea
          id="issue-description"
          className="textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Steps to reproduce, expected behavior, or context"
          maxLength={5000}
        />
      </div>

      <div className="grid-stats">
        <div className="form-group">
          <label htmlFor="issue-status">Status</label>
          <select
            id="issue-status"
            className="select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {ISSUE_STATUSES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="issue-priority">Priority</label>
          <select
            id="issue-priority"
            className="select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {ISSUE_PRIORITIES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="issue-assignee">Assignee</label>
          <select
            id="issue-assignee"
            className="select"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
          >
            <option value="">Unassigned</option>
            {members.map((member) => (
              <option key={member.id || member._id} value={member.id || member._id}>
                {member.name} ({member.email})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="row">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create Issue'}
        </button>
      </div>
    </form>
  );
}
