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
    <div className={`empty-state empty-state--${variant}`}>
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
