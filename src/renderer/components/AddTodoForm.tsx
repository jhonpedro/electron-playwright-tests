import { useState, type FormEvent } from 'react';

import type { CreateTodoInput, Priority } from '@shared/types';

interface AddTodoFormProps {
  onAdd: (input: CreateTodoInput) => Promise<void>;
}

const splitTags = (raw: string): string[] =>
  raw
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => tag !== '');

export const AddTodoForm = ({ onAdd }: AddTodoFormProps): JSX.Element => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (title.trim() === '' || submitting) return;

    setSubmitting(true);
    try {
      await onAdd({
        title: title.trim(),
        description: description.trim(),
        priority,
        dueDate: dueDate === '' ? null : dueDate,
        tags: splitTags(tagsInput),
      });
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setTagsInput('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="add-form" onSubmit={submit} data-testid="add-form">
      <div className="add-form__row">
        <input
          type="text"
          className="add-form__title"
          data-testid="add-title"
          placeholder="What needs to be done?"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={200}
          required
        />
        <select
          className="add-form__select"
          data-testid="add-priority"
          aria-label="Priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value as Priority)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input
          type="date"
          className="add-form__input"
          data-testid="add-due-date"
          aria-label="Due date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
        <button
          type="submit"
          className="button"
          data-testid="add-submit"
          disabled={title.trim() === '' || submitting}
        >
          Add todo
        </button>
      </div>
      <div className="add-form__row">
        <textarea
          className="add-form__description"
          data-testid="add-description"
          placeholder="Optional notes…"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
        />
      </div>
      <div className="add-form__row">
        <input
          type="text"
          className="add-form__title"
          data-testid="add-tags"
          placeholder="Tags (comma separated, e.g. work, urgent)"
          value={tagsInput}
          onChange={(event) => setTagsInput(event.target.value)}
        />
      </div>
    </form>
  );
};
