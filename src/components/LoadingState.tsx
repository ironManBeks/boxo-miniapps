interface LoadingStateProps {
  variant?: "page" | "inline";
  message?: string;
}

function LoadingState({
  variant = "page",
  message = "Loading miniapps...",
}: LoadingStateProps) {
  // TODO (candidate): Improve the loading UI.
  // Consider adding a spinner or skeleton cards.

  return (
    <div
      className={`loading-state loading-state--${variant}`}
      role="status"
      aria-live="polite"
    >
      <span className="loading-state__spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export default LoadingState;
