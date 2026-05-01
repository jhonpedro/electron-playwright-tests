import type { ListTodosFilter, Priority } from '@shared/types';

type StatusFilter = NonNullable<ListTodosFilter['status']>;
type PriorityFilter = NonNullable<ListTodosFilter['priority']>;
type SortField = NonNullable<ListTodosFilter['sortBy']>;

interface FilterBarProps {
  filter: ListTodosFilter;
  tags: string[];
  onChange: (next: ListTodosFilter) => void;
}

const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITIES: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'Any priority' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const SORTS: { value: SortField; label: string }[] = [
  { value: 'position', label: 'Manual' },
  { value: 'createdAt', label: 'Created' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
];

export const FilterBar = ({ filter, tags, onChange }: FilterBarProps): JSX.Element => {
  const status = filter.status ?? 'all';
  const priority = filter.priority ?? 'all';
  const sortBy = filter.sortBy ?? 'position';
  const sortDir = filter.sortDir ?? 'asc';
  const tag = filter.tag ?? '';

  return (
    <div className="toolbar" data-testid="filter-bar">
      <div className="toolbar__group" role="group" aria-label="Status filter">
        {STATUSES.map((option) => (
          <button
            key={option.value}
            type="button"
            className="filter-pill"
            data-testid={`filter-status-${option.value}`}
            aria-pressed={status === option.value}
            onClick={() => onChange({ ...filter, status: option.value })}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="toolbar__group">
        <label htmlFor="priority-filter" className="visually-hidden">
          Priority
        </label>
        <select
          id="priority-filter"
          className="select"
          data-testid="filter-priority"
          value={priority}
          onChange={(event) =>
            onChange({ ...filter, priority: event.target.value as PriorityFilter | Priority })
          }
        >
          {PRIORITIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="toolbar__group">
        <label htmlFor="tag-filter" className="visually-hidden">
          Tag
        </label>
        <select
          id="tag-filter"
          className="select"
          data-testid="filter-tag"
          value={tag}
          onChange={(event) =>
            onChange({
              ...filter,
              tag: event.target.value === '' ? undefined : event.target.value,
            })
          }
        >
          <option value="">All tags</option>
          {tags.map((tagOption) => (
            <option key={tagOption} value={tagOption}>
              {tagOption}
            </option>
          ))}
        </select>
      </div>

      <div className="toolbar__group">
        <label htmlFor="sort-by" className="visually-hidden">
          Sort by
        </label>
        <select
          id="sort-by"
          className="select"
          data-testid="filter-sort-by"
          value={sortBy}
          onChange={(event) => onChange({ ...filter, sortBy: event.target.value as SortField })}
        >
          {SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              Sort: {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="filter-pill"
          data-testid="filter-sort-dir"
          onClick={() =>
            onChange({ ...filter, sortDir: sortDir === 'asc' ? 'desc' : 'asc' })
          }
          aria-label={`Sort direction: ${sortDir}`}
        >
          {sortDir === 'asc' ? '↑' : '↓'}
        </button>
      </div>
    </div>
  );
};
