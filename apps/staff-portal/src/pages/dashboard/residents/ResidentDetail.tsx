import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { ChevronLeft } from 'lucide-react';
import { PortalPage, QueryState } from '../../../components/ui/PortalPage';
import { GET_RESIDENT_BY_ID } from '../../../features/residents/graphql/queries';
import { ResidentOverview } from '../../../features/residents/components/ResidentOverview';
import { ResidentCareRecord } from '../../../features/residents/components/ResidentCareRecord';
import CareTaskView from '../../../features/residents/components/TaskIncidentView/CareTaskView';
import { useAuthStore } from '../../../lib/store/authStore';
import { UserRole } from '../../../lib/graphql/generated';

export default function ResidentDetail() {
  const { id = '' } = useParams();
  const coordinator = !!useAuthStore(state => state.user?.roles.includes(UserRole.Coordinator));
  const [tab, setTab] = useState('Profile');
  const [notice, setNotice] = useState('');
  const { data, error, loading, refetch } = useQuery(GET_RESIDENT_BY_ID, { variables: { residentId: id }, fetchPolicy: 'no-cache' });
  const resident = data?.getResidentById;
  function refresh() { setNotice('Resident record updated.'); void refetch().catch(() => undefined); }
  return <PortalPage title={resident ? resident.firstName + ' ' + resident.lastName : 'Resident profile'} context={<Link to="/dashboard/residents"><ChevronLeft size={15}/>Resident directory</Link>}
    action={resident && <span className={'portal-status' + (resident.status === 'Active' ? '' : ' inactive')}>{resident.status}</span>}>
    {error || !resident ? <QueryState error={error} loading={loading} retry={() => void refetch().catch(() => undefined)} empty="Resident unavailable."/> : <>
      <nav className="portal-subnav" aria-label="Resident profile sections">{['Profile', 'Care record', 'Care tasks'].map(name =>
        <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}</nav>
      {notice && <p role="status" className="portal-note">{notice}</p>}
      {tab === 'Profile' && <ResidentOverview key={id} resident={resident} canEdit={coordinator} refresh={refresh}/>}
      {tab === 'Care record' && <ResidentCareRecord key={id} resident={resident} canEdit={coordinator} refresh={refresh}/>}
      {tab === 'Care tasks' && <CareTaskView residentId={id}/>}
    </>}
  </PortalPage>;
}
