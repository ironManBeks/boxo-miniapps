interface EmptyStateProps {
  message?: string;
}

function EmptyState({ message = "No miniapps found." }: EmptyStateProps) {
  // TODO (candidate): Improve the empty state UI.
  // Consider adding an illustration or icon.

  return (
    <div className="empty-state">
      <p>{message}</p>
    </div>
  );
}

export default EmptyState;
