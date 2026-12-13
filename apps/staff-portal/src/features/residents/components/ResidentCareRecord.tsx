import { useState, type ReactNode } from 'react';
import { useMutation } from '@apollo/client/react';
import { RecordForm, type FormField } from '../../../components/ui/RecordForm';
import { SidePanel } from '../../../components/ui/SidePanel';
import type { Contact, ResidentProfile } from '../graphql/queries';
import { ADD_ALLERGY, ADD_MEDICATION, UPDATE_CONTACTS } from '../graphql/mutations';
import { label } from '../../taskCenter/taskData';

const allergyFields: FormField[] = [{ name: 'name', label: 'Allergen' }, { name: 'reaction', label: 'Reaction' },
  { name: 'severity', label: 'Severity', options: ['MILD', 'MODERATE', 'SEVERE'] }, { name: 'notes', label: 'Notes', optional: true }];
const medicationFields: FormField[] = [{ name: 'name', label: 'Medication' }, { name: 'dosage', label: 'Dose' },
  { name: 'frequency', label: 'Frequency' }, { name: 'startDate', label: 'Start date', type: 'date' },
  { name: 'endDate', label: 'End date', type: 'date', optional: true }, { name: 'prescribedBy', label: 'Prescriber', optional: true }];
function contactFields(contact?: Contact): FormField[] {
  return [{ name: 'name', label: 'Contact name', initial: contact?.name }, { name: 'relation', label: 'Relationship', initial: contact?.relation },
    { name: 'phone', label: 'Phone number', type: 'tel', initial: contact?.phone }, { name: 'email', label: 'Email', type: 'email', initial: contact?.email ?? '', optional: true }];
}
function RecordSection({ title, action, children, empty }: { title: string; action: ReactNode; children: ReactNode[]; empty: string }) {
  return <section className="tc-panel"><header className="tc-panel-heading"><h2>{title}</h2>{action}</header>
    {children.length ? <ul className="portal-list">{children}</ul> : <p className="portal-body text-sm text-slate-600">{empty}</p>}</section>;
}

export function ResidentCareRecord({ resident, canEdit, refresh }: { resident: ResidentProfile; canEdit: boolean; refresh: () => void }) {
  const [mode, setMode] = useState<'Add allergy' | 'Add medication' | 'Add contact' | 'Edit contact' | 'Remove contact' | null>(null);
  const [selected, setSelected] = useState<Contact>();
  const [allergy] = useMutation(ADD_ALLERGY);
  const [medication] = useMutation(ADD_MEDICATION);
  const [saveContacts] = useMutation(UPDATE_CONTACTS);
  const residentId = resident.residentId;
  return <div className="portal-grid">
    <RecordSection title="Allergies" empty="No allergies recorded." action={canEdit && <button className="tc-control" onClick={() => setMode('Add allergy')}>Add allergy</button>}>
      {resident.allergies.map(entry => <li key={entry.id}><b>{entry.name}</b><small>{label(entry.severity)} · {entry.reaction}</small>{entry.notes && <small>{entry.notes}</small>}</li>)}</RecordSection>
    <RecordSection title="Medications" empty="No medications recorded." action={canEdit && <button className="tc-control" onClick={() => setMode('Add medication')}>Add medication</button>}>
      {resident.medications.map(entry => <li key={entry.id}><b>{entry.name}</b><small>{entry.dosage} · {entry.frequency}</small>
        <small>From {entry.startDate.slice(0, 10)}{entry.endDate && ' to ' + entry.endDate.slice(0, 10)}{entry.prescribedBy && ' · ' + entry.prescribedBy}</small></li>)}</RecordSection>
    <RecordSection title="Emergency contacts" empty="No emergency contacts recorded." action={canEdit && <button className="tc-control" onClick={() => { setSelected(undefined); setMode('Add contact'); }}>Add contact</button>}>
      {resident.contacts.map(entry => <li key={entry.id}><b>{entry.name}</b><small>{entry.relation} · {entry.phone}</small>{entry.email && <small>{entry.email}</small>}
        {canEdit && <div className="portal-actions mt-2"><button className="tc-link" onClick={() => { setSelected(entry); setMode('Edit contact'); }}>Edit</button>
          <button className="tc-link" onClick={() => { setSelected(entry); setMode('Remove contact'); }}>Remove</button></div>}</li>)}</RecordSection>
    {mode && <SidePanel title={mode} onClose={() => setMode(null)}><div className="portal-drawer"><RecordForm
      fields={mode === 'Add allergy' ? allergyFields : mode === 'Add medication' ? medicationFields : mode === 'Remove contact' ? [] : contactFields(selected)}
      submitLabel={mode === 'Remove contact' ? 'Confirm removal' : 'Save record'} onSave={async values => {
        if (mode === 'Add allergy') {
          const { name, reaction, severity, notes } = values;
          await allergy({ variables: { input: { residentId, name, reaction, severity, notes } } });
        } else if (mode === 'Add medication') {
          const { name, dosage, frequency, startDate, endDate, prescribedBy } = values;
          await medication({ variables: { input: { residentId, name, dosage, frequency, startDate: new Date(startDate).toISOString(),
            endDate: endDate ? new Date(endDate).toISOString() : null, prescribedBy } } });
        } else {
          const remaining = resident.contacts.filter(c => c.id !== selected?.id).map(({ id, name, relation, email, phone }) => ({ id, name, relation, email, phone }));
          const edited = { id: selected?.id, name: values.name, relation: values.relation, phone: values.phone, email: values.email || null };
          await saveContacts({ variables: { residentId, expectedUpdatedAt: resident.updatedAt, contacts: mode === 'Remove contact' ? remaining : [...remaining, edited] } });
        }
      }} onSaved={() => { setMode(null); refresh(); }}>{mode === 'Remove contact' && <p>Remove {selected?.name} from emergency contacts?</p>}</RecordForm></div></SidePanel>}
  </div>;
}
