interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

function ErrorState({
  message = "Something went wrong.",
  onRetry,
}: ErrorStateProps) {
  // TODO (candidate): Improve the error state UI.
  // Consider showing a retry button if onRetry is provided.

  return (
    <div className="error-state">
      <p>{message}</p>
      {onRetry && <button onClick={onRetry}>Retry</button>}
    </div>
  );
}

export default ErrorState;
