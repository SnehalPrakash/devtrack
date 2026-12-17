import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import * as issuesApi from '../api/issues.api.js';
import * as projectsApi from '../api/projects.api.js';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { IssueForm } from '../components/IssueForm.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  formatDateTime,
  getErrorMessage,
} from '../utils/constants.js';

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loadingProject, setLoadingProject] = useState(true);
  const [loadingIssues, setLoadingIssues] = useState(true);
  const [pageError, setPageError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    assignee: '',
  });

  const [showIssueForm, setShowIssueForm] = useState(false);
  const [showEditProject, setShowEditProject] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingProject, setSavingProject] = useState(false);

  const [memberEmail, setMemberEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const loadProject = useCallback(async () => {
    setLoadingProject(true);
    setPageError('');
    try {
      const data = await projectsApi.getProject(projectId);
      setProject(data.project);
      setEditName(data.project.name);
      setEditDescription(data.project.description || '');
    } catch (err) {
      setPageError(getErrorMessage(err));
    } finally {
      setLoadingProject(false);
    }
  }, [projectId]);

  const loadIssues = useCallback(
    async (activeFilters) => {
      setLoadingIssues(true);
      setActionError('');
      try {
        const data = await issuesApi.listProjectIssues(projectId, activeFilters);
        setIssues(data.issues);
      } catch (err) {
        setActionError(getErrorMessage(err));
      } finally {
        setLoadingIssues(false);
      }
    },
    [projectId]
  );

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  useEffect(() => {
    loadIssues({
      status: filters.status,
      priority: filters.priority,
      assignee: filters.assignee,
      search: filters.search,
    });
  }, [loadIssues, filters.status, filters.priority, filters.assignee, filters.search]);

  if (loadingProject) return <LoadingState message="Loading project..." />;
  if (pageError) return <ErrorState message={pageError} onRetry={loadProject} />;
  if (!project) return <ErrorState message="Project not found." />;

  const isOwner = String(project.owner?.id || project.owner?._id) === String(user?.id);
  const members = project.members || [];

  async function handleCreateIssue(payload) {
    const data = await issuesApi.createIssue(projectId, payload);
    setIssues((prev) => [data.issue, ...prev]);
    setShowIssueForm(false);
    setActionMessage(`Created issue ${project.key}-${data.issue.issueNumber}.`);
  }

  async function handleSaveProject(event) {
    event.preventDefault();
    setActionError('');
    setActionMessage('');
    setSavingProject(true);
    try {
      const data = await projectsApi.updateProject(projectId, {
        name: editName,
        description: editDescription,
      });
      setProject(data.project);
      setShowEditProject(false);
      setActionMessage('Project updated.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSavingProject(false);
    }
  }

  async function handleDeleteProject() {
    if (!window.confirm(`Delete project "${project.name}" and all its issues? This cannot be undone.`)) {
      return;
    }
    setActionError('');
    try {
      await projectsApi.deleteProject(projectId);
      navigate('/projects', { replace: true });
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  async function handleAddMember(event) {
    event.preventDefault();
    setActionError('');
    setActionMessage('');
    setAddingMember(true);
    try {
      const data = await projectsApi.addProjectMember(projectId, memberEmail);
      setProject(data.project);
      setMemberEmail('');
      setActionMessage('Member added to project.');
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setAddingMember(false);
    }
  }

  async function handleRemoveMember(memberId, memberName) {
    if (!window.confirm(`Remove ${memberName} from this project?`)) return;
    setActionError('');
    setActionMessage('');
    try {
      const data = await projectsApi.removeProjectMember(projectId, memberId);
      setProject(data.project);
      setActionMessage(`Removed ${memberName} from project.`);
      loadIssues(filters);
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  function clearFilters() {
    setFilters({ search: '', status: '', priority: '', assignee: '' });
  }

  return (
    <div className="stack-md">
      <div className="muted">
        <Link to="/projects">← Back to Projects</Link>
      </div>

      <div className="page-header">
        <div>
          <div className="row">
            <span className="badge badge-key">{project.key}</span>
            <h1 className="page-title">{project.name}</h1>
          </div>
          <p className="page-subtitle">{project.description || 'No project description.'}</p>
        </div>

        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowIssueForm((prev) => !prev)}
          >
            {showIssueForm ? 'Close Issue Form' : 'Report Issue'}
          </button>
          {isOwner && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowEditProject((prev) => !prev)}
              >
                {showEditProject ? 'Cancel Edit' : 'Edit Project'}
              </button>
              <button type="button" className="btn btn-danger" onClick={handleDeleteProject}>
                Delete Project
              </button>
            </>
          )}
        </div>
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}
      {actionMessage && <div className="alert alert-success">{actionMessage}</div>}

      {showEditProject && isOwner && (
        <form className="card stack-sm" onSubmit={handleSaveProject}>
          <strong>Edit Project</strong>
          <div className="form-group">
            <label htmlFor="edit-project-name">Name</label>
            <input
              id="edit-project-name"
              className="input"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              minLength={2}
              maxLength={100}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-project-desc">Description</label>
            <textarea
              id="edit-project-desc"
              className="textarea"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              maxLength={1000}
            />
          </div>
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={savingProject}>
              {savingProject ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      {showIssueForm && (
        <IssueForm
          members={members}
          onSubmit={handleCreateIssue}
          onCancel={() => setShowIssueForm(false)}
        />
      )}

      <div className="grid-two-col">
        <div className="stack-md">
          <div className="card stack-sm">
            <strong>Filter Issues</strong>
            <div className="filter-bar">
              <div className="form-group">
                <label htmlFor="filter-search">Search</label>
                <input
                  id="filter-search"
                  className="input"
                  value={filters.search}
                  onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                  placeholder="Title or description..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="filter-status">Status</label>
                <select
                  id="filter-status"
                  className="select"
                  value={filters.status}
                  onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
                >
                  <option value="">All</option>
                  {ISSUE_STATUSES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="filter-priority">Priority</label>
                <select
                  id="filter-priority"
                  className="select"
                  value={filters.priority}
                  onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
                >
                  <option value="">All</option>
                  {ISSUE_PRIORITIES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="filter-assignee">Assignee</label>
                <select
                  id="filter-assignee"
                  className="select"
                  value={filters.assignee}
                  onChange={(e) => setFilters((prev) => ({ ...prev, assignee: e.target.value }))}
                >
                  <option value="">Anyone</option>
                  <option value="unassigned">Unassigned</option>
                  {members.map((member) => (
                    <option key={member.id || member._id} value={member.id || member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear
              </button>
            </div>
          </div>

          {loadingIssues ? (
            <LoadingState message="Loading issues..." />
          ) : issues.length === 0 ? (
            <EmptyState
              title="No matching issues"
              description="Adjust your filters or report a new issue for this project."
            />
          ) : (
            <div className="card table-wrap">
              <table className="issues-table">
                <thead>
                  <tr>
                    <th>Key</th>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assignee</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue.id || issue._id}>
                      <td>
                        <span className="badge badge-key">
                          {project.key}-{issue.issueNumber}
                        </span>
                      </td>
                      <td>
                        <Link to={`/issues/${issue.id || issue._id}`}>{issue.title}</Link>
                      </td>
                      <td>
                        <StatusBadge status={issue.status} />
                      </td>
                      <td>
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td>{issue.assignee ? issue.assignee.name : 'Unassigned'}</td>
                      <td className="muted">{formatDateTime(issue.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="card stack-sm">
          <strong>Project Members ({members.length})</strong>
          <div className="stack-sm">
            {members.map((member) => {
              const memberId = member.id || member._id;
              const memberIsOwner =
                String(memberId) === String(project.owner?.id || project.owner?._id);
              return (
                <div key={memberId} className="row-between">
                  <div>
                    <div>
                      <strong>{member.name}</strong> {memberIsOwner && <span className="muted">(Owner)</span>}
                    </div>
                    <div className="muted">{member.email}</div>
                  </div>
                  {isOwner && !memberIsOwner && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleRemoveMember(memberId, member.name)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {isOwner && (
            <form className="stack-sm" onSubmit={handleAddMember}>
              <div className="form-group">
                <label htmlFor="add-member-email">Add Member by Email</label>
                <input
                  id="add-member-email"
                  type="email"
                  className="input"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="teammate@example.com"
                  required
                />
              </div>
              <button type="submit" className="btn btn-secondary" disabled={addingMember}>
                {addingMember ? 'Adding...' : 'Add Member'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
