import { Activity, useEffect, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, ChartNoAxesCombined, ClipboardList, LoaderCircle, Plus, WifiOff } from 'lucide-react';
import { useAuthStore } from '../../lib/store/authStore';
import { UserRole } from '../../lib/graphql/generated';
import { CareTasks } from '../../features/taskCenter/components/CareTasks';
import { TaskAnalytics } from '../../features/taskCenter/components/TaskAnalytics';
import { TaskDrawer } from '../../features/taskCenter/components/TaskDrawer';
import { DispatchDrawer } from '../../features/taskCenter/components/DispatchDrawer';
import { GET_TASK_SCHEDULE } from '../../features/taskCenter/graphql/queries';
import { fullDayFormat } from '../../features/taskCenter/taskData';
import '../../features/taskCenter/taskCenter.css';

export default function TaskCenter() {
  const coordinator = useAuthStore(state => state.user?.roles?.includes(UserRole.Coordinator));
  const [params] = useSearchParams();
  const analytics = params.get('view') === 'analytics';
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const { data, error, loading, refetch } = useQuery(GET_TASK_SCHEDULE, { fetchPolicy: 'no-cache', pollInterval: 30000 });
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const refresh = () => { void refetch().catch(() => undefined); };
  return <div className="tc">
    <header className="tc-header"><div><p className="tc-date"><CalendarDays size={15}/>{fullDayFormat.format(now)}</p><h1>Task Center</h1></div>
      {coordinator && <button className="tc-primary" onClick={() => setCreating(true)}><Plus size={17}/>Create care task</button>}</header>
    <nav className="tc-tabs" aria-label="Task Center views">
      <Link to="?view=tasks" aria-current={!analytics ? 'page' : undefined}><ClipboardList size={17}/>Care tasks</Link>
      <Link to="?view=analytics" aria-current={analytics ? 'page' : undefined}><ChartNoAxesCombined size={17}/>Analytics &amp; insights</Link>
    </nav>
    {notice && <div role="status" className="tc-notice">{notice}<button onClick={() => setNotice('')}>Dismiss</button></div>}
    {error ? <div role="alert" className="tc-panel tc-empty"><WifiOff/><h2>Care schedule unavailable</h2><p>We couldn’t retrieve the current schedule.</p>
      <button className="tc-control" onClick={refresh}>Try again</button></div> : !data ? <div role="status" className="tc-panel tc-empty"><LoaderCircle className="animate-spin"/>Loading care schedule…</div> : <>
      <Activity mode={analytics ? 'hidden' : 'visible'}><CareTasks schedule={data} now={now} refreshing={loading} onRefresh={refresh} onOpen={setSelected}/></Activity>
      <Activity mode={analytics ? 'visible' : 'hidden'}><TaskAnalytics schedule={data}/></Activity>
    </>}
    {selected && <TaskDrawer taskId={selected} onClose={() => setSelected(null)} onUpdate={refresh}/>}
    {creating && <DispatchDrawer onClose={() => setCreating(false)} onSuccess={() => { setNotice('Care task created.'); refresh(); }}/>}
  </div>;
}
