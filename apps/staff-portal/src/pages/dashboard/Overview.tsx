import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { PortalPage, QueryState } from '../../components/ui/PortalPage';
import { DirectoryMetrics } from '../../components/ui/DirectoryTable';
import { GET_TODAY_CARE_TASKS } from '../../features/taskCenter/graphql/queries';
import { TaskDrawer } from '../../features/taskCenter/components/TaskDrawer';
import { TaskBadge } from '../../features/taskCenter/components/TaskBadge';
import { fullDayFormat, timeFormat, personName } from '../../features/taskCenter/taskData';

export function Overview() {
  const { data, error, loading, refetch } = useQuery(GET_TODAY_CARE_TASKS, { fetchPolicy: 'no-cache', pollInterval: 30000 });
  const [selected, setSelected] = useState('');
  const tasks = data?.tasks ?? [];
  const attention = tasks.filter(task => ['OVERDUE','NEED_ASSISTANCE','UNABLE_TO_COMPLETE','MISSED'].includes(task.status))
    .sort((a,b) => Date.parse(a.dueTime) - Date.parse(b.dueTime));
  const refresh = () => { void refetch().catch(() => undefined); };
  return <PortalPage title="Care overview" context={<><CalendarDays size={15}/>{fullDayFormat.format(new Date())}</>}
    action={<Link className="tc-primary" to="/dashboard/tasks">Open Task Center<ArrowUpRight size={15}/></Link>}>
    {data && <DirectoryMetrics metrics={[['Scheduled today', tasks.length], ['Require attention', attention.length], ['Completed', tasks.filter(t => t.status === 'COMPLETED').length]]}/>}
    <div className="portal-grid"><section className="tc-panel"><header className="tc-panel-heading"><h2>Tasks requiring attention</h2></header>
      {error || !data || !attention.length ? <QueryState error={error} loading={loading} retry={refresh} empty="No tasks require attention in today’s schedule."/> :
        <ul className="portal-list">{attention.map(t => <li key={t.id}><button className="portal-person" onClick={() => setSelected(t.id)}>{t.title}</button><small>{personName(t.assignedToResident)} · {timeFormat.format(new Date(t.dueTime))}</small><TaskBadge status={t.status}/></li>)}</ul>}</section>
      <section className="tc-panel"><header className="tc-panel-heading"><h2>Directories</h2></header><ul className="portal-list">
        <li><Link className="tc-link" to="/dashboard/residents">Resident directory<ArrowUpRight size={14}/></Link></li>
        <li><Link className="tc-link" to="/dashboard/caregivers">Care team directory<ArrowUpRight size={14}/></Link></li></ul></section></div>
    {selected && <TaskDrawer taskId={selected} onClose={() => setSelected('')} onUpdate={refresh}/>}
  </PortalPage>;
}
