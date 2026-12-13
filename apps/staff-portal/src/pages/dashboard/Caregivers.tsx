import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { Users, Plus } from 'lucide-react';
import { DirectorySearch, PortalPage, QueryState } from '../../components/ui/PortalPage';
import { DirectoryMetrics, DirectoryTable, PersonLabel } from '../../components/ui/DirectoryTable';
import { GET_CAREGIVERS } from '../../features/caregivers/graphql/queries';
import { CaregiverPanel, OnboardCaregiver } from '../../features/caregivers/CaregiverPanel';
import { staffRoles } from '../../features/caregivers/staffRoles';
import { label } from '../../features/taskCenter/taskData';
import { useAuthStore } from '../../lib/store/authStore';
import { UserRole } from '../../lib/graphql/generated';

export default function CaregiversPage() {
  const { data, error, loading, refetch } = useQuery(GET_CAREGIVERS, { fetchPolicy: 'no-cache' });
  const user = useAuthStore(state => state.user);
  const coordinator = !!user?.roles.includes(UserRole.Coordinator);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useState('');
  const staff = data?.caregiverList ?? [];
  const profile = staff.find(c => c.id === selected);
  const active = staff.filter(c => c.active).length;
  const filtered = staff.filter(c => (!status || (c.active ? 'Active' : 'Inactive') === status) && (!role || c.role === role) &&
    [c.firstName + ' ' + c.lastName, c.email, c.phone].some(value => value?.toLowerCase().includes(search.trim().toLowerCase())));
  function saved() {
    setNotice(creating ? 'Caregiver account and profile created.' : 'Caregiver profile updated.');
    setCreating(false); setSelected('');
    void refetch().catch(() => undefined);
  }
  return <PortalPage title="Caregivers" context={<><Users size={15}/>Staff management</>} action={coordinator && <button className="tc-primary" onClick={() => setCreating(true)}><Plus size={16}/>Add caregiver</button>}>
    {notice && <p role="status" className="portal-note">{notice}</p>}
    {data && <DirectoryMetrics metrics={[['Team members', staff.length], ['Active accounts', active], ['Inactive accounts', staff.length - active]]}/>}
    <section className="tc-panel"><header className="tc-panel-heading"><h2>Care team directory</h2></header><div className="portal-toolbar">
      <DirectorySearch label="Search name or contact details" value={search} onChange={v => { setSearch(v); setPage(1); }}/>
      <select aria-label="Staff role" className="tc-control" value={role} onChange={e => { setRole(e.target.value); setPage(1); }}><option value="">All roles</option>{staffRoles.map(r => <option key={r} value={r}>{label(r)}</option>)}</select>
      <select aria-label="Account status" className="tc-control" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All accounts</option><option>Active</option><option>Inactive</option></select></div>
      {error || !data ? <QueryState error={error} loading={loading} retry={() => void refetch().catch(() => undefined)}/> :
        <DirectoryTable rows={filtered} rowKey={c => c.id} page={page} setPage={setPage} columns={[
          { label: 'Caregiver', render: c => <button className="portal-person" onClick={() => setSelected(c.id)}><PersonLabel first={c.firstName} last={c.lastName} detail={c.email}/></button> },
          { label: 'Role', render: c => label(c.role) }, { label: 'Phone', render: c => c.phone || 'Not recorded' },
          { label: 'Account', render: c => <span className={'portal-status' + (c.active ? '' : ' inactive')}>{c.active ? 'Active' : 'Inactive'}</span> },
        ]}/>}</section>
    {creating && <OnboardCaregiver close={() => setCreating(false)} saved={saved}/>}
    {profile && <CaregiverPanel profile={profile} close={() => setSelected('')} saved={saved} canEdit={coordinator || user?.userId === profile.id} canToggle={coordinator && user?.userId !== profile.id}/>}
  </PortalPage>;
}
