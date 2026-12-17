import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as projectsApi from '../api/projects.api.js';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/constants.js';

export function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectsApi.listProjects();
      setProjects(data.projects);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function handleCreateProject(event) {
    event.preventDefault();
    setFormError('');
    setCreating(true);
    try {
      const data = await projectsApi.createProject({ name, key, description });
      setProjects((prev) => [data.project, ...prev]);
      setName('');
      setKey('');
      setDescription('');
      setShowCreate(false);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">Manage your projects and issue boards.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setFormError('');
            setShowCreate((prev) => !prev);
          }}
        >
          {showCreate ? 'Close Form' : 'New Project'}
        </button>
      </div>

      {showCreate && (
        <form className="card stack-sm" onSubmit={handleCreateProject}>
          <strong>Create Project</strong>
          {formError && <div className="alert alert-error">{formError}</div>}

          <div className="grid-stats">
            <div className="form-group">
              <label htmlFor="project-name">Project Name</label>
              <input
                id="project-name"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="DevTrack Core"
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="project-key">Project Key</label>
              <input
                id="project-key"
                className="input"
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase())}
                placeholder="DT"
                minLength={2}
                maxLength={10}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="project-desc">Description</label>
            <textarea
              id="project-desc"
              className="textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional summary of this project"
              maxLength={1000}
            />
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingState message="Loading projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create your first project to begin tracking issues."
          action={
            !showCreate && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
                Create Project
              </button>
            )
          }
        />
      ) : (
        <div className="grid-projects">
          {projects.map((project) => {
            const isOwner = String(project.owner?.id || project.owner?._id) === String(user?.id);
            return (
              <div key={project.id || project._id} className="card stack-sm">
                <div className="row-between">
                  <span className="badge badge-key">{project.key}</span>
                  <span className="muted">{isOwner ? 'Owner' : 'Member'}</span>
                </div>
                <Link to={`/projects/${project.id || project._id}`}>
                  <strong>{project.name}</strong>
                </Link>
                <div className="muted">
                  {project.description || 'No description provided.'}
                </div>
                <div className="row-between muted">
                  <span>{project.members?.length || 1} member(s)</span>
                  <Link to={`/projects/${project.id || project._id}`}>Open board →</Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
