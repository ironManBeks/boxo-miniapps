interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  variant?: "page" | "inline";
}

function ErrorState({
  title = "Something went wrong.",
  message,
  onRetry,
  variant = "page",
}: ErrorStateProps) {
  // TODO (candidate): Improve the error state UI.
  // Consider showing a retry button if onRetry is provided.

  return (
    <div className={`error-state error-state--${variant}`} role="alert">
      <p className="error-state__title">{title}</p>
      {message && <p className="error-state__message">{message}</p>}
      {onRetry && (
        <button type="button" className="error-state__retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
