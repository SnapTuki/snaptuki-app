import { useMemo, useState } from 'react';
import { ChartNoAxesCombined, Info } from 'lucide-react';
import { peopleOptions, periods, periodTasks, type Period, type Schedule } from '../taskData';
import { summarize } from '../taskAnalytics';
import { ActivityChart, StatusChart, WorkloadChart, PeriodChart } from './TaskCharts';

export function TaskAnalytics({ schedule }: { schedule: Schedule }) {
  const [period, setPeriod] = useState<Period>('Both days');
  const [caregiver, setCaregiver] = useState('');
  const people = useMemo(() => peopleOptions(periodTasks(schedule, 'Both days'), 'caregiver'), [schedule]);
  const { summary, days } = useMemo(() => {
    const days = (['Today', 'Tomorrow'] as const).filter(day => period === 'Both days' || day === period).map(name => {
      const tasks = periodTasks(schedule, name).filter(task => !caregiver || task.assignedToCaregiver?.id === caregiver);
      const completed = tasks.filter(task => task.status === 'COMPLETED').length;
      return { name, tasks, completed, other: tasks.length - completed };
    });
    return { days, summary: summarize(days.flatMap(day => day.tasks)) };
  }, [schedule, period, caregiver]);
  return <>
    <div className="tc-section-head"><h2>Care task insights</h2><div className="tc-analytics-filters">
      <label>Schedule period<select value={period} onChange={event => setPeriod(event.target.value as Period)}>{periods.map(day => <option key={day}>{day}</option>)}</select></label>
      <label>Caregiver<select value={caregiver} onChange={event => setCaregiver(event.target.value)}><option value="">All caregivers</option>
        {caregiver && !people.some(([id]) => id === caregiver) && <option value={caregiver}>Previously selected caregiver</option>}
        {people.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
    </div></div>
    <div className="tc-kpis">{[
      ['Total tasks', summary.total], ['Completed', summary.completed], ['Open tasks', summary.open], ['Overdue', summary.overdue],
      ['Cancelled', summary.cancelled], ['Completion rate', summary.rate === null ? '—' : summary.rate + '%'],
    ].map(([name, value]) => <div key={name} title={name === 'Completion rate' ? 'Completed tasks divided by all tasks in this selection' : undefined}><span>{name}</span><strong>{value}</strong></div>)}</div>
    {summary.total > 0 ? <div className="tc-charts"><ActivityChart buckets={summary.buckets}/><StatusChart statuses={summary.statuses} total={summary.total}/>
      <WorkloadChart caregivers={summary.caregivers}/><PeriodChart days={days}/></div> :
      <div className="tc-panel tc-empty"><ChartNoAxesCombined/><h3>No tasks in this selection</h3><p>Choose another schedule period or caregiver.</p></div>}
    <p className="tc-scope"><Info size={15}/> Insights cover today’s and tomorrow’s schedules. Times reflect when tasks are due. Historical schedules and completion timestamps are unavailable.</p>
  </>;
}
