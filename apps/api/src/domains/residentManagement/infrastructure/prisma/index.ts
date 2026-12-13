import prisma from '../../../../prisma/client';
import { PrismaResidentRepo } from './repos/PrismaResidentRepo';

export function createResidentManagementContainer() {
  return {
    forAgency: (agencyId: number) => new PrismaResidentRepo(prisma, agencyId),
    write<T>(agencyId: number, operation: (repo: PrismaResidentRepo) => Promise<T>) {
      return prisma.$transaction(tx => operation(new PrismaResidentRepo(tx, agencyId)), { isolationLevel: 'Serializable' });
    },
  };
}
