import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="main-content">
      <div className="card state-box stack-sm">
        <h1 className="page-title">Page not found</h1>
        <p className="muted">The page you requested does not exist.</p>
        <div>
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
