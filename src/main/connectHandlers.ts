import { ipcMain, type BrowserWindow } from 'electron';

import { MUTATIONS, NOTIFICATIONS, QUERIES } from '@shared/constants';
import type {
  ApiResponse,
  CreateTodoInput,
  ListTodosFilter,
  TestInitialisation,
  Todo,
  TodoStats,
  UpdateTodoInput,
} from '@shared/types';
import {
  clearCompleted,
  completeAll,
  createTodo,
  deleteTodo,
  getStats,
  getTodoById,
  listTags,
  listTodos,
  reorderTodo,
  toggleTodo,
  updateTodo,
} from './db/todoRepository';

const wrap =
  <Args extends unknown[], Result>(handler: (...args: Args) => Result | Promise<Result>) =>
  async (_event: Electron.IpcMainInvokeEvent, ...args: Args): Promise<ApiResponse<Result>> => {
    try {
      const data = await handler(...args);
      return { ok: true, data };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, error: message };
    }
  };

interface HandlerOptions {
  testInitialisation: TestInitialisation;
  getMainWindow: () => BrowserWindow | null;
}

export const connectHandlers = ({
  testInitialisation,
  getMainWindow,
}: HandlerOptions): void => {
  const broadcast = (channel: string, payload: unknown): void => {
    const window = getMainWindow();
    if (window !== null && !window.isDestroyed()) {
      window.webContents.send(channel, payload);
    }
  };

  ipcMain.handle(
    QUERIES.LIST_TODOS,
    wrap<[ListTodosFilter | undefined], Todo[]>((filter) => listTodos(filter ?? {})),
  );

  ipcMain.handle(
    QUERIES.GET_TODO,
    wrap<[number], Todo>((id) => getTodoById(id)),
  );

  ipcMain.handle(QUERIES.GET_STATS, wrap<[], TodoStats>(() => getStats()));

  ipcMain.handle(QUERIES.LIST_TAGS, wrap<[], string[]>(() => listTags()));

  ipcMain.handle(
    QUERIES.GET_TEST_INITIALISATION,
    wrap<[], TestInitialisation>(() => testInitialisation),
  );

  ipcMain.handle(
    MUTATIONS.CREATE_TODO,
    wrap<[CreateTodoInput], Todo>((input) => {
      const todo = createTodo(input);
      broadcast(NOTIFICATIONS.TODO_CREATED, todo);
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return todo;
    }),
  );

  ipcMain.handle(
    MUTATIONS.UPDATE_TODO,
    wrap<[UpdateTodoInput], Todo>((input) => {
      const todo = updateTodo(input);
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return todo;
    }),
  );

  ipcMain.handle(
    MUTATIONS.TOGGLE_TODO,
    wrap<[number], Todo>((id) => {
      const todo = toggleTodo(id);
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return todo;
    }),
  );

  ipcMain.handle(
    MUTATIONS.DELETE_TODO,
    wrap<[number], { id: number }>((id) => {
      deleteTodo(id);
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return { id };
    }),
  );

  ipcMain.handle(
    MUTATIONS.COMPLETE_ALL,
    wrap<[], { changed: number }>(() => {
      const changed = completeAll();
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return { changed };
    }),
  );

  ipcMain.handle(
    MUTATIONS.CLEAR_COMPLETED,
    wrap<[], { removed: number }>(() => {
      const removed = clearCompleted();
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return { removed };
    }),
  );

  ipcMain.handle(
    MUTATIONS.REORDER_TODO,
    wrap<[{ id: number; beforeId: number | null }], { id: number }>(({ id, beforeId }) => {
      reorderTodo(id, beforeId);
      broadcast(NOTIFICATIONS.TODOS_CHANGED, undefined);
      return { id };
    }),
  );
};
