interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  variant?: "page" | "inline";
}

function ErrorState({
  message = "Something went wrong.",
  onRetry,
  variant = "page",
}: ErrorStateProps) {
  // TODO (candidate): Improve the error state UI.
  // Consider showing a retry button if onRetry is provided.

  return (
    <div className={`error-state error-state--${variant}`} role="alert">
      <p className="error-state__title">Could not load miniapps</p>
      <p className="error-state__message">{message}</p>
      {onRetry && (
        <button type="button" className="error-state__retry" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export default ErrorState;
