import type { TodoStats } from '@shared/types';

interface StatsProps {
  stats: TodoStats;
}

export const Stats = ({ stats }: StatsProps): JSX.Element => (
  <section className="stats" data-testid="stats">
    <div className="stat" data-testid="stat-total">
      <div className="stat__label">Total</div>
      <div className="stat__value">{stats.total}</div>
    </div>
    <div className="stat" data-testid="stat-active">
      <div className="stat__label">Active</div>
      <div className="stat__value">{stats.active}</div>
    </div>
    <div className="stat" data-testid="stat-completed">
      <div className="stat__label">Completed</div>
      <div className="stat__value">{stats.completed}</div>
    </div>
    <div className="stat" data-testid="stat-high-priority">
      <div className="stat__label">High priority</div>
      <div className="stat__value">{stats.highPriorityActive}</div>
    </div>
    <div className="stat stat--overdue" data-testid="stat-overdue">
      <div className="stat__label">Overdue</div>
      <div className="stat__value">{stats.overdue}</div>
    </div>
  </section>
);
