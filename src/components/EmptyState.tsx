type EmptyStateProps = {
  title: string;
  detail: string;
  actionLabel: string;
  onAction: () => void;
};

/** What the main area shows when there is no script to edit. */
export function EmptyState({ title, detail, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h1>{title}</h1>
      <p>{detail}</p>
      <button type="button" className="button" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}
