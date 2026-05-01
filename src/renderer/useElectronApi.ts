import { useCallback, useEffect, useState } from 'react';

import type {
  ApiResponse,
  ListTodosFilter,
  Todo,
  TodoStats,
} from '@shared/types';

const unwrap = <T,>(response: ApiResponse<T>): T => {
  if (!response.ok) {
    throw new Error(response.error);
  }
  return response.data;
};

export interface UseTodosResult {
  todos: Todo[];
  stats: TodoStats;
  tags: string[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const defaultStats: TodoStats = {
  total: 0,
  active: 0,
  completed: 0,
  highPriorityActive: 0,
  overdue: 0,
};

export const useTodos = (filter: ListTodosFilter): UseTodosResult => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<TodoStats>(defaultStats);
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [todosResponse, statsResponse, tagsResponse] = await Promise.all([
        window.electronAPI.listTodos(filter),
        window.electronAPI.getStats(),
        window.electronAPI.listTags(),
      ]);
      setTodos(unwrap(todosResponse));
      setStats(unwrap(statsResponse));
      setTags(unwrap(tagsResponse));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const unsubscribe = window.electronAPI.onTodosChanged(() => {
      void refresh();
    });
    return () => unsubscribe();
  }, [refresh]);

  return { todos, stats, tags, loading, error, refresh };
};
