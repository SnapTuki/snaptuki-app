import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { CalendarClock, Pencil, UserRound } from 'lucide-react';
import { useAuthStore } from '../../../lib/store/authStore';
import { UserRole } from '../../../lib/graphql/generated';
import { GET_CARE_TASK_DETAILS, type TaskDetails } from '../graphql/queries';
import { UPDATE_CARE_TASK, COMPLETE_CARE_TASK, CANCEL_CARE_TASK, REACTIVATE_CARE_TASK, ASSIGN_CARE_TASK, RESCHEDULE_CARE_TASK } from '../graphql/mutations';
import { CaregiverSelect, type Caregiver } from './CaregiverSelect';
import { CareTaskDialog } from './CareTaskDialog';
import { DateTimePicker } from './DateTimePicker';
import { TaskBadge } from './TaskBadge';
import { fullDayFormat, isOpen, label, personName, priorities, timeFormat } from '../taskData';

const field = 'mt-1 block w-full rounded-md border border-slate-300 p-2 text-sm font-normal';
const action = 'inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50';
type Mode = 'Edit details' | 'Change caregiver' | 'Reschedule' | 'Reactivate task' | 'Cancel task' | 'Mark complete';

export function TaskDrawer({ taskId, onClose, onUpdate }: { taskId: string; onClose: () => void; onUpdate: () => void }) {
  const coordinator = !!useAuthStore(state => state.user?.roles?.includes(UserRole.Coordinator));
  const { data, error, loading, refetch } = useQuery(GET_CARE_TASK_DETAILS, {
    variables: { careTaskId: taskId }, fetchPolicy: 'no-cache', pollInterval: coordinator ? 0 : 30000,
  });
  const [notice, setNotice] = useState('');
  async function reload() {
    try { await refetch(); } catch { /* The query error renders the retry action. */ }
  }
  return <CareTaskDialog title="Care task details" onClose={onClose}><div className="flex-1 overflow-y-auto p-5 text-sm">
    {notice && <p role="status" className="mb-4 rounded-md bg-emerald-50 p-3 text-emerald-800">{notice}</p>}
    {error ? <div role="alert">{error.message} <button className={action} onClick={reload}>Retry</button></div> : data?.careTaskDetails ?
      <TaskForm key={taskId + '-' + data.careTaskDetails.version} task={data.careTaskDetails} coordinator={coordinator} onReload={reload}
        onSaved={async () => { setNotice('Care task saved.'); onUpdate(); await reload(); }}/> :
      <p role="status">{loading ? 'Loading care task…' : 'Care task unavailable.'}</p>}
  </div></CareTaskDialog>;
}

