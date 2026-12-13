import type { FormField } from '../../../components/ui/RecordForm';
import type { ResidentRow } from '../graphql/queries';
export function identityFields(resident?: ResidentRow): FormField[] {
  return [
    { name: 'firstName', label: 'First name', initial: resident?.firstName },
    { name: 'lastName', label: 'Last name', initial: resident?.lastName },
    { name: 'birthDate', label: 'Date of birth', type: 'date', initial: resident?.birthDate.slice(0, 10), max: new Date().toISOString().slice(0, 10) },
    { name: 'gender', label: 'Gender', options: ['FEMALE', 'MALE', 'OTHER'], initial: resident?.gender },
  ];
}
export function placementFields(resident?: ResidentRow): FormField[] {
  return [
    { name: 'room', label: 'Room', optional: true, initial: resident?.room ?? '' },
    { name: 'mobilityLevel', label: 'Mobility level', options: ['Independent', 'Assisted', 'Memory'], initial: resident?.mobilityLevel },
  ];
}
