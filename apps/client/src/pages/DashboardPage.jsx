import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as dashboardApi from '../api/dashboard.api.js';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews.jsx';
import { ISSUE_STATUSES, formatDateTime, getErrorMessage } from '../utils/constants.js';

export function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getDashboard();
      setSummary(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <LoadingState message="Loading dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />;

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview across projects you belong to.</p>
        </div>
        <Link to="/projects" className="btn btn-primary">
          View Projects
        </Link>
      </div>

      <div className="grid-stats">
        <div className="card">
          <div className="stat-label">Projects</div>
          <div className="stat-value">{summary.projectCount}</div>
        </div>
        <div className="card">
          <div className="stat-label">Open Issues</div>
          <div className="stat-value">{summary.openIssuesCount}</div>
        </div>
        <div className="card">
          <div className="stat-label">Assigned to Me (Open)</div>
          <div className="stat-value">{summary.assignedToMeCount}</div>
        </div>
      </div>

      <div className="card stack-sm">
        <strong>Issues by Status</strong>
        <div className="row">
          {ISSUE_STATUSES.map((item) => (
            <div key={item.value} className="row">
              <StatusBadge status={item.value} />
              <strong>{summary.issuesByStatus?.[item.value] ?? 0}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="stack-sm">
        <strong>Recent Issues</strong>
        {summary.recentIssues.length === 0 ? (
          <EmptyState
            title="No issues yet"
            description="Create a project and report your first issue to see activity here."
            action={
              <Link to="/projects" className="btn btn-primary btn-sm">
                Go to Projects
              </Link>
            }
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
                {summary.recentIssues.map((issue) => (
                  <tr key={issue.id || issue._id}>
                    <td>
                      <span className="badge badge-key">
                        {issue.project?.key}-{issue.issueNumber}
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
    </div>
  );
}
