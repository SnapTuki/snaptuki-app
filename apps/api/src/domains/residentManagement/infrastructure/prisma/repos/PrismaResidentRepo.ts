import type { Prisma } from '../../../../../generated/prisma';
import { IResidentRepo, ResidentChange } from '../../../application/interfaces/IResidentRepo';
import { Resident, MobilityLevel } from '../../../domain/entities/Resident';
import { Allergy, AllergySeverity } from '../../../domain/entities/Allergy';
import { Medication } from '../../../domain/entities/Medication';
import { EmergencyContact } from '../../../domain/entities/EmergencyContact';
import { ResidentMap } from '../mappers/ResidentMap';

export class PrismaResidentRepo implements IResidentRepo {
  constructor(private readonly db: Prisma.TransactionClient, readonly agencyId: number) {}

  async getById(residentId: string) {
    const row = await this.db.resident.findUnique({
      where: { residentId, agencyId: this.agencyId }, include: { allergies: true, medications: true, contacts: true },
    });
    if (!row) return null;
    return Resident.restore({ ...ResidentMap.metadata(row), ssn: row.ssn },
      row.allergies.map(entry => Allergy.restore({ ...entry, severity: AllergySeverity[entry.severity] })),
      row.medications.map(Medication.restore),
      row.contacts.map(entry => EmergencyContact.restore({ ...entry, email: entry.email === 'Unknown' ? null : entry.email })));
  }

  async list(params?: { search?: string | null; mobilityLevel?: MobilityLevel | null }) {
    const search = params?.search;
    const rows = await this.db.resident.findMany({ where: {
      agencyId: this.agencyId, mobilityLevel: params?.mobilityLevel ?? undefined,
      OR: search ? [{ firstName: { contains: search, mode: 'insensitive' } }, { lastName: { contains: search, mode: 'insensitive' } }, { mrn: { contains: search, mode: 'insensitive' } }] : undefined,
    }, orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }, { residentId: 'asc' }] });
    return rows.map(ResidentMap.metadata);
  }

  async save(resident: Resident, change?: ResidentChange) {
    const data = ResidentMap.toPersistence(resident);
    if (data.agencyId !== this.agencyId) throw new Error('Resident unavailable.');
    const { residentId } = resident.snapshot();
    const where = { residentId, agencyId: this.agencyId };
    if (!change) {
      await this.db.resident.create({ data: { ...data, residentId } });
      return;
    }
    const clinical = resident.clinicalProfile();
    let update: Prisma.ResidentUpdateInput;
    switch (change) {
      case 'identity': update = { firstName: data.firstName, lastName: data.lastName, gender: data.gender, birthDate: data.birthDate }; break;
      case 'placement': update = { room: data.room, mobilityLevel: data.mobilityLevel }; break;
      case 'discharge': update = { status: data.status }; break;
      case 'allergy': update = { allergies: { create: clinical.allergies.at(-1) } }; break;
      case 'medication': update = { medications: { create: clinical.medications.at(-1) } }; break;
      case 'contacts': update = { contacts: { deleteMany: {}, create: clinical.contacts } }; break;
    }
    await this.db.resident.update({ where, data: { ...update, updatedAt: new Date() } });
  }
}
