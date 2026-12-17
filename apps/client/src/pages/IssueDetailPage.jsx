import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as commentsApi from '../api/comments.api.js';
import * as issuesApi from '../api/issues.api.js';
import * as projectsApi from '../api/projects.api.js';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  formatDateTime,
  getErrorMessage,
} from '../utils/constants.js';

export function IssueDetailPage() {
  const { issueId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [issue, setIssue] = useState(null);
  const [members, setMembers] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const [commentBody, setCommentBody] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const loadIssueData = useCallback(async () => {
    setLoading(true);
    setPageError('');
    try {
      const [issueData, commentsData] = await Promise.all([
        issuesApi.getIssue(issueId),
        commentsApi.listIssueComments(issueId),
      ]);

      setIssue(issueData.issue);
      setEditTitle(issueData.issue.title);
      setEditDescription(issueData.issue.description || '');
      setComments(commentsData.comments);

      const projectId = issueData.issue.project?.id || issueData.issue.project?._id;
      if (projectId) {
        const projData = await projectsApi.getProject(projectId);
        setMembers(projData.project.members || []);
      }
    } catch (err) {
      setPageError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [issueId]);

  useEffect(() => {
    loadIssueData();
  }, [loadIssueData]);

  if (loading) return <LoadingState message="Loading issue..." />;
  if (pageError) return <ErrorState message={pageError} onRetry={loadIssueData} />;
  if (!issue) return <ErrorState message="Issue not found." />;

  const projectId = issue.project?.id || issue.project?._id;
  const projectKey = issue.project?.key || 'ISSUE';
  const isOwner = String(issue.project?.owner) === String(user?.id);
  const isReporter = String(issue.reporter?.id || issue.reporter?._id) === String(user?.id);
  const canDeleteIssue = isOwner || isReporter;

  async function handleQuickUpdate(patch) {
    setActionError('');
    setActionMessage('');
    try {
      const data = await issuesApi.updateIssue(issueId, patch);
      setIssue(data.issue);
      setActionMessage('Issue updated.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function handleSaveDetails(event) {
    event.preventDefault();
    setActionError('');
    setActionMessage('');
    setSaving(true);
    try {
      const data = await issuesApi.updateIssue(issueId, {
        title: editTitle,
        description: editDescription,
      });
      setIssue(data.issue);
      setEditing(false);
      setActionMessage('Issue details saved.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteIssue() {
    if (!window.confirm('Delete this issue and all of its comments?')) return;
    setActionError('');
    try {
      await issuesApi.deleteIssue(issueId);
      navigate(projectId ? `/projects/${projectId}` : '/projects', { replace: true });
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function handleAddComment(event) {
    event.preventDefault();
    setActionError('');
    setPostingComment(true);
    try {
      const data = await commentsApi.createComment(issueId, commentBody);
      setComments((prev) => [...prev, data.comment]);
      setCommentBody('');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setPostingComment(false);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm('Delete this comment?')) return;
    setActionError('');
    try {
      await commentsApi.deleteComment(commentId);
      setComments((prev) => prev.filter((c) => (c.id || c._id) !== commentId));
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  return (
    <div className="stack-md">
      <div className="muted">
        {projectId ? (
          <Link to={`/projects/${projectId}`}>← Back to {issue.project?.name}</Link>
        ) : (
          <Link to="/projects">← Back to Projects</Link>
        )}
      </div>

      <div className="page-header">
        <div className="stack-sm">
          <div className="row">
            <span className="badge badge-key">
              {projectKey}-{issue.issueNumber}
            </span>
            <StatusBadge status={issue.status} />
            <PriorityBadge priority={issue.priority} />
          </div>
          <h1 className="page-title">{issue.title}</h1>
          <div className="muted">
            Reported by {issue.reporter?.name || 'Unknown'} • Updated {formatDateTime(issue.updatedAt)}
          </div>
        </div>

        <div className="row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setEditing((prev) => !prev)}
          >
            {editing ? 'Cancel Edit' : 'Edit'}
          </button>
          {canDeleteIssue && (
            <button type="button" className="btn btn-danger" onClick={handleDeleteIssue}>
              Delete Issue
            </button>
          )}
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      <div className="grid-two-col">
        <div className="stack-md">
          {editing ? (
            <form className="card stack-sm" onSubmit={handleSaveDetails}>
              <strong>Edit Issue</strong>
              <div className="form-group">
                <label htmlFor="edit-issue-title">Title</label>
                <input
                  id="edit-issue-title"
                  className="input"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  minLength={3}
                  maxLength={160}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-issue-desc">Description</label>
                <textarea
                  id="edit-issue-desc"
                  className="textarea"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  maxLength={5000}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          ) : (
            <div className="card stack-sm">
              <strong>Description</strong>
              <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                {issue.description || 'No description provided.'}
              </p>
            </div>
          )}

          <div className="card stack-md">
            <strong>Comments ({comments.length})</strong>

            {comments.length === 0 ? (
              <EmptyState
                title="No comments yet"
                description="Start the discussion below."
              />
            ) : (
              <div className="stack-sm">
                {comments.map((comment) => {
                  const commentId = comment.id || comment._id;
                  const isAuthor =
                    String(comment.author?.id || comment.author?._id) === String(user?.id);
                  return (
                    <div key={commentId} className="comment-item stack-sm">
                      <div className="row-between">
                        <div>
                          <strong>{comment.author?.name || 'Member'}</strong>{' '}
                          <span className="muted">• {formatDateTime(comment.createdAt)}</span>
                        </div>
                        {(isAuthor || isOwner) && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDeleteComment(commentId)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{comment.body}</div>
                    </div>
                  );
                })}
              </div>
            )}

            <form className="stack-sm" onSubmit={handleAddComment}>
              <div className="form-group">
                <label htmlFor="comment-body">Add a comment</label>
                <textarea
                  id="comment-body"
                  className="textarea"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Share updates, root cause, or next steps..."
                  maxLength={2000}
                  required
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary" disabled={postingComment}>
                  {postingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <aside className="card stack-sm">
          <strong>Triage & Assignment</strong>

          <div className="form-group">
            <label htmlFor="detail-status">Status</label>
            <select
              id="detail-status"
              className="select"
              value={issue.status}
              onChange={(e) => handleQuickUpdate({ status: e.target.value })}
            >
              {ISSUE_STATUSES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="detail-priority">Priority</label>
            <select
              id="detail-priority"
              className="select"
              value={issue.priority}
              onChange={(e) => handleQuickUpdate({ priority: e.target.value })}
            >
              {ISSUE_PRIORITIES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="detail-assignee">Assignee</label>
            <select
              id="detail-assignee"
              className="select"
              value={issue.assignee ? issue.assignee.id || issue.assignee._id : ''}
              onChange={(e) => handleQuickUpdate({ assigneeId: e.target.value || null })}
            >
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.id || member._id} value={member.id || member._id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
          </div>
        </aside>
      </div>
    </div>
  );
}
