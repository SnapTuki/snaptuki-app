import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Formik, Field, Form } from 'formik';
import { X } from 'lucide-react';
import { useAuthStore } from '../../../lib/store/authStore';
import { UserRole } from '../../../lib/graphql/generated';
import { GET_CARE_TASK_DETAILS, type TaskDetails } from '../graphql/queries';
import { UPDATE_CARE_TASK, COMPLETE_CARE_TASK, CANCEL_CARE_TASK, REACTIVATE_CARE_TASK } from '../graphql/mutations';
import { CaregiverSelect, type Caregiver } from './CaregiverSelect';

const fieldClass = 'mt-2 block w-full rounded-lg border border-slate-300 p-3 text-slate-900 focus:border-teal-700 disabled:bg-slate-50';
const actionClass = 'rounded-lg border border-slate-300 px-4 py-2 font-medium disabled:opacity-50';

export function TaskDrawer({ taskId, onClose, onUpdate }: {
  taskId: string; onClose: () => void; onUpdate: () => void;
}) {
  const coordinator = !!useAuthStore(state => state.user?.roles?.includes(UserRole.Coordinator));
  const { data, error, loading, refetch } = useQuery(GET_CARE_TASK_DETAILS, {
    variables: { careTaskId: taskId }, fetchPolicy: 'no-cache', pollInterval: coordinator ? 0 : 30000,
  });
  const [notice, setNotice] = useState('');
  return (
    <div className="fixed inset-0 z-[110] flex justify-end">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-label="Care task details" className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white p-8 shadow-xl">
        <header className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 className="text-xl font-semibold">Care task details</h2>
          <button type="button" onClick={onClose} aria-label="Close task details" className={actionClass}><X size={18}/></button>
        </header>
        {notice && <p role="status" className="mt-4 text-teal-800">{notice}</p>}
        {error ? <p role="alert">{error.message}</p> : data?.careTaskDetails ? (
          <TaskForm key={taskId + '-' + data.careTaskDetails.version} task={data.careTaskDetails} coordinator={coordinator}
            onReload={async () => { setNotice(''); await refetch(); }}
            onSaved={async () => { setNotice('Care task saved.'); onUpdate(); await refetch(); }} />
        ) : <p className="py-6">{loading ? 'Loading care task…' : 'Care task unavailable.'}</p>}
      </section>
    </div>
  );
}

function TaskForm({ task, coordinator, onReload, onSaved }: {
  task: TaskDetails; coordinator: boolean; onReload: () => Promise<void>; onSaved: () => Promise<void>;
}) {
  const [now, setNow] = useState(() => Date.now());
  const due = Date.parse(task.dueTime);
  useEffect(() => {
    const delay = due - Date.now();
    if (delay <= 0) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.min(delay + 1, 2147483647));
    return () => clearTimeout(timer);
  }, [due, now]);
  const outstanding = ['ASSIGNED', 'NEED_ASSISTANCE', 'IN_PROGRESS', 'UNABLE_TO_COMPLETE'].includes(task.status);
  const editable = coordinator && outstanding && !!task.assignedToCaregiver && now < due;
  const canReactivate = coordinator && task.status === 'CANCELLED' && now < due;
  const [caregiver, setCaregiver] = useState<Caregiver | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [amend] = useMutation(UPDATE_CARE_TASK);
  const [reactivate] = useMutation(REACTIVATE_CARE_TASK);
  const [cancel] = useMutation(CANCEL_CARE_TASK);
  const [complete] = useMutation(COMPLETE_CARE_TASK);

  async function save(operation: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await operation();
      await onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this task.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <dl className="grid grid-cols-2 gap-4 py-6 text-sm">
        <div><dt className="text-slate-500">Resident</dt><dd>{task.assignedToResident?.firstName} {task.assignedToResident?.lastName}</dd></div>
        <div><dt className="text-slate-500">Assigned caregiver</dt><dd>{task.assignedToCaregiver?.firstName} {task.assignedToCaregiver?.lastName}</dd></div>
        <div><dt className="text-slate-500">Due</dt><dd>{new Date(due).toLocaleString()}</dd></div>
        <div><dt className="text-slate-500">Status</dt><dd>{task.status.replaceAll('_', ' ')}</dd></div>
      </dl>
      {error && <div role="alert" className="mb-4 rounded-lg bg-rose-50 p-4 text-rose-800">
        <p>{error}</p><button className="mt-2 underline" type="button" onClick={() => void onReload()}>Reload saved task</button>
      </div>}
      <Formik initialValues={{ title: task.title, description: task.description, priority: task.priority }}
        onSubmit={values => save(() => amend({ variables: { input: {
          id: task.id, expectedVersion: task.version, ...values,
        } } }))}>
        {({ dirty, values }) => (
          <Form className="space-y-5">
            <label className="block font-medium">Task title
              <Field name="title" className={fieldClass} disabled={!editable || busy} required maxLength={100} />
            </label>
            <label className="block font-medium">Care instructions
              <Field as="textarea" rows={5} name="description" className={fieldClass} disabled={!editable || busy} />
            </label>
            <label className="block font-medium">Priority
              <Field as="select" name="priority" className={fieldClass} disabled={!editable || busy}>
                {['LOW', 'NORMAL', 'HIGH', 'CRITICAL'].map(value => <option key={value}>{value}</option>)}
              </Field>
            </label>
            {editable && <button type="submit" disabled={!dirty || !values.title.trim() || busy}
              className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white disabled:opacity-50">Save changes</button>}
          </Form>
        )}
      </Formik>
      {canReactivate && <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
        <CaregiverSelect value={caregiver} onChange={setCaregiver} disabled={busy}/>
        <button className={actionClass} disabled={!caregiver || busy} onClick={() => caregiver && void save(() => reactivate({
          variables: { input: { careTaskId: task.id, expectedVersion: task.version, caregiverId: caregiver.id } },
        }))}>Reactivate task</button>
      </div>}
      {(outstanding || task.status === 'OVERDUE') && <div className="mt-6 flex gap-3 border-t border-slate-200 pt-4">
        {coordinator && <button className={actionClass} disabled={busy} onClick={() => {
          if (window.confirm('Cancel this care task?')) void save(() => cancel({ variables: { input: { careTaskId: task.id } } }));
        }}>Cancel task</button>}
        <button className={actionClass} disabled={busy} onClick={() => {
          const note = window.prompt('Complete this task? You can add a completion note.');
          if (note !== null) void save(() => complete({ variables: { input: { careTaskId: task.id, completionNote: note } } }));
        }}>Mark complete</button>
      </div>}
      {task.completionNote && <p className="pt-4">Completion note: {task.completionNote}</p>}
    </>
  );
}
