interface EmptyStateProps {
  message?: string;
  variant?: "filtered" | "catalog";
  onClearFilters?: () => void;
}

function EmptyState({
  message = "No miniapps found.",
  variant = "catalog",
  onClearFilters,
}: EmptyStateProps) {
  // TODO (candidate): Improve the empty state UI.
  // Consider adding an illustration or icon.

  return (
    <div className={`empty-state empty-state--${variant}`} role="status">
      <div className="empty-state__icon" aria-hidden="true">
        {variant === "filtered" ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
            <path d="M8 11h6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path
              d="M4 8h16v11a1 1 0 01-1 1H5a1 1 0 01-1-1V8z"
              strokeLinejoin="round"
            />
            <path d="M4 8l2-4h12l2 4" strokeLinejoin="round" />
            <path d="M9 13h6" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <p className="empty-state__title">
        {variant === "filtered" ? "No matching miniapps" : "Nothing here yet"}
      </p>
      <p className="empty-state__message">{message}</p>
      {variant === "filtered" && onClearFilters && (
        <button
          type="button"
          className="empty-state__clear"
          onClick={onClearFilters}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export default EmptyState;
