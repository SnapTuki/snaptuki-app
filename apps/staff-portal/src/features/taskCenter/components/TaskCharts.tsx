import { useId, useState } from 'react';
import { label } from '../taskData';
import type { Summary } from '../taskAnalytics';
import { TaskBadge } from './TaskBadge';

export function ActivityChart({ buckets }: Pick<Summary, 'buckets'>) {
  const [active, setActive] = useState<number | null>(null);
  const title = useId();
  const max = Math.max(2, Math.ceil(Math.max(...buckets.map(b => b.count)) / 2) * 2);
  const points = buckets.map((bucket, index) => ({ ...bucket, x: 34 + index * 352 / (buckets.length - 1), y: 112 - 88 * bucket.count / max }));
  const line = points.map(p => p.x + ',' + p.y).join(' ');
  const point = points.find(p => p.start === active);
  return <section className="tc-panel tc-chart"><h3>Scheduled activity</h3><p>Tasks due per six-hour interval</p>
    <svg viewBox="0 0 412 157" role="group" aria-labelledby={title} className="tc-line"><title id={title}>Care tasks by scheduled due time</title>
      {[0, max / 2, max].map(value => <g key={value}><line x1="30" x2="392" y1={112 - 88 * value / max} y2={112 - 88 * value / max} stroke="#dce6e2" strokeDasharray="3 4"/>
        <text x="20" y={116 - 88 * value / max} textAnchor="end">{value}</text></g>)}
      <polygon points={'34,112 ' + line + ' 386,112'} fill="#e1f3eb"/><polyline points={line} fill="none" stroke="#24765a" strokeWidth="2.5"/>
      {points.map((p, index) => <g key={p.start} tabIndex={0} role="img" aria-label={p.day + ' ' + p.time + ', ' + p.count + ' tasks'}
        onFocus={() => setActive(p.start)} onBlur={() => setActive(null)} onMouseEnter={() => setActive(p.start)} onMouseLeave={() => setActive(null)}>
        <circle cx={p.x} cy={p.y} r="12" fill="transparent"/><circle cx={p.x} cy={p.y} r="3.5" fill="#24765a" stroke="white"/>
        {(points.length <= 8 || index % 2 === 0) && <text x={p.x} y="129" textAnchor="middle">{p.time}</text>}
        {p.time === '00:00' && <text x={p.x} y="146" textAnchor="middle">{p.day}</text>}
      </g>)}
    </svg>
    <div className="tc-legend-note" aria-live="polite"><i/>{point ? point.day + ' · ' + point.time + ' · ' + point.count + ' tasks' : 'Scheduled tasks'}</div>
  </section>;
}

export function StatusChart({ statuses, total }: Pick<Summary, 'statuses' | 'total'>) {
  return <section className="tc-panel tc-chart"><h3>Status distribution</h3><p>Current status of scheduled tasks</p><div className="tc-donut-layout">
    <svg viewBox="0 0 120 120" className="tc-donut" aria-label="Task status distribution" role="group">
      {statuses.map(([status, count], index) => {
        const start = statuses.slice(0, index).reduce((sum, entry) => sum + entry[1], 0) * 100 / total;
        const percent = count * 100 / total;
        return <circle key={status} data-status={status} className="tc-arc" cx="60" cy="60" r="48" pathLength="100" fill="none" strokeWidth="12"
          strokeDasharray={percent + ' ' + (100 - percent)} strokeDashoffset={-start} transform="rotate(-90 60 60)">
          <title>{label(status)} · {count} tasks · {Math.round(percent)}%</title></circle>;
      })}<text x="60" y="61" className="tc-donut-count" textAnchor="middle">{total}</text><text x="60" y="76" textAnchor="middle">Tasks</text>
    </svg><ul>{statuses.map(([status, count]) => <li key={status} title={Math.round(100 * count / total) + '% of tasks'}><TaskBadge status={status}/><b>{count}</b></li>)}</ul>
  </div></section>;
}

export function WorkloadChart({ caregivers }: Pick<Summary, 'caregivers'>) {
  const [showAll, setShowAll] = useState(false);
  return <section className="tc-panel tc-chart"><h3>Caregiver workload</h3><p>Assigned tasks per caregiver</p>
    <div className="tc-bars">{(showAll ? caregivers : caregivers.slice(0, 8)).map(person => <div key={person.id} title={person.total + ' tasks, ' + person.open + ' open'}>
      <div className="tc-bar-label"><span>{person.name}</span><b>{person.total}</b></div>
      <div className="tc-track"><i style={{ width: (100 * person.total / caregivers[0].total) + '%' }}/></div>
    </div>)}</div>{caregivers.length > 8 && <button className="tc-link" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : 'Show all ' + caregivers.length + ' caregivers'}</button>}</section>;
}

export function PeriodChart({ days }: { days: { name: string; completed: number; other: number }[] }) {
  const max = Math.max(1, ...days.map(day => day.completed + day.other));
  return <section className="tc-panel tc-chart"><h3>Completion by schedule day</h3><p>Completed tasks within each due-date group</p><div className="tc-bars">
    {days.map(day => <div key={day.name}><div className="tc-bar-label"><span>{day.name}</span><span>{day.completed} of {day.completed + day.other} completed</span></div>
      <div className="tc-track stacked"><i title={day.completed + ' completed'} style={{ width: 100 * day.completed / max + '%' }}/>
        <i title={day.other + ' other tasks'} style={{ width: 100 * day.other / max + '%' }}/></div></div>)}
    </div><div className="tc-legend-note"><i/>Completed <i className="other"/>Other statuses</div></section>;
}
