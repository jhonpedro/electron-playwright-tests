import { useCallback, useEffect, useMemo, useState } from 'react';

import type {
  ApiResponse,
  CreateTodoInput,
  ListTodosFilter,
  Todo,
  UpdateTodoInput,
} from '@shared/types';

import { AddTodoForm } from './components/AddTodoForm';
import { BulkActions } from './components/BulkActions';
import { EditTodoDialog } from './components/EditTodoDialog';
import { FilterBar } from './components/FilterBar';
import { SearchBar } from './components/SearchBar';
import { Stats } from './components/Stats';
import { Toast } from './components/Toast';
import { TodoList } from './components/TodoList';
import { useTodos } from './useElectronApi';

const TOAST_DURATION_MS = 2500;

const expectOk = <T,>(response: ApiResponse<T>): T => {
  if (!response.ok) {
    throw new Error(response.error);
  }
  return response.data;
};

export const App = (): JSX.Element => {
  const [filter, setFilter] = useState<ListTodosFilter>({
    status: 'all',
    priority: 'all',
    sortBy: 'position',
    sortDir: 'asc',
  });
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Todo | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fullFilter = useMemo<ListTodosFilter>(
    () => ({ ...filter, search }),
    [filter, search],
  );

  const { todos, stats, tags, refresh } = useTodos(fullFilter);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (toast === null) return;
    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const unsubscribe = window.electronAPI.onTodoCreated((todo) => {
      showToast(`Added "${todo.title}"`);
    });
    return () => unsubscribe();
  }, [showToast]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a' && editing === null) {
        event.preventDefault();
        const input = document.querySelector<HTMLInputElement>('[data-testid="add-title"]');
        input?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [editing]);

  const safe = useCallback(
    async (action: () => Promise<void>) => {
      try {
        await action();
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      }
    },
    [setError],
  );

  const handleAdd = (input: CreateTodoInput): Promise<void> =>
    safe(async () => {
      expectOk(await window.electronAPI.createTodo(input));
      await refresh();
    });

  const handleToggle = (id: number): Promise<void> =>
    safe(async () => {
      expectOk(await window.electronAPI.toggleTodo(id));
      await refresh();
    });

  const handleDelete = (id: number): Promise<void> =>
    safe(async () => {
      expectOk(await window.electronAPI.deleteTodo(id));
      await refresh();
      showToast('Todo deleted');
    });

  const handleEditOpen = (todo: Todo): void => {
    setEditing(todo);
  };

  const handleEditSave = (input: UpdateTodoInput): Promise<void> =>
    safe(async () => {
      expectOk(await window.electronAPI.updateTodo(input));
      await refresh();
      setEditing(null);
      showToast('Todo updated');
    });

  const handleCompleteAll = (): Promise<void> =>
    safe(async () => {
      const result = expectOk(await window.electronAPI.completeAll());
      await refresh();
      showToast(`Completed ${result.changed} todos`);
    });

  const handleClearCompleted = (): Promise<void> =>
    safe(async () => {
      const result = expectOk(await window.electronAPI.clearCompleted());
      await refresh();
      showToast(`Cleared ${result.removed} todos`);
    });

  return (
    <main className="app" data-testid="app">
      <header className="app__header">
        <h1 className="app__title">Todos</h1>
        <span className="app__count" data-testid="active-count">
          {stats.active} active · {stats.completed} done
        </span>
      </header>

      {error !== null && (
        <div className="error-banner" role="alert" data-testid="error-banner">
          {error}
        </div>
      )}

      <Stats stats={stats} />

      <AddTodoForm onAdd={handleAdd} />

      <SearchBar value={search} onChange={setSearch} />

      <FilterBar filter={filter} tags={tags} onChange={setFilter} />

      <BulkActions
        hasActive={stats.active > 0}
        hasCompleted={stats.completed > 0}
        onCompleteAll={() => void handleCompleteAll()}
        onClearCompleted={() => void handleClearCompleted()}
      />

      <TodoList
        todos={todos}
        onToggle={(id) => void handleToggle(id)}
        onDelete={(id) => void handleDelete(id)}
        onEdit={handleEditOpen}
      />

      {editing !== null && (
        <EditTodoDialog
          todo={editing}
          onSave={handleEditSave}
          onCancel={() => setEditing(null)}
        />
      )}

      {toast !== null && <Toast message={toast} />}
    </main>
  );
};
