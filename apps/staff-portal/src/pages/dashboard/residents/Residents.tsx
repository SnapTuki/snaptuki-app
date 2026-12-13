import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { HeartPulse, Plus } from 'lucide-react';
import { DirectorySearch, PortalPage, QueryState } from '../../../components/ui/PortalPage';
import { DirectoryMetrics, DirectoryTable, PersonLabel } from '../../../components/ui/DirectoryTable';
import { RecordForm } from '../../../components/ui/RecordForm';
import { SidePanel } from '../../../components/ui/SidePanel';
import { identityFields, placementFields } from '../../../features/residents/components/residentFields';
import { GET_RESIDENTS } from '../../../features/residents/graphql/queries';
import { REGISTER_RESIDENT } from '../../../features/residents/graphql/mutations';
import { useAuthStore } from '../../../lib/store/authStore';
import { UserRole } from '../../../lib/graphql/generated';

export default function Residents() {
  const { data, error, loading, refetch } = useQuery(GET_RESIDENTS, { fetchPolicy: 'no-cache' });
  const [register] = useMutation(REGISTER_RESIDENT);
  const coordinator = useAuthStore(state => state.user?.roles.includes(UserRole.Coordinator));
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [mobility, setMobility] = useState('');
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const residents = data?.residentList ?? [];
  const active = residents.filter(r => r.status === 'Active').length;
  const filtered = residents.filter(r => (!status || r.status === status) && (!mobility || r.mobilityLevel === mobility) &&
    [r.firstName + ' ' + r.lastName, r.mrn, r.room].some(value => value?.toLowerCase().includes(search.trim().toLowerCase())));
  return <PortalPage title="Residents" context={<><HeartPulse size={15}/>Resident management</>} action={coordinator &&
    <button className="tc-primary" onClick={() => setCreating(true)}><Plus size={16}/>Admit resident</button>}>
    {data && <DirectoryMetrics metrics={[['Residents', residents.length], ['Active', active], ['Discharged', residents.length - active]]}/>}
    <section className="tc-panel"><header className="tc-panel-heading"><h2>Resident directory</h2></header>
      <div className="portal-toolbar"><DirectorySearch label="Search name, MRN or room" value={search} onChange={v => { setSearch(v); setPage(1); }}/>
        <select className="tc-control" aria-label="Resident status" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option>Active</option><option>Discharged</option></select>
        <select className="tc-control" aria-label="Mobility level" value={mobility} onChange={e => { setMobility(e.target.value); setPage(1); }}><option value="">All mobility levels</option>{['Independent','Assisted','Memory'].map(v => <option key={v}>{v}</option>)}</select></div>
      {error || !data ? <QueryState error={error} loading={loading} retry={() => void refetch().catch(() => undefined)}/> :
        <DirectoryTable rows={filtered} page={page} setPage={setPage} rowKey={r => r.residentId} columns={[
          { label: 'Resident', render: r => <Link className="portal-person" to={r.residentId}><PersonLabel first={r.firstName} last={r.lastName} detail={r.mrn}/></Link> },
          { label: 'Room', render: r => r.room || 'Not recorded' }, { label: 'Mobility level', render: r => r.mobilityLevel },
          { label: 'Status', render: r => <span className={'portal-status' + (r.status === 'Active' ? '' : ' inactive')}>{r.status}</span> },
        ]}/>}</section>
    {creating && <SidePanel title="Admit resident" onClose={() => setCreating(false)}><div className="portal-drawer"><RecordForm
      fields={[...identityFields(), { name: 'ssn', label: 'Finnish personal identity code', autoComplete: 'off' }, ...placementFields()]} submitLabel="Admit resident"
      onSave={async ({ firstName, lastName, birthDate, gender, ssn, room, mobilityLevel }) => {
        const result = await register({ variables: { input: { firstName, lastName, birthDate, gender, ssn, room, mobilityLevel } } });
        if (result.data) navigate(result.data.registerResident.residentId);
      }} onSaved={() => setCreating(false)}/></div></SidePanel>}
  </PortalPage>;
}
