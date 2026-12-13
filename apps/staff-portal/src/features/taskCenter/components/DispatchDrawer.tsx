import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Plus } from 'lucide-react';
import { ClinicalScheduler } from './ClinicalScheduler';
import { CaregiverSelect, type Caregiver } from './CaregiverSelect';
import { CareTaskDialog } from './CareTaskDialog';
import { SEARCH_RESIDENTS } from '../graphql/queries';
import { CREATE_ADHOC_TASK } from '../graphql/mutations';
import { label, personName, priorities } from '../taskData';

const field = 'mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-normal';
export function DispatchDrawer({ onClose, onSuccess, residentId }: {
  onClose: () => void; onSuccess: () => void; residentId?: string;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [caregiver, setCaregiver] = useState<Caregiver | null>(null);
  const [resident, setResident] = useState(residentId ?? '');
  const [search, setSearch] = useState('');
  const [dueTime, setDueTime] = useState(() => new Date(Date.now() + 30 * 60000).toISOString());
  const [notice, setNotice] = useState('');
  const { data, error, loading, refetch } = useQuery(SEARCH_RESIDENTS, { fetchPolicy: 'no-cache' });
  const residents = data?.residentList ?? [];
  const selected = residents.find(person => person.residentId === resident);
  const [createTask, { loading: saving }] = useMutation(CREATE_ADHOC_TASK);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!caregiver || !resident || !title.trim() || saving) return;
    if (Date.parse(dueTime) <= Date.now()) { setNotice('Choose a future due time.'); return; }
    try {
      await createTask({ variables: { input: { title: title.trim(), description, priority, residentId: resident, caregiverId: caregiver.id, dueTime, status: 'ASSIGNED' } } });
      onSuccess();
      onClose();
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : 'Could not create care task.'); }
  }
  const matches = residents.filter(person => personName(person).toLowerCase().includes(search.trim().toLowerCase()));
  return <CareTaskDialog title="Create care task" onClose={onClose}><form onSubmit={submit} className="flex min-h-0 flex-1 flex-col text-sm">
    <div className="flex-1 space-y-5 overflow-y-auto p-5">
      <label className="block font-medium">Task title<input className={field} required maxLength={100} value={title} onChange={e => setTitle(e.target.value)}/></label>
      <label className="block font-medium">Care instructions<textarea className={field} rows={3} value={description} onChange={e => setDescription(e.target.value)}/></label>
      <div><label className="block font-medium" htmlFor="create-task-resident">Resident</label>
        {resident ? <div className="mt-1 flex items-center justify-between rounded-md border border-slate-300 p-2"><span>{selected ? personName(selected) : 'Selected resident'}</span>
          {!residentId && <button type="button" onClick={() => setResident('')} className="text-teal-800 underline">Change</button>}</div> :
          <><input className={field} id="create-task-resident" placeholder="Search residents…" value={search} onChange={e => setSearch(e.target.value)}/>
            {search.trim() && !loading && !error && <div className="max-h-40 overflow-auto rounded-md border border-slate-200">
              {matches.length ? matches.map(person => <button key={person.residentId} className="block w-full px-3 py-2 text-left hover:bg-teal-50" type="button"
                onClick={() => { setResident(person.residentId); setSearch(''); }}>{personName(person)}</button>) : <p className="p-3">No matching residents</p>}</div>}</>}
        {loading && <p role="status">Loading residents…</p>}{error && <p role="alert">Couldn’t load residents. <button type="button" onClick={() => void refetch().catch(() => undefined)} className="underline">Retry</button></p>}
      </div>
      <CaregiverSelect value={caregiver} onChange={setCaregiver}/>
      <fieldset><legend className="mb-2 font-medium">Schedule</legend><ClinicalScheduler value={dueTime} onChange={setDueTime}/></fieldset>
      <label className="block font-medium">Priority<select className={field} value={priority} onChange={e => setPriority(e.target.value)}>{priorities.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></label>
    </div>
    {notice && <p role="alert" className="px-5 py-2 text-rose-800">{notice}</p>}
    <footer className="flex justify-end gap-3 border-t border-slate-200 p-4"><button type="button" className="rounded-md border border-slate-300 px-4 py-2" onClick={onClose}>Cancel</button>
      <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-[#196047] px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={saving || !title.trim() || !resident || !caregiver}><Plus size={16}/>{saving ? 'Creating…' : 'Create care task'}</button>
    </footer>
  </form></CareTaskDialog>;
}
