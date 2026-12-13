import { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Plus } from 'lucide-react';
import { TaskDrawer } from '../../../taskCenter/components/TaskDrawer';
import { DispatchDrawer } from '../../../taskCenter/components/DispatchDrawer';
import { CareTasks } from '../../../taskCenter/components/CareTasks';
import { GET_TASK_SCHEDULE } from '../../../taskCenter/graphql/queries';
import { QueryState } from '../../../../components/ui/PortalPage';
import { useAuthStore } from '../../../../lib/store/authStore';
import { UserRole } from '../../../../lib/graphql/generated';

export default function CareTaskView({ residentId }: { residentId: string | null }) {
  const [task, setTask] = useState('');
  const [creating, setCreating] = useState(false);
  const coordinator = useAuthStore(state => state.user?.roles.includes(UserRole.Coordinator));
  const { data, error, loading, refetch } = useQuery(GET_TASK_SCHEDULE, { fetchPolicy: 'no-cache', pollInterval: 30000, skip: !residentId });
  const schedule = useMemo(() => data && ({
    today: data.today.filter(task => task.assignedToResident?.residentId === residentId),
    tomorrow: data.tomorrow.filter(task => task.assignedToResident?.residentId === residentId),
  }), [data, residentId]);
  const refresh = () => { void refetch().catch(() => undefined); };
  return <>{coordinator && <div className="mb-4 flex justify-end"><button className="tc-primary" onClick={() => setCreating(true)}><Plus size={15}/>Create care task</button></div>}
    {error || !schedule ? <QueryState error={error} loading={loading} retry={refresh}/> :
      <CareTasks schedule={schedule} now={new Date().getTime()} onOpen={setTask} refreshing={loading} onRefresh={refresh}/>}
    {task && <TaskDrawer taskId={task} onClose={() => setTask('')} onUpdate={refresh}/>}
    {creating && residentId && <DispatchDrawer residentId={residentId} onClose={() => setCreating(false)} onSuccess={refresh}/>}
  </>;
}
