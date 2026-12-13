import { useDeferredValue, useMemo, useState } from 'react';
import { AlarmClock, CalendarClock, CheckCheck, ClipboardList, ListFilter, RefreshCw } from 'lucide-react';
import { emptyFilters, filterTasks, isUpcoming, periodTasks, periods, type Attention, type Filters, type Period, type Schedule, type Sort } from '../taskData';
import { TaskList } from './TaskList';
import { ScheduleFilters } from './ScheduleFilters';

export function CareTasks({ schedule, now, onOpen, onRefresh, refreshing }: {
  schedule: Schedule; now: number; onOpen: (id: string) => void; onRefresh: () => void; refreshing: boolean;
}) {
  const [period, setPeriod] = useState<Period>('Today');
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState<Sort>('Earliest due');
  const [page, setPage] = useState(1);
  const deferred = useDeferredValue(filters);
  const all = useMemo(() => periodTasks(schedule, 'Both days'), [schedule]);
  const tasks = useMemo(() => periodTasks(schedule, period), [schedule, period]);
  const visible = useMemo(() => filterTasks(tasks, deferred, sort, now), [tasks, deferred, sort, now]);
  const summary = useMemo(() => [
    { name: 'Scheduled tasks', value: '' as Attention, count: tasks.length, icon: ClipboardList, tone: 'mint' },
    { name: 'Upcoming', value: 'Upcoming' as const, count: tasks.filter(task => isUpcoming(task, now)).length, icon: CalendarClock, tone: 'sky' },
    { name: 'Overdue', value: 'Overdue' as const, count: tasks.filter(task => task.status === 'OVERDUE').length, icon: AlarmClock, tone: 'amber' },
    { name: 'Completed', value: 'Completed' as const, count: tasks.filter(task => task.status === 'COMPLETED').length, icon: CheckCheck, tone: 'leaf' },
  ], [tasks, now]);
  function changeFilters(changes: Partial<Filters>) {
    setFilters(current => ({ ...current, ...changes }));
    setPage(1);
  }
  return <>
    <div className="tc-section-head"><h2>Schedule overview</h2><div className="tc-segment" aria-label="Schedule period">{periods.map(day =>
      <button key={day} aria-pressed={period === day} onClick={() => { setPeriod(day); setPage(1); }}>{day}</button>)}</div></div>
    <div className="tc-summary">{summary.map(({ name, value, count, icon: Icon, tone }) => <button key={name}
      aria-pressed={filters.attention === value} onClick={() => changeFilters({ attention: filters.attention === value ? '' : value })}>
      <span className={'tc-metric-icon ' + tone}><Icon size={18}/></span><strong>{count}</strong><span>{name}</span>
    </button>)}</div>
    <section className="tc-panel"><header className="tc-panel-heading"><h2>Care schedule</h2>
      <button type="button" className="tc-refresh" disabled={refreshing} onClick={onRefresh}><RefreshCw size={14} className={refreshing ? 'animate-spin' : ''}/> Refresh</button></header>
      <ScheduleFilters tasks={all} filters={filters} sort={sort} onChange={changeFilters} onSort={value => { setSort(value); setPage(1); }} onClear={() => changeFilters(emptyFilters)}/>
      {visible.length ? <TaskList tasks={visible} now={now} page={page} onPage={setPage} onOpen={onOpen}/> :
        <div className="tc-empty"><ListFilter/><h3>{tasks.length ? 'No matching care tasks' : 'No care tasks scheduled'}</h3>
          <p>{tasks.length ? 'Adjust your search or filters to see more tasks.' : 'Choose another schedule period or create a care task.'}</p>
          {tasks.length > 0 && <button className="tc-link" onClick={() => changeFilters(emptyFilters)}>Clear filters</button>}</div>}
    </section>
  </>;
}
