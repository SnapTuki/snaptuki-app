import prisma from '../../../prisma/client';
import { PrismaStaffRepo } from './repos/PrismaStaffRepo';
import { RegisterUser } from '../../identityAccess/application/useCases/registerUser';
import { PrismaUserRepository } from '../../identityAccess/infrastructure/prisma/repos/prismaUserRepository';
import { Argon2PasswordHasher } from '../../identityAccess/infrastructure/security/argon2PasswordHasher';
import { CreateStaffProfileUseCase, CreateStaffProfileInput } from '../application/useCases/CreateCaregiverProfileUseCas';

type Onboarding = Omit<CreateStaffProfileInput, 'id'> & { password: string };

export function createCaregiverManagementContainer() {
  return {
    forAgency: (agencyId: number) => new PrismaStaffRepo(prisma, agencyId),
    onboard(agencyId: number, input: Onboarding) {
      return prisma.$transaction(async tx => {
        const register = new RegisterUser(new PrismaUserRepository(tx), new Argon2PasswordHasher());
        const { user } = await register.execute({ ...input, roles: [input.role], agencyId });
        const create = new CreateStaffProfileUseCase(new PrismaStaffRepo(tx, agencyId));
        return create.execute({ ...input, id: user.id });
      });
    },
    async setActive(agencyId: number, id: string, active: boolean) {
      const member = await prisma.staff.findUnique({ where: { id }, select: { id: true } });
      if (!member) throw new Error('Caregiver unavailable.');
      const result = await prisma.user.updateMany({ where: { userId: id, agencyId, roles: { hasSome: ['COORDINATOR', 'NURSE', 'PRACTICAL_NURSE', 'DOCTOR', 'HEAD_NURSE'] }, NOT: { roles: { has: 'SUPER_ADMIN' } } }, data: { active } });
      if (!result.count) throw new Error('Caregiver unavailable.');
      return true;
    },
  };
}
