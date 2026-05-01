import type { Todo } from '@shared/types';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (todo: Todo) => void;
}

const isOverdue = (todo: Todo): boolean => {
  if (todo.completed || todo.dueDate === null) return false;
  return new Date(todo.dueDate).getTime() < Date.now();
};

const formatDueDate = (raw: string | null): string => {
  if (raw === null) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toISOString().slice(0, 10);
};

export const TodoItem = ({ todo, onToggle, onDelete, onEdit }: TodoItemProps): JSX.Element => {
  const overdue = isOverdue(todo);
  const className = [
    'todo',
    `todo--${todo.priority}`,
    todo.completed ? 'todo--completed' : '',
    overdue ? 'todo--overdue' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      className={className}
      data-testid={`todo-${todo.id}`}
      data-todo-id={todo.id}
      data-priority={todo.priority}
      data-completed={todo.completed ? 'true' : 'false'}
      data-overdue={overdue ? 'true' : 'false'}
    >
      <input
        type="checkbox"
        className="todo__checkbox"
        data-testid={`todo-toggle-${todo.id}`}
        aria-label={`Mark "${todo.title}" as ${todo.completed ? 'incomplete' : 'complete'}`}
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
      />
      <div className="todo__main">
        <h3 className="todo__title" data-testid={`todo-title-${todo.id}`}>
          {todo.title}
        </h3>
        {todo.description !== '' && (
          <p className="todo__description" data-testid={`todo-description-${todo.id}`}>
            {todo.description}
          </p>
        )}
        <div className="todo__meta">
          <span className={`todo__priority todo__priority--${todo.priority}`}>{todo.priority}</span>
          {todo.dueDate !== null && (
            <span className="todo__due" data-testid={`todo-due-${todo.id}`}>
              Due {formatDueDate(todo.dueDate)}
            </span>
          )}
          {todo.tags.map((tag) => (
            <span key={tag} className="todo__tag" data-testid={`todo-tag-${todo.id}-${tag}`}>
              #{tag}
            </span>
          ))}
        </div>
      </div>
      <div className="todo__actions">
        <button
          type="button"
          className="icon-button"
          data-testid={`todo-edit-${todo.id}`}
          aria-label={`Edit "${todo.title}"`}
          onClick={() => onEdit(todo)}
        >
          Edit
        </button>
        <button
          type="button"
          className="icon-button icon-button--danger"
          data-testid={`todo-delete-${todo.id}`}
          aria-label={`Delete "${todo.title}"`}
          onClick={() => onDelete(todo.id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
};
