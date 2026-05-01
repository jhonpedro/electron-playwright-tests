interface BulkActionsProps {
  hasActive: boolean;
  hasCompleted: boolean;
  onCompleteAll: () => void;
  onClearCompleted: () => void;
}

export const BulkActions = ({
  hasActive,
  hasCompleted,
  onCompleteAll,
  onClearCompleted,
}: BulkActionsProps): JSX.Element => (
  <div className="bulk-actions" data-testid="bulk-actions">
    <button
      type="button"
      className="button button--ghost"
      data-testid="bulk-complete-all"
      onClick={onCompleteAll}
      disabled={!hasActive}
    >
      Complete all active
    </button>
    <button
      type="button"
      className="button button--danger"
      data-testid="bulk-clear-completed"
      onClick={onClearCompleted}
      disabled={!hasCompleted}
    >
      Clear completed
    </button>
  </div>
);
