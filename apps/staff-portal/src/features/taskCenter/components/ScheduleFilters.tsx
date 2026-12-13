import { useId, useMemo, useState } from 'react';
import { ArrowDownUp, Search, SlidersHorizontal, X } from 'lucide-react';
import type { TaskSummary } from '../graphql/queries';
import { label, peopleOptions, priorities, sorts, type Filters, type Sort } from '../taskData';

export function ScheduleFilters({ tasks, filters, sort, onChange, onSort, onClear }: {
  tasks: TaskSummary[]; filters: Filters; sort: Sort; onChange: (changes: Partial<Filters>) => void;
  onSort: (sort: Sort) => void; onClear: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const options = useMemo(() => ({
    status: [...new Set(tasks.map(task => task.status))].sort().map(value => [value, label(value)]),
    priority: priorities.map(value => [value, label(value)]),
    caregiver: peopleOptions(tasks, 'caregiver'), resident: peopleOptions(tasks, 'resident'),
  }), [tasks]);
  const keys = ['status', 'priority', 'caregiver', 'resident'] as const;
  const chips = keys.filter(key => filters[key]).map(key => ({
    key, text: label(key) + ' · ' + (options[key].find(([value]) => value === filters[key])?.[1] ?? label(filters[key])),
  }));
  const advancedCount = chips.length;
  const active = !!(filters.attention || filters.search || advancedCount);
  return <div className="tc-tools">
    <div className="tc-toolrow">
      <label className="tc-search"><Search size={16}/><input aria-label="Search tasks or people" placeholder="Search tasks or people…" value={filters.search} onChange={event => onChange({ search: event.target.value })}/>
        {filters.search && <button aria-label="Clear search" onClick={() => onChange({ search: '' })}><X size={14}/></button>}</label>
      <button className="tc-control" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}><SlidersHorizontal size={15}/> Filters {advancedCount > 0 && <b>{advancedCount}</b>}</button>
      <label className="tc-control"><ArrowDownUp size={15}/><select aria-label="Sort care tasks" value={sort} onChange={event => onSort(event.target.value as Sort)}>{sorts.map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    {expanded && <div className="tc-filtergrid" id={id}>{keys.map(key => <label key={key}>{label(key)}
      <select value={filters[key]} onChange={event => onChange({ [key]: event.target.value })}><option value="">All</option>
        {options[key].map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></label>)}</div>}
    {active && <div className="tc-chips">{chips.map(({ key, text }) => <button key={key} aria-label={'Remove ' + text} onClick={() => onChange({ [key]: '' })}>{text}<X size={12}/></button>)}
      {filters.attention && <button onClick={() => onChange({ attention: '' })}>{filters.attention}<X size={12}/></button>}
      <button className="tc-link" onClick={onClear}>Clear filters</button></div>}
  </div>;
}
