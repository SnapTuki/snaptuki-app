import { expect, it } from 'vitest';
import { Staff } from '../Staff';
import { PhoneNumber } from '../../valueObjects/PhoneNumber';

it('restores legacy phone data and preserves birth date and certifications on contact updates', () => {
  const birthDate = new Date('1980-01-01');
  const staff = Staff.restore({
    id: 'test-staff', firstName: 'Test', lastName: 'Staff', email: 'test@example.test',
    phone: '', role: 'NURSE', employmentType: 'FULL_TIME', hireDate: new Date('2020-01-01'),
    birthDate, certifications: [{ id: 'test-cert', name: 'Test', issuer: 'Test', validFrom: new Date('2020-01-01'), validTo: null }],
  });
  staff.updateContactDetails(PhoneNumber.create('+358401234567'));
  expect(staff.snapshot()).toMatchObject({ birthDate, phone: '+358401234567' });
  expect(staff.snapshot().certifications).toHaveLength(1);
  expect(() => PhoneNumber.create('123')).toThrow();
});
