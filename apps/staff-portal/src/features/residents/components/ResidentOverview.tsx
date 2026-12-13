import { useState } from 'react';
import { useMutation } from '@apollo/client/react';
import type { ResidentProfile } from '../graphql/queries';
import { DISCHARGE_RESIDENT, UPDATE_PLACEMENT, UPDATE_RESIDENT_IDENTITY } from '../graphql/mutations';
import { SidePanel } from '../../../components/ui/SidePanel';
import { RecordForm } from '../../../components/ui/RecordForm';
import { ProfileFacts } from '../../../components/ui/PortalPage';
import { identityFields, placementFields } from './residentFields';
import { label } from '../../taskCenter/taskData';

export function ResidentOverview({ resident, canEdit, refresh }: { resident: ResidentProfile; canEdit: boolean; refresh: () => void }) {
  const [mode, setMode] = useState<'Identity' | 'Placement' | 'Discharge' | null>(null);
  const [identity] = useMutation(UPDATE_RESIDENT_IDENTITY);
  const [placement] = useMutation(UPDATE_PLACEMENT);
  const [discharge] = useMutation(DISCHARGE_RESIDENT);
  const id = resident.residentId;
  return <div className="portal-grid">
    <section className="tc-panel"><header className="tc-panel-heading"><h2>Resident identity</h2>{canEdit && <button className="tc-control" onClick={() => setMode('Identity')}>Edit identity</button>}</header>
      <ProfileFacts entries={[['First name', resident.firstName], ['Last name', resident.lastName], ['Date of birth', resident.birthDate.slice(0, 10)], ['Gender', label(resident.gender)], ['Medical record number', resident.mrn]]}/></section>
    <section className="tc-panel"><header className="tc-panel-heading"><h2>Placement</h2>{canEdit && <button className="tc-control" onClick={() => setMode('Placement')}>Edit placement</button>}</header>
      <ProfileFacts entries={[['Room', resident.room], ['Mobility level', resident.mobilityLevel], ['Admission status', resident.status]]}/>
      {canEdit && resident.status === 'Active' && <div className="portal-actions"><button className="tc-control" onClick={() => setMode('Discharge')}>Discharge resident</button></div>}</section>
    {mode && <SidePanel title={mode === 'Discharge' ? 'Discharge resident' : 'Edit ' + mode.toLowerCase()} onClose={() => setMode(null)}>
      <div className="portal-drawer"><RecordForm fields={mode === 'Identity' ? identityFields(resident) : mode === 'Placement' ? placementFields(resident) : []}
        submitLabel={mode === 'Discharge' ? 'Confirm discharge' : 'Save changes'} onSave={async values => {
          if (mode === 'Discharge') await discharge({ variables: { id } });
          else if (mode === 'Placement') await placement({ variables: { input: { residentId: id, mobilityLevel: values.mobilityLevel, room: values.room } } });
          else await identity({ variables: { input: { residentId: id, firstName: values.firstName, lastName: values.lastName, gender: values.gender, birthDate: new Date(values.birthDate).toISOString() } } });
        }} onSaved={() => { setMode(null); refresh(); }}>{mode === 'Discharge' && <p>Mark {resident.firstName} {resident.lastName} as discharged?</p>}</RecordForm></div>
    </SidePanel>}
  </div>;
}
