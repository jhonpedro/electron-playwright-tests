import { useEffect, useState, type FormEvent } from 'react';

import type { Priority, Todo, UpdateTodoInput } from '@shared/types';

interface EditTodoDialogProps {
  todo: Todo;
  onSave: (input: UpdateTodoInput) => Promise<void>;
  onCancel: () => void;
}

export const EditTodoDialog = ({ todo, onSave, onCancel }: EditTodoDialogProps): JSX.Element => {
  const [title, setTitle] = useState(todo.title);
  const [description, setDescription] = useState(todo.description);
  const [priority, setPriority] = useState<Priority>(todo.priority);
  const [dueDate, setDueDate] = useState(todo.dueDate ?? '');
  const [tagsInput, setTagsInput] = useState(todo.tags.join(', '));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onCancel]);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (title.trim() === '' || submitting) return;

    setSubmitting(true);
    try {
      await onSave({
        id: todo.id,
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate === '' ? null : dueDate,
        tags: tagsInput
          .split(',')
          .map((tag) => tag.trim())
          .filter((tag) => tag !== ''),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dialog__backdrop" role="presentation" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-dialog-title"
        data-testid="edit-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="edit-dialog-title" className="dialog__title">
          Edit todo
        </h2>
        <form onSubmit={submit}>
          <div className="dialog__row">
            <label className="dialog__label" htmlFor="edit-title">
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              className="add-form__input"
              data-testid="edit-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              required
            />
          </div>
          <div className="dialog__row">
            <label className="dialog__label" htmlFor="edit-description">
              Description
            </label>
            <textarea
              id="edit-description"
              className="add-form__description"
              data-testid="edit-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
            />
          </div>
          <div className="dialog__row">
            <label className="dialog__label" htmlFor="edit-priority">
              Priority
            </label>
            <select
              id="edit-priority"
              className="add-form__select"
              data-testid="edit-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as Priority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="dialog__row">
            <label className="dialog__label" htmlFor="edit-due-date">
              Due date
            </label>
            <input
              id="edit-due-date"
              type="date"
              className="add-form__input"
              data-testid="edit-due-date"
              value={dueDate.slice(0, 10)}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </div>
          <div className="dialog__row">
            <label className="dialog__label" htmlFor="edit-tags">
              Tags
            </label>
            <input
              id="edit-tags"
              type="text"
              className="add-form__input"
              data-testid="edit-tags"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="comma separated"
            />
          </div>
          <div className="dialog__actions">
            <button
              type="button"
              className="button button--ghost"
              data-testid="edit-cancel"
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="button"
              data-testid="edit-save"
              disabled={title.trim() === '' || submitting}
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
