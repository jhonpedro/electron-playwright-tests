import type Database from 'better-sqlite3';

import type {
  CreateTodoInput,
  ListTodosFilter,
  Priority,
  Todo,
  TodoStats,
  UpdateTodoInput,
} from '@shared/types';
import { getDatabase } from './database';

interface TodoRow {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  completed: number;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
  tags: string | null;
}

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

const SELECT_TODO_SQL = `
  SELECT
    t.id, t.title, t.description, t.priority, t.completed, t.due_date,
    t.position, t.created_at, t.updated_at,
    GROUP_CONCAT(tg.name, ',') AS tags
  FROM todos t
  LEFT JOIN todo_tags tt ON tt.todo_id = t.id
  LEFT JOIN tags tg ON tg.id = tt.tag_id
`;

const rowToTodo = (row: TodoRow): Todo => ({
  id: row.id,
  title: row.title,
  description: row.description,
  priority: row.priority,
  completed: row.completed === 1,
  dueDate: row.due_date,
  tags: row.tags === null || row.tags === '' ? [] : row.tags.split(',').sort(),
  position: row.position,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const upsertTags = (db: Database.Database, todoId: number, tags: string[]): void => {
  const cleanTags = Array.from(
    new Set(
      tags
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag.length > 0 && tag.length <= 32),
    ),
  );

  db.prepare('DELETE FROM todo_tags WHERE todo_id = ?').run(todoId);

  const insertTag = db.prepare('INSERT OR IGNORE INTO tags(name) VALUES (?)');
  const findTag = db.prepare('SELECT id FROM tags WHERE name = ?');
  const linkTag = db.prepare('INSERT INTO todo_tags(todo_id, tag_id) VALUES (?, ?)');

  for (const name of cleanTags) {
    insertTag.run(name);
    const found = findTag.get(name) as { id: number } | undefined;
    if (found !== undefined) {
      linkTag.run(todoId, found.id);
    }
  }
};

const nextPosition = (db: Database.Database): number => {
  const row = db.prepare('SELECT COALESCE(MAX(position), 0) + 1 AS pos FROM todos').get() as {
    pos: number;
  };
  return row.pos;
};

export const createTodo = (input: CreateTodoInput): Todo => {
  const db = getDatabase();
  if (input.title.trim() === '') {
    throw new Error('Title is required.');
  }
  const result = db.transaction((): number => {
    const insert = db.prepare(`
      INSERT INTO todos (title, description, priority, due_date, position)
      VALUES (@title, @description, @priority, @dueDate, @position)
    `);
    const info = insert.run({
      title: input.title.trim(),
      description: (input.description ?? '').trim(),
      priority: input.priority ?? 'medium',
      dueDate: input.dueDate ?? null,
      position: nextPosition(db),
    });
    const todoId = Number(info.lastInsertRowid);
    upsertTags(db, todoId, input.tags ?? []);
    return todoId;
  })();

  return getTodoById(result);
};

export const updateTodo = (input: UpdateTodoInput): Todo => {
  const db = getDatabase();
  const existing = getTodoById(input.id);

  const next = {
    title: input.title === undefined ? existing.title : input.title.trim(),
    description: input.description === undefined ? existing.description : input.description.trim(),
    priority: input.priority ?? existing.priority,
    dueDate: input.dueDate === undefined ? existing.dueDate : input.dueDate,
  };

  if (next.title === '') {
    throw new Error('Title cannot be empty.');
  }

  db.transaction(() => {
    db.prepare(
      `UPDATE todos
       SET title = @title,
           description = @description,
           priority = @priority,
           due_date = @dueDate,
           updated_at = datetime('now')
       WHERE id = @id`,
    ).run({ id: input.id, ...next });

    if (input.tags !== undefined) {
      upsertTags(db, input.id, input.tags);
    }
  })();

  return getTodoById(input.id);
};

export const toggleTodo = (id: number): Todo => {
  const db = getDatabase();
  const existing = getTodoById(id);
  db.prepare(
    `UPDATE todos
     SET completed = ?, updated_at = datetime('now')
     WHERE id = ?`,
  ).run(existing.completed ? 0 : 1, id);
  return getTodoById(id);
};

export const deleteTodo = (id: number): void => {
  const db = getDatabase();
  const info = db.prepare('DELETE FROM todos WHERE id = ?').run(id);
  if (info.changes === 0) {
    throw new Error(`Todo ${id} not found.`);
  }
};

export const completeAll = (): number => {
  const db = getDatabase();
  const info = db
    .prepare(
      `UPDATE todos
       SET completed = 1, updated_at = datetime('now')
       WHERE completed = 0`,
    )
    .run();
  return info.changes;
};

export const clearCompleted = (): number => {
  const db = getDatabase();
  const info = db.prepare('DELETE FROM todos WHERE completed = 1').run();
  return info.changes;
};

export const reorderTodo = (id: number, beforeId: number | null): void => {
  const db = getDatabase();
  db.transaction(() => {
    const ids = db
      .prepare('SELECT id FROM todos ORDER BY position ASC')
      .all()
      .map((row) => (row as { id: number }).id);

    const filtered = ids.filter((existing) => existing !== id);
    const targetIndex = beforeId === null ? filtered.length : filtered.indexOf(beforeId);
    if (targetIndex === -1) {
      throw new Error(`Anchor todo ${beforeId} not found.`);
    }
    filtered.splice(targetIndex, 0, id);

    const update = db.prepare('UPDATE todos SET position = ? WHERE id = ?');
    filtered.forEach((todoId, index) => update.run(index + 1, todoId));
  })();
};

export const getTodoById = (id: number): Todo => {
  const db = getDatabase();
  const row = db
    .prepare(`${SELECT_TODO_SQL} WHERE t.id = ? GROUP BY t.id`)
    .get(id) as TodoRow | undefined;
  if (row === undefined) {
    throw new Error(`Todo ${id} not found.`);
  }
  return rowToTodo(row);
};

export const listTodos = (filter: ListTodosFilter = {}): Todo[] => {
  const db = getDatabase();
  const conditions: string[] = [];
  const params: Record<string, unknown> = {};

  if (filter.status === 'active') {
    conditions.push('t.completed = 0');
  } else if (filter.status === 'completed') {
    conditions.push('t.completed = 1');
  }

  if (filter.priority !== undefined && filter.priority !== 'all') {
    conditions.push('t.priority = @priority');
    params.priority = filter.priority;
  }

  if (filter.search !== undefined && filter.search.trim() !== '') {
    conditions.push('(LOWER(t.title) LIKE @search OR LOWER(t.description) LIKE @search)');
    params.search = `%${filter.search.trim().toLowerCase()}%`;
  }

  if (filter.tag !== undefined && filter.tag.trim() !== '') {
    conditions.push(
      `t.id IN (
         SELECT tt.todo_id FROM todo_tags tt
         JOIN tags tg ON tg.id = tt.tag_id
         WHERE tg.name = @tag
       )`,
    );
    params.tag = filter.tag.trim().toLowerCase();
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `${SELECT_TODO_SQL} ${where} GROUP BY t.id`;
  const rows = db.prepare(sql).all(params) as TodoRow[];

  const todos = rows.map(rowToTodo);
  return sortTodos(todos, filter.sortBy ?? 'position', filter.sortDir ?? 'asc');
};

const sortTodos = (
  todos: Todo[],
  sortBy: NonNullable<ListTodosFilter['sortBy']>,
  sortDir: NonNullable<ListTodosFilter['sortDir']>,
): Todo[] => {
  const direction = sortDir === 'asc' ? 1 : -1;
  const compare = (a: Todo, b: Todo): number => {
    if (sortBy === 'priority') {
      return (PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]) * direction;
    }
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title) * direction;
    }
    if (sortBy === 'dueDate') {
      const aDate = a.dueDate ?? '￿';
      const bDate = b.dueDate ?? '￿';
      return aDate.localeCompare(bDate) * direction;
    }
    if (sortBy === 'createdAt') {
      return a.createdAt.localeCompare(b.createdAt) * direction;
    }
    return (a.position - b.position) * direction;
  };
  return [...todos].sort(compare);
};

export const listTags = (): string[] => {
  const db = getDatabase();
  const rows = db.prepare('SELECT name FROM tags ORDER BY name ASC').all() as { name: string }[];
  return rows.map((row) => row.name);
};

export const getStats = (): TodoStats => {
  const db = getDatabase();
  const row = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) AS active,
         SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS completed,
         SUM(CASE WHEN completed = 0 AND priority = 'high' THEN 1 ELSE 0 END) AS high_priority_active,
         SUM(CASE WHEN completed = 0 AND due_date IS NOT NULL AND due_date < datetime('now') THEN 1 ELSE 0 END) AS overdue
       FROM todos`,
    )
    .get() as {
    total: number;
    active: number | null;
    completed: number | null;
    high_priority_active: number | null;
    overdue: number | null;
  };

  return {
    total: row.total,
    active: row.active ?? 0,
    completed: row.completed ?? 0,
    highPriorityActive: row.high_priority_active ?? 0,
    overdue: row.overdue ?? 0,
  };
};

export const purgeAll = (): void => {
  const db = getDatabase();
  db.exec('DELETE FROM todo_tags; DELETE FROM tags; DELETE FROM todos;');
};
