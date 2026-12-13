import { useState } from 'react';
import { gql, type TypedDocumentNode } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';
import { Settings } from 'lucide-react';
import { PortalPage, ProfileFacts, QueryState } from '../../components/ui/PortalPage';
import { RecordForm } from '../../components/ui/RecordForm';
import { SidePanel } from '../../components/ui/SidePanel';
import { useAuthStore } from '../../lib/store/authStore';
import { GET_CAREGIVER_PROFILE } from '../../features/caregivers/graphql/queries';
import { SAVE_CONTACT } from '../../features/caregivers/graphql/mutations';
import { label } from '../../features/taskCenter/taskData';

const CHANGE_PASSWORD: TypedDocumentNode<{ changePassword: boolean }, { input: { userId: string; newPassword: string } }> = gql`
  mutation ChangeMyPassword($input: ChangePasswordInput!) { changePassword(input: $input) }`;
export default function SettingsPage() {
  const id = useAuthStore(state => state.user?.userId ?? '');
  const [mode, setMode] = useState<'phone' | 'password' | null>(null);
  const [notice, setNotice] = useState('');
  const { data, error, loading, refetch } = useQuery(GET_CAREGIVER_PROFILE, { variables: { id }, fetchPolicy: 'no-cache', skip: !id });
  const [update] = useMutation(SAVE_CONTACT);
  const [changePassword] = useMutation(CHANGE_PASSWORD);
  const profile = data?.caregiverById;
  return <PortalPage title="Settings" context={<><Settings size={15}/>My account</>}>
    {notice && <p role="status" className="portal-note">{notice}</p>}
    <div className="portal-grid"><section className="tc-panel"><header className="tc-panel-heading"><h2>Staff profile</h2>{profile && <button className="tc-control" onClick={() => setMode('phone')}>Edit phone number</button>}</header>
      {error || !profile ? <QueryState error={error} loading={loading} retry={() => void refetch().catch(() => undefined)} empty="No staff profile is linked to this account."/> :
        <ProfileFacts entries={[['Name', profile.firstName + ' ' + profile.lastName], ['Role', label(profile.role)], ['Work email', profile.email], ['Phone number', profile.phone]]}/>}</section>
      <section className="tc-panel"><header className="tc-panel-heading"><h2>Sign-in and security</h2></header><div className="portal-body"><button className="tc-control" onClick={() => setMode('password')}>Change password</button></div></section></div>
    {mode && <SidePanel title={mode === 'phone' ? 'Edit phone number' : 'Change password'} onClose={() => setMode(null)}><div className="portal-drawer"><RecordForm
      fields={mode === 'phone' ? [{ name: 'phone', label: 'Phone number', type: 'tel', initial: profile?.phone ?? '' }] :
        [{ name: 'password', label: 'New password (at least 8 characters)', type: 'password', minLength: 8, autoComplete: 'new-password' },
         { name: 'confirm', label: 'Confirm new password', type: 'password', autoComplete: 'new-password' }]}
      onSave={async values => { if (mode === 'phone') await update({ variables: { input: { id, phone: values.phone } } });
        else { if (values.confirm !== values.password) throw new Error('The passwords do not match.'); await changePassword({ variables: { input: { userId: id, newPassword: values.password } } }); }
      }} onSaved={() => { setNotice(mode === 'phone' ? 'Phone number updated.' : 'Password updated.'); if (mode === 'phone') void refetch().catch(() => undefined); setMode(null); }}/>
    </div></SidePanel>}
  </PortalPage>;
}
