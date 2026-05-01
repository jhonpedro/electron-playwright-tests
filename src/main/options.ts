import type { CreateTodoInput, TestInitialisation } from '@shared/types';

export interface CliOptions {
  startPage: string;
  purgeDatabase: boolean;
  seedTodos: CreateTodoInput[];
  rendererUrl: string | null;
  userDataPath: string | null;
}

const readFlag = (argv: string[], name: string): string | undefined => {
  const prefix = `--${name}=`;
  const match = argv.find((arg) => arg.startsWith(prefix));
  return match === undefined ? undefined : match.slice(prefix.length);
};

const parseSeedTodos = (raw: string | undefined): CreateTodoInput[] => {
  if (raw === undefined) return [];
  try {
    const parsed = JSON.parse(raw) as CreateTodoInput[];
    if (!Array.isArray(parsed)) {
      throw new Error('seed-todos must be a JSON array');
    }
    return parsed;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to parse --seed-todos: ${message}`);
  }
};

export const parseOptions = (argv: string[]): CliOptions => ({
  startPage: readFlag(argv, 'start-page') ?? '/',
  purgeDatabase: argv.includes('--purge-database'),
  seedTodos: parseSeedTodos(readFlag(argv, 'seed-todos')),
  rendererUrl: process.env.RENDERER_URL ?? null,
  userDataPath: process.env.USER_DATA_PATH ?? null,
});

export const toTestInitialisation = (options: CliOptions): TestInitialisation => ({
  startPage: options.startPage,
  seedTodos: options.seedTodos,
});
