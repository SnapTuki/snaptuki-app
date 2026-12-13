import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Plus, Clock, ChevronRight, Inbox } from 'lucide-react';
import { useAuthStore } from '../../../../lib/store/authStore';
import { UserRole } from '../../../../lib/graphql/generated';
import { TaskDrawer } from '../../../taskCenter/components/TaskDrawer';
import { DispatchDrawer } from '../../../taskCenter/components/DispatchDrawer';
import { GET_TODAY_CARE_TASKS, GET_TOMORROW_CARE_TASKS } from '../../../taskCenter/graphql/queries';

export default function CareTaskView({ residentId }: { residentId: string | null }) {
  const [selectedDateLabel, setSelectedDateLabel] = useState<'Today' | 'Tomorrow'>('Today');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [taskId, setTaskId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const coordinator = useAuthStore(state => state.user?.roles?.includes(UserRole.Coordinator));
  const { data, loading, error, refetch } = useQuery(selectedDateLabel === 'Today' ? GET_TODAY_CARE_TASKS : GET_TOMORROW_CARE_TASKS,
    { skip: !residentId, fetchPolicy: 'network-only', pollInterval: 30000 });
  const tasks = data?.tasks.filter(task => task.assignedToResident?.residentId === residentId &&
    (filterStatus === 'ALL' || task.status === filterStatus)) ?? [];

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="shrink-0 px-8 py-5 border-b border-slate-200 bg-white sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between gap-10 max-w-400 mx-auto">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Schedule</span>
              <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200">
                {(['Today', 'Tomorrow'] as const).map((d) => (
                  <button
                    key={d}
                    onClick={() => setSelectedDateLabel(d)}
                    className={`px-5 py-1.5 text-sm font-medium rounded-md transition-all ${selectedDateLabel === d ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-8">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-800 outline-none border border-transparent hover:border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-md py-1.5 px-2 cursor-pointer transition-all"
              >
                <option value="ALL">All Tasks</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          {coordinator && <button
            onClick={() => { setCreating(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" /> <span>Add New Task</span>
          </button>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="max-w-400 mx-auto">
          {error ? <p role="alert">{error.message}</p> : loading && !data ? (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <p className="text-sm font-medium animate-pulse">Loading schedule...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-slate-200 rounded-xl shadow-sm">
              <Inbox className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold text-slate-700">Empty Schedule</h3>
              <p className="text-slate-500 text-sm mt-1">No tasks are scheduled for this timeframe.</p>
              {coordinator && <button onClick={() => { setCreating(true); }} className="mt-6 px-6 py-2.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">Create Task</button>}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm divide-y divide-slate-100 overflow-hidden">
              {tasks.map((task) => (
                <button type="button"
                  key={task.id}
                  onClick={() => { setTaskId(task.id); }}
                  className={`group flex w-full items-center text-left px-6 py-5 transition-all cursor-pointer border-l-4 ${
                    task.status === 'CANCELLED' ? 'bg-slate-50 border-slate-300 opacity-60' :
                    task.status === 'COMPLETED' ? 'bg-emerald-50/30 border-emerald-500 opacity-70' :
                    task.priority === 'CRITICAL' ? 'bg-rose-50/30 border-rose-500 hover:bg-rose-50' :
                    'bg-white border-transparent hover:bg-slate-50 hover:border-blue-300'
                  }`}
                >
                  <div className="w-24 shrink-0 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className={`text-sm font-semibold ${task.status === 'CANCELLED' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                      {new Date(task.dueTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="w-32 shrink-0 flex flex-col gap-1.5 items-start">
                    {task.status === 'CANCELLED' && (
                       <span className="text-[9px] font-bold px-2 py-0.5 rounded-md tracking-wide uppercase bg-slate-200 text-slate-600">CANCELLED</span>
                    )}
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full tracking-wide uppercase ${
                      task.status === 'CANCELLED' ? 'bg-slate-100 text-slate-500' :
                      task.priority === 'CRITICAL' ? 'bg-rose-100 text-rose-700' :
                      task.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="flex-1 px-4 min-w-0">
                    <p className={`text-sm font-semibold truncate transition-colors ${task.status === 'CANCELLED' ? 'text-slate-500 line-through' : 'text-slate-900 group-hover:text-blue-600'}`}>
                      {task.title}
                    </p>
                  </div>
                  <div className={`w-56 shrink-0 flex items-center gap-3 ${task.status === 'CANCELLED' ? 'opacity-50' : ''}`}>
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-600 border border-slate-200">
                      {task.assignedToCaregiver?.firstName?.[0] || 'U'}
                    </div>
                    <span className="text-sm font-medium text-slate-700 truncate">
                      {task.assignedToCaregiver?.firstName} {task.assignedToCaregiver?.lastName}
                    </span>
                  </div>
                  <div className="w-16 shrink-0 flex justify-end">
                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-600 transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {taskId && <TaskDrawer taskId={taskId} onClose={() => setTaskId(null)} onUpdate={refetch} />}
      {creating && residentId && <DispatchDrawer residentId={residentId} onClose={() => setCreating(false)} onSuccess={refetch} />}
    </div>
  );
}