function TaskForm({ task, coordinator, onReload, onSaved }: {
  task: TaskDetails; coordinator: boolean; onReload: () => Promise<void>; onSaved: () => Promise<void>;
}) {
  const due = Date.parse(task.dueTime);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (due <= now) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(due - Date.now() + 1, 2147483647)));
    return () => clearTimeout(timer);
  }, [due, now]);
  const open = isOpen(task);
  const canEdit = coordinator && !!task.assignedToCaregiver && now < due &&
    ['ASSIGNED', 'IN_PROGRESS', 'NEED_ASSISTANCE', 'UNABLE_TO_COMPLETE'].includes(task.status);
  const canReactivate = coordinator && task.status === 'CANCELLED' && now < due;
  const [mode, setMode] = useState<Mode | null>(null);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [priority, setPriority] = useState(task.priority);
  const [caregiver, setCaregiver] = useState<Caregiver | null>(null);
  const [dueTime, setDueTime] = useState(task.dueTime);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [amend] = useMutation(UPDATE_CARE_TASK);
  const [assign] = useMutation(ASSIGN_CARE_TASK);
  const [reschedule] = useMutation(RESCHEDULE_CARE_TASK);
  const [reactivate] = useMutation(REACTIVATE_CARE_TASK);
  const [cancel] = useMutation(CANCEL_CARE_TASK);
  const [complete] = useMutation(COMPLETE_CARE_TASK);
  const input = { careTaskId: task.id };
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      switch (mode) {
        case 'Edit details': await amend({ variables: { input: { id: task.id, expectedVersion: task.version, title, description, priority } } }); break;
        case 'Change caregiver': if (!caregiver) return; await assign({ variables: { input: { ...input, caregiverId: caregiver.id } } }); break;
        case 'Reactivate task': if (!caregiver) return; await reactivate({ variables: { input: { ...input, caregiverId: caregiver.id, expectedVersion: task.version } } }); break;
        case 'Reschedule': await reschedule({ variables: { input: { ...input, newDueTime: dueTime } } }); break;
        case 'Cancel task': await cancel({ variables: { input } }); break;
        case 'Mark complete': await complete({ variables: { input: { ...input, completionNote: note } } }); break;
        default: return;
      }
      await onSaved();
      setMode(null);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save this task.'); }
    finally { setBusy(false); }
  }
  const invalid = (mode === 'Edit details' && (!canEdit || !title.trim())) ||
    (mode === 'Reschedule' && Date.parse(dueTime) <= Math.max(due, now)) ||
    (mode === 'Reactivate task' && (!caregiver || !canReactivate)) ||
    (mode === 'Change caregiver' && (!caregiver || caregiver.id === task.assignedToCaregiver?.id));
  return <><TaskBadge status={task.status}/><h3 className="my-3 text-2xl font-semibold tracking-tight text-[#193832]">{task.title}</h3>
    <dl className="grid grid-cols-2 gap-4 border-y border-slate-200 py-4">
      {[['Resident', personName(task.assignedToResident)], ['Assigned caregiver', personName(task.assignedToCaregiver)],
        ['Scheduled', fullDayFormat.format(due) + ' · ' + timeFormat.format(due)], ['Priority', label(task.priority)]].map(([key, value]) =>
        <div key={key}><dt className="mb-1 text-xs text-slate-600">{key}</dt><dd className="font-medium">{value}</dd></div>)}
    </dl><h4 className="mt-5 font-semibold">Care instructions</h4><p className="mt-1 whitespace-pre-wrap break-words">{task.description || 'No instructions recorded.'}</p>
    {task.completionNote && <><h4 className="mt-4 font-semibold">Completion note</h4><p className="whitespace-pre-wrap">{task.completionNote}</p></>}
    {!mode ? <div className="mt-6 flex flex-wrap gap-2">
      {canEdit && <button className={action} onClick={() => setMode('Edit details')}><Pencil size={14}/>Edit details</button>}
      {coordinator && open && <><button className={action} onClick={() => setMode('Change caregiver')}><UserRound size={14}/>Change caregiver</button>
        <button className={action} onClick={() => setMode('Reschedule')}><CalendarClock size={14}/>Reschedule</button></>}
      {canReactivate && <button className={action} onClick={() => setMode('Reactivate task')}>Reactivate task</button>}
      {open && <button className={action} onClick={() => setMode('Mark complete')}>Mark complete</button>}
      {coordinator && open && <button className={action} onClick={() => setMode('Cancel task')}>Cancel task</button>}
    </div> : <form onSubmit={submit} className="mt-6 space-y-3 border-t border-slate-200 pt-4"><h4 className="text-base font-semibold">{mode}</h4>
      {mode === 'Edit details' && <><label className="block">Task title<input className={field} value={title} onChange={e => setTitle(e.target.value)} required maxLength={100}/></label>
        <label className="block">Care instructions<textarea rows={3} className={field} value={description} onChange={e => setDescription(e.target.value)}/></label>
        <label className="block">Priority<select className={field} value={priority} onChange={e => setPriority(e.target.value)}>{priorities.map(p => <option key={p} value={p}>{label(p)}</option>)}</select></label></>}
      {(mode === 'Change caregiver' || mode === 'Reactivate task') && <CaregiverSelect value={caregiver} onChange={setCaregiver} disabled={busy}/>}
      {mode === 'Reschedule' && <><p>Choose a future time after the current deadline.</p><DateTimePicker value={dueTime} onChange={setDueTime} disabled={busy}/></>}
      {mode === 'Mark complete' && <label className="block">Completion note (optional)<textarea className={field} rows={3} value={note} onChange={e => setNote(e.target.value)}/></label>}
      {mode === 'Cancel task' && <p>Cancel this care task for {personName(task.assignedToResident)}?</p>}
      {error && <div role="alert" className="rounded-md bg-rose-50 p-3 text-rose-800"><p>{error}</p><button className="underline" type="button" onClick={onReload}>Reload saved task</button></div>}
      <div className="flex gap-2"><button type="submit" className="rounded-md bg-[#196047] px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={invalid || busy}>{busy ? 'Saving…' : mode === 'Cancel task' ? 'Confirm cancellation' : mode === 'Mark complete' ? 'Confirm completion' : 'Save changes'}</button>
        <button className={action} type="button" disabled={busy} onClick={() => { setMode(null); setError(''); setTitle(task.title); setDescription(task.description ?? ''); setPriority(task.priority); setDueTime(task.dueTime); setCaregiver(null); setNote(''); }}>Back</button></div>
    </form>}</>;
}
