import { describe, expect, it } from 'vitest';
import { Resident, Gender, MobilityLevel } from '../Resident';
import { MedicalRecordNumber } from '../../valueObjects/MedicalRecordNumber';
import { SSN } from '../../valueObjects/SSN';
import { EmergencyContact } from '../EmergencyContact';

function resident() {
  return Resident.createNew({
    residentId: 'test-resident', agencyId: 1, mrn: MedicalRecordNumber.create('TEST-MRN'),
    firstName: 'Test', lastName: 'Resident', ssn: SSN.create('010150-900A'),
    birthDate: new Date('1950-01-01'), gender: Gender.OTHER,
    mobilityLevel: MobilityLevel.Assisted, room: '101',
  });
}
describe('Resident management', () => {
  it('updates identity without losing placement', () => {
    const record = resident();
    record.updateIdentity({ firstName: ' Updated ' });
    expect(record.snapshot()).toMatchObject({ firstName: 'Updated', room: '101' });
    expect(() => record.updateIdentity({ lastName: ' ' })).toThrow();
    expect(() => record.updateIdentity({ birthDate: new Date('invalid') })).toThrow();
  });
  it('clears a room while preserving identity', () => {
    const record = resident();
    record.updatePlacement({ room: '' });
    expect(record.snapshot()).toMatchObject({ room: null, firstName: 'Test' });
  });
  it('persists emergency contacts in the aggregate and enforces the memory care rule', () => {
    const record = resident();
    record.updatePlacement({ mobilityLevel: MobilityLevel.Memory });
    const contact = EmergencyContact.createNew({ id: 'test-contact', name: 'Test Contact', relation: 'Family', phone: '+358401234567' });
    record.setContacts([contact]);
    expect(record.clinicalProfile().contacts).toEqual([contact.snapshot()]);
    expect(() => record.setContacts([])).toThrow('at least one emergency contact');
  });
});
