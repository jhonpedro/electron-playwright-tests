import type { CreateTodoInput } from '@shared/types';

const isoDateOffset = (days: number): string => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const TOMORROW = isoDateOffset(1);
export const YESTERDAY = isoDateOffset(-1);
export const NEXT_WEEK = isoDateOffset(7);

export const buildTodo = (overrides: Partial<CreateTodoInput> & Pick<CreateTodoInput, 'title'>): CreateTodoInput => ({
  description: '',
  priority: 'medium',
  dueDate: null,
  tags: [],
  ...overrides,
});

export const sampleTodos: CreateTodoInput[] = [
  buildTodo({
    title: 'Buy groceries',
    description: 'Milk, eggs, bread',
    priority: 'medium',
    tags: ['home', 'errands'],
  }),
  buildTodo({
    title: 'Ship release notes',
    priority: 'high',
    dueDate: TOMORROW,
    tags: ['work'],
  }),
  buildTodo({
    title: 'Pay overdue bill',
    priority: 'high',
    dueDate: YESTERDAY,
    tags: ['home', 'finance'],
  }),
  buildTodo({
    title: 'Plan weekend trip',
    priority: 'low',
    dueDate: NEXT_WEEK,
    tags: ['personal'],
  }),
];
