import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import { SidePanel } from '../../components/ui/SidePanel';
import { ProfileFacts } from '../../components/ui/PortalPage';
import { RecordForm } from '../../components/ui/RecordForm';
import { label } from '../taskCenter/taskData';
import type { CaregiverProfile } from './graphql/queries';
import { ONBOARD_CAREGIVER, SAVE_CONTACT, SET_ACTIVE } from './graphql/mutations';

import { staffRoles } from './staffRoles';
export function OnboardCaregiver({ close, saved }: { close: () => void; saved: () => void }) {
  const [onboard] = useMutation(ONBOARD_CAREGIVER);
  return <SidePanel title="Add caregiver" onClose={close}><div className="portal-drawer"><RecordForm submitLabel="Create account and profile" onSaved={saved}
    fields={[
      { name: 'firstName', label: 'First name' }, { name: 'lastName', label: 'Last name' }, { name: 'email', label: 'Work email', type: 'email' },
      { name: 'phone', label: 'Phone number', type: 'tel' }, { name: 'role', label: 'Role', options: staffRoles },
      { name: 'employmentType', label: 'Employment type', options: ['FULL_TIME', 'PART_TIME', 'CONTRACT'] },
      { name: 'hireDate', label: 'Hire date', type: 'date' }, { name: 'birthDate', label: 'Date of birth', type: 'date', max: new Date().toISOString().slice(0, 10) },
      { name: 'password', label: 'Initial password (at least 8 characters)', type: 'password', minLength: 8, autoComplete: 'new-password' },
    ]} onSave={({ firstName, lastName, email, password, phone, role, employmentType, hireDate, birthDate }) =>
      onboard({ variables: { input: { firstName, lastName, email, password, phone, role, employmentType, hireDate, birthDate } } })}/>
  </div></SidePanel>;
}
export function CaregiverPanel({ profile, close, canEdit, canToggle, saved }: {
  profile: CaregiverProfile; close: () => void; canEdit: boolean; canToggle: boolean; saved: () => void;
}) {
  const [mode, setMode] = useState<'view' | 'contact' | 'access'>('view');
  const [update] = useMutation(SAVE_CONTACT);
  const [toggle] = useMutation(SET_ACTIVE);
  const access = profile.active ? 'Deactivate account' : 'Reactivate account';
  return <SidePanel title={profile.firstName + ' ' + profile.lastName} onClose={close}><div className="portal-drawer">
    <span className={'portal-status' + (profile.active ? '' : ' inactive')}>{profile.active ? 'Active' : 'Inactive'}</span>
    <ProfileFacts entries={[['Role', label(profile.role)], ['Work email', profile.email], ['Phone number', profile.phone], ['Employment', label(profile.employmentType)],
      ['Hire date', profile.hireDate.slice(0, 10)], ['Date of birth', profile.birthDate?.slice(0, 10)]]}/>
    <h3 className="mb-2 font-semibold">Certifications</h3>{profile.certifications.length ? <ul className="portal-list">{profile.certifications.map(c =>
      <li key={c.id}>{c.name}<small>{c.issuer} · {c.validFrom.slice(0, 10)}{c.validTo && ' – ' + c.validTo.slice(0, 10)}</small></li>)}</ul> : <p className="text-sm text-slate-600">No certifications recorded.</p>}
    <div className="mt-5 border-t border-slate-200 pt-4">{mode === 'view' ? <div className="portal-actions">
      {canEdit && <button className="tc-control" onClick={() => setMode('contact')}>Edit phone number</button>}
      {canToggle && <button className="tc-control" onClick={() => setMode('access')}>{access}</button>}</div> :
      <><RecordForm fields={mode === 'contact' ? [{ name: 'phone', label: 'Phone number', type: 'tel', initial: profile.phone ?? '' }] : []}
        submitLabel={mode === 'contact' ? 'Save phone number' : access}
        onSave={values => mode === 'contact' ? update({ variables: { input: { id: profile.id, phone: values.phone } } }) : toggle({ variables: { id: profile.id, active: !profile.active } })}
        onSaved={saved}>{mode === 'access' && <p>{profile.active ? 'This caregiver will lose access to the staff portal.' : 'This caregiver will be able to sign in again.'}</p>}</RecordForm>
        <button className="tc-link mt-3" onClick={() => setMode('view')}>Back</button></>}
    </div></div></SidePanel>;
}
