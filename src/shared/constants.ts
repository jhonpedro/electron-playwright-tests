export const QUERIES = {
  LIST_TODOS: 'queries/list-todos',
  GET_TODO: 'queries/get-todo',
  GET_STATS: 'queries/get-stats',
  LIST_TAGS: 'queries/list-tags',
  GET_TEST_INITIALISATION: 'queries/get-test-initialisation',
} as const;

export const MUTATIONS = {
  CREATE_TODO: 'mutations/create-todo',
  UPDATE_TODO: 'mutations/update-todo',
  TOGGLE_TODO: 'mutations/toggle-todo',
  DELETE_TODO: 'mutations/delete-todo',
  COMPLETE_ALL: 'mutations/complete-all',
  CLEAR_COMPLETED: 'mutations/clear-completed',
  REORDER_TODO: 'mutations/reorder-todo',
} as const;

export const NOTIFICATIONS = {
  TODOS_CHANGED: 'notifications/todos-changed',
  TODO_CREATED: 'notifications/todo-created',
} as const;

export type QueryChannel = (typeof QUERIES)[keyof typeof QUERIES];
export type MutationChannel = (typeof MUTATIONS)[keyof typeof MUTATIONS];
export type NotificationChannel = (typeof NOTIFICATIONS)[keyof typeof NOTIFICATIONS];
