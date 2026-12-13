import type { Prisma } from '../../../../generated/prisma';
import { IStaffRepo } from '../../application/interfaces/IStaffRepo';
import { Staff } from '../../domain/entities/Staff';
import { StaffMap } from '../mappers/StaffMaps';

export class PrismaStaffRepo implements IStaffRepo {
  constructor(private readonly db: Prisma.TransactionClient, private readonly agencyId: number) {}

  account(id: string) {
    return this.db.user.findUnique({ where: { userId: id, agencyId: this.agencyId }, select: { userId: true, active: true, roles: true, email: true } });
  }

  async getById(id: string) {
    if (!await this.account(id)) return null;
    const row = await this.db.staff.findUnique({ where: { id }, include: { certifications: true } });
    return row ? StaffMap.toDomain(row) : null;
  }

  async getByEmail(email: string) {
    const row = await this.db.staff.findUnique({ where: { email: email.trim().toLowerCase() } });
    return row && await this.account(row.id) ? StaffMap.toDomain(row) : null;
  }

  async directory(search?: string) {
    const users = await this.db.user.findMany({ where: { agencyId: this.agencyId }, select: { userId: true, active: true } });
    const accounts = new Map(users.map(user => [user.userId, user.active]));
    const rows = await this.db.staff.findMany({
      where: { id: { in: [...accounts.keys()] }, OR: search ? [
        { firstName: { contains: search, mode: 'insensitive' } }, { lastName: { contains: search, mode: 'insensitive' } },
      ] : undefined }, orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }], include: { certifications: true },
    });
    return rows.map(row => StaffMap.toDTO(StaffMap.toDomain(row), accounts.get(row.id)));
  }

  async create(staff: Staff) {
    const { certifications, ...data } = StaffMap.toPersistence(staff);
    const account = await this.account(data.id);
    if (!account?.active || account.email !== data.email || !account.roles.includes(data.role)) throw new Error('A matching care team account is required.');
    await this.db.staff.create({ data });
  }

  async save(staff: Staff) {
    const { id, phone } = staff.snapshot();
    if (!await this.account(id)) throw new Error('Caregiver unavailable.');
    await this.db.staff.update({ where: { id }, data: { phone } });
  }
}
