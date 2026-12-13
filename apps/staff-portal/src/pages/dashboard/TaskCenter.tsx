import { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client/react';
import { Search, Activity, Loader2, AlertCircle, User, CheckCircle2, RefreshCcw, LayoutList, CalendarDays, ChevronRight, Inbox, Plus } from 'lucide-react';
import { GET_TODAY_CARE_TASKS, GET_TOMORROW_CARE_TASKS, type TaskSummary } from '../../features/taskCenter/graphql/queries';
import { TaskDrawer } from '../../features/taskCenter/components/TaskDrawer';
import { DispatchDrawer } from '../../features/taskCenter/components/DispatchDrawer';
import { useAuthStore } from '../../lib/store/authStore';
import { UserRole } from '../../lib/graphql/generated';

const taskStatus = [
  { key: 'PENDING', label: 'Pending', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-800' },
  { key: 'ASSIGNED', label: 'Assigned', dot: 'bg-sky-500', badge: 'bg-sky-50 text-sky-800' },
  { key: 'COMPLETED', label: 'Completed', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-800' },
  { key: 'CANCELLED', label: 'Cancelled', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600' },
];

const personName = (person?: { firstName?: string; lastName?: string } | null) =>
  [person?.firstName, person?.lastName].filter(Boolean).join(' ') || 'Not specified';

const taskTime = (value?: string | null) => {
  if (!value) return 'No time';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'No time' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export default function TaskCenter() {
  const coordinator = useAuthStore(state => state.user?.roles?.includes(UserRole.Coordinator));
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTask, setSelectedTask] = useState<TaskSummary | null>(null);
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [scheduleView, setScheduleView] = useState<'Today' | 'Tomorrow'>('Today');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data, loading, error, refetch } = useQuery(scheduleView === 'Today' ? GET_TODAY_CARE_TASKS : GET_TOMORROW_CARE_TASKS, {
    fetchPolicy: 'network-only', pollInterval: 30000,
  });

  const selectedDate = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    if (scheduleView === 'Tomorrow') date.setDate(date.getDate() + 1);
    return date;
  }, [scheduleView]);

  const dayTasks = useMemo(() => data?.tasks ?? [], [data]);

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    return dayTasks.filter(task => {
      if (statusFilter !== 'ALL' && task.status !== statusFilter) return false;
      if (!query) return true;
      return [
        task.title, personName(task.assignedToResident),
        personName(task.assignedToCaregiver), task.id,
      ].some(value => (value ?? '').toLocaleLowerCase().includes(query));
    });
  }, [dayTasks, searchTerm, statusFilter]);

  const countByStatus = (status: string) => dayTasks.filter(t => t.status === status).length;
  const displayDate = selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f9f8] font-sans text-slate-800">
      <header className="border-b border-slate-200/80 bg-white px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-teal-700">
              <Activity className="h-4 w-4" aria-hidden="true" /> CARE OPERATIONS
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Task Center</h1>
            <p className="mt-1 text-sm text-slate-500">Coordinate daily resident care and keep your team on track.</p>
          </div>
          {coordinator && <button type="button" onClick={() => setIsDispatchOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
            <Plus className="h-4 w-4" aria-hidden="true" /> New care task
          </button>}
        </div>
      </header>

      <main className="w-full flex-1 px-5 py-7 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{scheduleView === 'Today' ? "Today's care" : "Tomorrow's care"}</h2>
              <p className="mt-0.5 text-sm text-slate-500">{displayDate}</p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1" aria-label="Schedule day">
              {(['Today', 'Tomorrow'] as const).map(day => (
                <button key={day} type="button" onClick={() => setScheduleView(day)}
                  aria-pressed={scheduleView === day}
                  className={'rounded-lg px-4 py-2 text-sm font-medium transition-colors ' +
                    (scheduleView === day ? 'bg-teal-50 text-teal-800 shadow-sm' : 'text-slate-500 hover:text-slate-800')}>
                  {day}
                </button>
              ))}
            </div>
          </div>

          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Task summary">
            {[
              { label: 'Total care tasks', count: dayTasks.length, tone: 'text-slate-900', icon: LayoutList },
              { label: 'Pending', count: countByStatus('PENDING'), tone: 'text-amber-700', icon: AlertCircle },
              { label: 'Assigned', count: countByStatus('ASSIGNED'), tone: 'text-sky-700', icon: User },
              { label: 'Completed', count: countByStatus('COMPLETED'), tone: 'text-emerald-700', icon: CheckCircle2 },
            ].map(item => (
              <div key={item.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 sm:text-sm">{item.label}</span>
                  <item.icon className={'h-4 w-4 ' + item.tone} aria-hidden="true" />
                </div>
                <div className={'mt-3 text-3xl font-semibold tabular-nums ' + item.tone}>{item.count}</div>
              </div>
            ))}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm" aria-label="Care task list">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
              <div>
                <h3 className="font-semibold text-slate-900">Care schedule</h3>
                <p className="text-xs text-slate-500">{filteredTasks.length} tasks shown</p>
              </div>
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                <label className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <span className="sr-only">Search care tasks</span>
                  <input value={searchTerm} onChange={event => setSearchTerm(event.target.value)}
                    placeholder="Search tasks or people"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-500 focus:bg-white" />
                </label>
                <button type="button" onClick={() => void refetch()} disabled={loading} title="Refresh care tasks" aria-label="Refresh care tasks"
                  className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50">
                  <RefreshCcw className={'h-4 w-4 ' + (loading ? 'animate-spin' : '')} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 px-4 py-3 sm:px-5" aria-label="Filter by task status">
              {[{ key: 'ALL', label: 'All', dot: '' }, ...taskStatus].map(filter => (
                <button key={filter.key} type="button" onClick={() => setStatusFilter(filter.key)}
                  aria-pressed={statusFilter === filter.key}
                  className={'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ' +
                    (statusFilter === filter.key ? 'border-teal-700 bg-teal-50 text-teal-800' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50')}>
                  {filter.label}
                </button>
              ))}
            </div>

            {error ? (
              <div role="alert" className="border-t border-slate-100 px-6 py-12 text-center">
                <AlertCircle className="mx-auto mb-3 h-8 w-8 text-rose-500" />
                <p className="font-medium text-slate-800">We couldn't load care tasks.</p>
                <button type="button" onClick={() => void refetch()} className="mt-3 text-sm font-semibold text-teal-700 hover:underline">Try again</button>
              </div>
            ) : loading && !data ? (
              <div className="flex items-center justify-center gap-2 border-t border-slate-100 py-16 text-sm text-slate-500">
                <Loader2 className="h-5 w-5 animate-spin" /> Loading care tasks…
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="border-t border-slate-100 px-6 py-16 text-center">
                <Inbox className="mx-auto mb-3 h-10 w-10 text-slate-300" aria-hidden="true" />
                <h4 className="font-semibold text-slate-800">No matching care tasks</h4>
                <p className="mt-1 text-sm text-slate-500">Try another day or adjust your search and status filter.</p>
                {(statusFilter !== 'ALL' || searchTerm) && (
                  <button type="button" onClick={() => { setStatusFilter('ALL'); setSearchTerm(''); }}
                    className="mt-4 text-sm font-semibold text-teal-700 hover:underline">Clear filters</button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border-t border-slate-100">
                {filteredTasks.slice().sort((a, b) => new Date(a.dueTime ?? 0).getTime() - new Date(b.dueTime ?? 0).getTime()).map(task => {
                  const status = taskStatus.find(item => item.key === task.status);
                  const important = task.priority === 'HIGH' || task.priority === 'CRITICAL';
                  return (
                    <button key={task.id} type="button" onClick={() => setSelectedTask(task)}
                      className="group flex w-full flex-col gap-3 px-4 py-4 text-left transition-colors hover:bg-teal-50/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-600 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
                      <div className="flex shrink-0 items-center gap-3 sm:w-24">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                          <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-slate-800">{taskTime(task.dueTime)}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900">{task.title}</span>
                          {important && <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">{task.priority === 'CRITICAL' ? 'Critical' : 'High priority'}</span>}
                        </div>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          Resident: <span className="font-medium text-slate-700">{personName(task.assignedToResident)}</span>
                          <span className="mx-2 text-slate-300">·</span>
                          Caregiver: {task.assignedToCaregiver ? personName(task.assignedToCaregiver) : 'Not assigned'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className={'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ' + (status?.badge ?? 'bg-slate-100 text-slate-600')}>
                          <span className={'h-1.5 w-1.5 rounded-full ' + (status?.dot ?? 'bg-slate-400')} />
                          {status?.label ?? task.status}
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700" aria-hidden="true" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
          {/* Future extension point: care team capacity, shift handover and calendar views. */}
        </div>
      </main>

      {selectedTask && <TaskDrawer taskId={selectedTask.id} onClose={() => setSelectedTask(null)} onUpdate={refetch} />}
      {isDispatchOpen && <DispatchDrawer onClose={() => setIsDispatchOpen(false)} onSuccess={() => refetch()} />}
    </div>
  );
}
