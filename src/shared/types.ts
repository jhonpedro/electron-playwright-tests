export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  completed: boolean;
  dueDate: string | null;
  tags: string[];
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
  tags?: string[];
}

export interface UpdateTodoInput {
  id: number;
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string | null;
  tags?: string[];
}

export interface ListTodosFilter {
  status?: 'all' | 'active' | 'completed';
  priority?: Priority | 'all';
  search?: string;
  tag?: string;
  sortBy?: 'position' | 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortDir?: 'asc' | 'desc';
}

export interface TodoStats {
  total: number;
  active: number;
  completed: number;
  highPriorityActive: number;
  overdue: number;
}

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiFailure = { ok: false; error: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export interface TestInitialisation {
  startPage: string;
  seedTodos?: CreateTodoInput[];
}
