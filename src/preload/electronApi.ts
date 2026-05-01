import { ipcRenderer, type IpcRendererEvent } from 'electron';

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

const invoke =
  <Args extends unknown[], Result>(channel: string) =>
  (...args: Args): Promise<ApiResponse<Result>> =>
    ipcRenderer.invoke(channel, ...args) as Promise<ApiResponse<Result>>;

const subscribe =
  <Payload>(channel: string) =>
  (handler: (payload: Payload) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, payload: Payload): void => handler(payload);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  };

export const electronApi = {
  listTodos: invoke<[ListTodosFilter | undefined], Todo[]>(QUERIES.LIST_TODOS),
  getTodo: invoke<[number], Todo>(QUERIES.GET_TODO),
  getStats: invoke<[], TodoStats>(QUERIES.GET_STATS),
  listTags: invoke<[], string[]>(QUERIES.LIST_TAGS),
  getTestInitialisation: invoke<[], TestInitialisation>(QUERIES.GET_TEST_INITIALISATION),

  createTodo: invoke<[CreateTodoInput], Todo>(MUTATIONS.CREATE_TODO),
  updateTodo: invoke<[UpdateTodoInput], Todo>(MUTATIONS.UPDATE_TODO),
  toggleTodo: invoke<[number], Todo>(MUTATIONS.TOGGLE_TODO),
  deleteTodo: invoke<[number], { id: number }>(MUTATIONS.DELETE_TODO),
  completeAll: invoke<[], { changed: number }>(MUTATIONS.COMPLETE_ALL),
  clearCompleted: invoke<[], { removed: number }>(MUTATIONS.CLEAR_COMPLETED),
  reorderTodo: invoke<[{ id: number; beforeId: number | null }], { id: number }>(
    MUTATIONS.REORDER_TODO,
  ),

  onTodosChanged: subscribe<undefined>(NOTIFICATIONS.TODOS_CHANGED),
  onTodoCreated: subscribe<Todo>(NOTIFICATIONS.TODO_CREATED),
};

export type ElectronApi = typeof electronApi;
