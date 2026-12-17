export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="card state-box" role="status">
      {message}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card stack-sm" role="alert">
      <div className="alert alert-error">{message}</div>
      {onRetry && (
        <div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="card state-box stack-sm">
      <strong>{title}</strong>
      {description && <div className="muted">{description}</div>}
      {action && <div>{action}</div>}
    </div>
  );
}
